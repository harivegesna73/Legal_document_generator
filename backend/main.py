import warnings
# Suppress Python version warnings from Google API
warnings.filterwarnings('ignore', category=FutureWarning, module='google.api_core')

# Load environment variables from backend/.env (if present)
from pathlib import Path
from dotenv import load_dotenv
load_dotenv(Path(__file__).resolve().parent / ".env")

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional
import uvicorn
from services.document_service import DocumentService
from services.chat_service import ChatService

app = FastAPI(title="Legal Document Generator API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],  # Next.js ports
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize document service (lazy loading)
document_service = None
chat_service = None

def get_document_service():
    global document_service
    if document_service is None:
        document_service = DocumentService()
    return document_service

def get_chat_service():
    global chat_service
    if chat_service is None:
        doc_service = get_document_service()
        chat_service = ChatService(doc_service)
    return chat_service

# Request/Response Models
class DocumentQuery(BaseModel):
    query: str

class RequiredFieldsResponse(BaseModel):
    document_type: str
    required_fields: List[str]
    description: str

class GenerateDocumentRequest(BaseModel):
    document_type: str
    fields: Dict[str, str]

class GenerateDocumentResponse(BaseModel):
    document: str
    success: bool
    message: str

class DocumentSearchResponse(BaseModel):
    document_id: str
    document_name: str
    score: float
    preview: str

class ChatRequest(BaseModel):
    question: str

class ChatResponse(BaseModel):
    answer: str
    success: bool

# API Endpoints
@app.get("/")
async def root():
    return {"message": "Legal Document Generator API", "status": "running"}

@app.get("/api/health")
async def health_check():
    return {"status": "healthy"}

@app.post("/api/search", response_model=List[DocumentSearchResponse])
async def search_documents(query: DocumentQuery):
    """Search for relevant legal documents using semantic search"""
    try:
        service = get_document_service()
        results = service.search_chunks(query.query, top_k=5)
        
        response = []
        for result in results:
            response.append(DocumentSearchResponse(
                document_id=result.get("doc_id", ""),
                document_name=result.get("doc_id", "").replace("-", " ").replace("LawRato", "").strip(),
                score=result.get("score", 0.0),
                preview=result.get("chunk_text", "")[:200] + "..."
            ))
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Search failed: {str(e)}")

@app.post("/api/required-fields", response_model=RequiredFieldsResponse)
async def get_required_fields(query: DocumentQuery):
    """Get required fields for a document type"""
    try:
        service = get_document_service()
        fields_info = service.get_required_fields(query.query)
        
        return RequiredFieldsResponse(
            document_type=fields_info.get("document_type", ""),
            required_fields=fields_info.get("required_fields", []),
            description=fields_info.get("description", "")
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to get required fields: {str(e)}")

@app.post("/api/generate", response_model=GenerateDocumentResponse)
async def generate_document(request: GenerateDocumentRequest):
    """Generate a legal document from user-provided fields"""
    try:
        service = get_document_service()
        document = service.generate_document(request.document_type, request.fields)
        
        return GenerateDocumentResponse(
            document=document,
            success=True,
            message="Document generated successfully"
        )
    except Exception as e:
        # Log full error for debugging
        import traceback
        error_details = traceback.format_exc()
        print(f"ERROR in generate_document: {error_details}")
        raise HTTPException(
            status_code=500, 
            detail=f"Document generation failed: {str(e)}"
        )

@app.get("/api/documents/list")
async def list_available_documents():
    """List all available document types"""
    try:
        service = get_document_service()
        documents = service.list_document_types()
        return {"documents": documents}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list documents: {str(e)}")

@app.post("/api/chat", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """Chatbot endpoint for answering legal document questions"""
    try:
        chat_svc = get_chat_service()
        result = chat_svc.get_answer(request.question)
        
        return ChatResponse(
            answer=result.get("answer", "I couldn't process your question. Please try again."),
            success=result.get("success", False)
        )
    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        print(f"ERROR in chat: {error_details}")
        raise HTTPException(
            status_code=500,
            detail=f"Chat failed: {str(e)}"
        )

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)

