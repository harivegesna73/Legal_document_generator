import os
import warnings
warnings.filterwarnings('ignore', category=FutureWarning, module='google.api_core')

from pathlib import Path
from dotenv import load_dotenv
load_dotenv(Path(__file__).resolve().parents[1] / ".env")

import google.generativeai as genai
from typing import Dict, Any
from .document_service import DocumentService

class ChatService:
    """Service for handling chatbot queries about legal documents"""
    
    def __init__(self, document_service: DocumentService):
        self.document_service = document_service
        
        # Load API key
        api_key = os.getenv("GOOGLE_API_KEY")
        if not api_key:
            raise RuntimeError(
                "Missing GOOGLE_API_KEY. Set it in your shell before starting the backend, e.g.\n"
                "  export GOOGLE_API_KEY=\"...\""
            )
        genai.configure(api_key=api_key)
    
    def get_answer(self, question: str) -> Dict[str, Any]:
        """Answer user questions about legal documents"""
        
        # Search for relevant chunks to provide context
        retrieved = self.document_service.search_chunks(question, top_k=3)
        
        # Build context from retrieved chunks
        context_text = "\n\n".join([c['chunk_text'] for c in retrieved])
        
        # Get available document types
        doc_types = self.document_service.list_document_types()
        doc_types_str = ", ".join(doc_types[:10]) if doc_types else "various legal documents"
        
        # Build prompt
        prompt = f"""
You are a helpful legal document assistant chatbot. Your role is to answer user questions about legal documents, required fields, document types, and legal terminology in a friendly, clear, and concise manner.

**Available Document Types:**
{doc_types_str}

**Relevant Context from Legal Documents:**
{context_text}

**User Question:**
{question}

**Instructions:**
1. Answer the user's question clearly and concisely
2. If asked about required fields for a document type, list them clearly
3. If asked "what is X document", explain what that document type is
4. Use the context provided to give accurate, relevant answers
5. If you don't know something, say so honestly
6. Keep answers conversational and helpful, not overly formal
7. If the question is about a specific document type, focus on that
8. Format lists clearly with bullet points or numbered items

**Your Answer:**
"""
        
        try:
            # Use available models
            model_names = [
                "gemini-2.0-flash",
                "gemini-2.5-flash",
                "gemini-2.5-pro",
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
            
            answer = response.text.strip()
            
            return {
                "answer": answer,
                "success": True
            }
            
        except Exception as e:
            return {
                "answer": f"I apologize, but I encountered an error while processing your question. Please try again or rephrase your question.",
                "success": False,
                "error": str(e)
            }

