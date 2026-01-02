import os
import warnings

# Suppress Python version warnings from Google API
warnings.filterwarnings('ignore', category=FutureWarning, module='google.api_core')

import numpy as np
import faiss
import pandas as pd
from sentence_transformers import SentenceTransformer
import google.generativeai as genai
from typing import List, Dict, Any
import re

from pathlib import Path
from dotenv import load_dotenv
load_dotenv(Path(__file__).resolve().parents[1] / ".env")

class DocumentService:
    """Service for handling document search and generation"""
    
    def __init__(self):
        """Initialize the document service with FAISS index and models"""
        # Paths relative to backend directory
        base_path = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
        self.faiss_index_file = os.path.join(base_path, "..", "legal_3", "index_prep", "faiss_index")
        self.metadata_file = os.path.join(base_path, "..", "legal_3", "index_prep", "chunks_metadata_with_ids.csv")
        self.embedding_model_name = "sentence-transformers/all-MiniLM-L6-v2"
        self.top_k = 5
        
        # Load API key from environment
        api_key = os.getenv("GOOGLE_API_KEY")
        if not api_key:
            raise RuntimeError(
                "Missing GOOGLE_API_KEY. Set it in your shell before starting the backend, e.g.\n"
                "  export GOOGLE_API_KEY=\"...\""
            )
        
        # Initialize Google Gemini client - v1 API (default in SDK >= 0.8.0)
        # DO NOT use "models/" prefix - just the model name
        genai.configure(api_key=api_key)
        # Use available model name (newer models work with current API)
        self.model_name = "gemini-2.0-flash"
        
        # Load FAISS index and metadata
        self._load_index()
        
        # Load embedding model
        print(f"Loading embedding model: {self.embedding_model_name}")
        self.embed_model = SentenceTransformer(self.embedding_model_name)
        print("[OK] Document service initialized")
    
    def _load_index(self):
        """Load FAISS index and metadata"""
        try:
            self.index = faiss.read_index(self.faiss_index_file)
            self.df = pd.read_csv(self.metadata_file)
            print(f"[OK] Index loaded with {self.index.ntotal} vectors")
            print(f"[OK] Metadata rows: {len(self.df)}")
        except Exception as e:
            print(f"[ERROR] Error loading index: {e}")
            raise
    
    def search_chunks(self, query: str, top_k: int = None) -> List[Dict[str, Any]]:
        """Search for relevant document chunks using semantic search"""
        if top_k is None:
            top_k = self.top_k
        
        # Encode query
        query_emb = self.embed_model.encode(query, convert_to_numpy=True, normalize_embeddings=True)
        
        # Search
        distances, indices = self.index.search(np.array([query_emb]), top_k)
        
        results = []
        valid_indices = [i for i in indices[0] if i < len(self.df)]
        
        for idx, score in zip(valid_indices, distances[0]):
            chunk = self.df.iloc[idx].to_dict()
            chunk['score'] = float(score)
            results.append(chunk)
        
        return results
    
    def get_required_fields(self, query: str) -> Dict[str, Any]:
        """Get required fields for a document type using LLM"""
        # Search for relevant chunks (processed internally, not exposed)
        retrieved = self.search_chunks(query, top_k=5)
        
        # Generate prompt for LLM - instruct it to analyze and extract fields directly
        context_text = "\n\n".join([c['chunk_text'] for c in retrieved])
        prompt = f"""
You are an expert legal document analyzer. Analyze the following legal document templates and extract the required fields that a user needs to provide to generate a "{query}".

**Instructions:**
1. Carefully analyze the document templates below
2. Identify all required fields (e.g., names, dates, amounts, addresses, terms, conditions)
3. Return ONLY a clean, structured list of field names
4. Do NOT include any explanation, context, or references to the source documents
5. Each field should be a clear, descriptive name that a user would understand

**Document Templates:**
{context_text}

**Required Output Format (follow exactly):**
Document Type: [exact document type name]
Description: [one sentence description]
Required Fields:
1. [Field Name Only]
2. [Field Name Only]
3. [Field Name Only]
...

**Important:** Only return the field names, nothing else. No explanations, no references to chunks or templates.
"""
        
        # Call LLM - Use available models (newer models work with current API)
        try:
            # Use models that are actually available
            model_names = [
                "gemini-2.0-flash",      # Fast, available
                "gemini-2.5-flash",      # Latest flash
                "gemini-2.5-pro",        # Latest pro
            ]
            response = None
            last_error = None
            
            for model_name in model_names:
                try:
                    model = genai.GenerativeModel(model_name)
                    response = model.generate_content(prompt)
                    if response and response.text:
                        break
                except Exception as e:
                    last_error = e
                    continue
            
            if not response or not response.text:
                raise Exception(f"All models failed. Last error: {str(last_error)}")
            
            llm_response = response.text.strip()
        except Exception as e:
            llm_response = f"Error: {str(e)}"
        
        # Parse response to extract fields
        fields = self._parse_required_fields(llm_response)
        document_type = self._extract_document_type(query, llm_response)
        description = self._extract_description(llm_response)
        
        return {
            "document_type": document_type,
            "required_fields": fields,
            "description": description
        }
    
    def _parse_required_fields(self, text: str) -> List[str]:
        """Extract required fields from LLM response - clean and direct"""
        fields = []
        lines = text.split('\n')
        in_fields_section = False
        
        for line in lines:
            line = line.strip()
            # Detect when we enter the required fields section
            if 'required fields' in line.lower() or line.lower().startswith('required'):
                in_fields_section = True
                continue
            
            if in_fields_section:
                # Match numbered list items (1., 2., etc.)
                match = re.match(r'^\d+[\.\)]\s*(.+)', line)
                if match:
                    field = match.group(1).strip()
                    # Clean up: remove markdown, extra spaces, colons, etc.
                    field = re.sub(r'\*\*|\*|`|_|:', '', field)  # Remove markdown
                    field = re.sub(r'\s+', ' ', field)  # Normalize whitespace
                    field = field.strip()
                    
                    # Remove common prefixes/suffixes that might leak context
                    field = re.sub(r'^(field|input|required|provide|enter):?\s*', '', field, flags=re.IGNORECASE)
                    field = field.strip()
                    
                    if field and len(field) > 2:  # Only add meaningful fields
                        fields.append(field)
                # Stop if we hit a new section or empty line after fields
                elif line == '' and len(fields) > 0:
                    # Allow one empty line, but stop if we see another section
                    continue
                elif line and not line.startswith('-') and len(fields) > 0:
                    # Stop if we hit a new section marker
                    if any(keyword in line.lower() for keyword in ['document', 'description', 'note', 'important', 'context', 'template', 'chunk']):
                        break
        
        # Fallback if no fields found
        if not fields:
            fields = ["Parties Involved", "Date", "Subject Matter"]
        
        return fields
    
    def _extract_document_type(self, query: str, response: str) -> str:
        """Extract document type from query or response - clean extraction"""
        # Try to extract from response first
        for line in response.split('\n'):
            line_lower = line.lower()
            if 'document type' in line_lower:
                # Match pattern: "Document Type: ..." or "Document Type:..."
                match = re.search(r'document\s+type\s*:\s*(.+)', line, re.IGNORECASE)
                if match:
                    doc_type = match.group(1).strip()
                    # Clean up any markdown or extra formatting
                    doc_type = re.sub(r'\*\*|\*|`', '', doc_type)
                    return doc_type.strip()
        
        # Fallback to query - clean it up
        doc_type = query.replace("create", "").replace("generate", "").replace("I want to", "").strip()
        # Capitalize first letter of each word
        return ' '.join(word.capitalize() for word in doc_type.split())
    
    def _extract_description(self, response: str) -> str:
        """Extract description from LLM response - clean extraction"""
        for line in response.split('\n'):
            line_lower = line.lower()
            if 'description' in line_lower and ':' in line:
                # Match pattern: "Description: ..."
                match = re.search(r'description\s*:\s*(.+)', line, re.IGNORECASE)
                if match:
                    desc = match.group(1).strip()
                    # Clean up markdown formatting
                    desc = re.sub(r'\*\*|\*|`', '', desc)
                    desc = desc.strip()
                    # Remove any trailing punctuation that shouldn't be there
                    if desc and len(desc) > 0:
                        return desc
        
        # Fallback to a generic description
        return "A legal document template"
    
    def generate_document(self, document_type: str, fields: Dict[str, str]) -> str:
        """Generate a complete legal document from user-provided fields"""
        # Search for relevant chunks
        query = f"Standard clauses for a {document_type}"
        retrieved = self.search_chunks(query, top_k=5)
        
        # Build field text
        field_text = "\n".join([f"- {k.replace('_', ' ').title()}: {v}" for k, v in fields.items()])
        
        # Generate prompt
        context_text = "\n\n".join([f"Reference Information: {c['chunk_text']}" for c in retrieved])
        prompt = f"""
You are a highly skilled legal assistant AI. Your task is to generate a complete, professional, and detailed {document_type} based on the user-provided details. The document must be written in formal legal language, be well-structured with proper headings and clauses, and be ready for review by a lawyer.

**User-Provided Details:**
{field_text}

**Reference Information (for context and phrasing, if needed):**
---
{context_text}
---

**Instructions:**
1. Generate the full {document_type} document.
2. Do not just list the fields; integrate them into complete, formal clauses.
3. Structure the document with standard sections like "1. Definitions," "2. Parties," "3. Terms and Conditions," etc.
4. Ensure the language is precise, unambiguous, and legally sound.
5. Replace any placeholder text with the actual user-provided information.
6. Make sure all user-provided fields are properly incorporated into the document.

**Generated {document_type}:**
"""
        
        # Call LLM - Use available models (newer models work with current API)
        try:
            # Use models that are actually available with current API
            # These models work with v1beta (which SDK is using)
            model_names = [
                "gemini-2.0-flash",      # Fast, available
                "gemini-2.5-flash",      # Latest flash
                "gemini-2.5-pro",        # Latest pro
                "gemini-2.0-flash-001",  # Alternative
            ]
            response = None
            last_error = None
            
            for model_name in model_names:
                try:
                    # Create model instance
                    model = genai.GenerativeModel(model_name)
                    response = model.generate_content(prompt)
                    if response and response.text:
                        print(f"[OK] Used model: {model_name}")
                        break
                except Exception as e:
                    last_error = e
                    error_msg = str(e)
                    print(f"[WARN] Model {model_name} failed: {error_msg[:150]}")
                    continue
            
            if not response or not response.text:
                raise Exception(f"All models failed. Last error: {str(last_error)}")
            
            document = response.text.strip()
            return document
        except Exception as e:
            raise Exception(f"LLM call failed: {str(e)}")
    
    def list_document_types(self) -> List[str]:
        """List all available document types from the metadata"""
        if self.df is not None and 'doc_id' in self.df.columns:
            doc_types = self.df['doc_id'].unique().tolist()
            # Clean up document names
            cleaned = []
            for doc in doc_types:
                name = doc.replace("-", " ").replace("LawRato", "").replace("LawRato2", "").replace("LawRato3", "").strip()
                cleaned.append(name)
            return sorted(list(set(cleaned)))
        return []

