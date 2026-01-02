LEGAL_3 — AI Legal Document Generator (FAISS + Gemini + Next.js)

Overview
- This project builds a semantic-search-backed legal document generator.
- Data pipeline (already done in this repo): PDF/text -> cleaned text -> 500-word chunks -> embeddings -> FAISS index.
- Runtime flow: user query -> embed query -> FAISS top-k chunks -> Gemini (LLM) -> required fields + generated document.

Project structure (important folders)
- backend/                         FastAPI API server (port 8000)
- legal_3/frontend/                Next.js UI (port 3001)
- legal_3/index_prep/              FAISS index + chunk metadata used at runtime
- legal_3/preprocess.ipynb         Optional: rebuild preprocessing + FAISS index

Prerequisites
- macOS
- Python 3.12+ (project uses a local virtualenv in .venv)
- Node.js 18+ (or newer)
- A valid Google Gemini API key


============================================================
QUICK START (RUN THE APP)
============================================================

Terminal 1 — Backend (FastAPI)
1) Activate the existing virtual environment
   cd /Users/harivegesna/Downloads/legal_3
   source .venv/bin/activate

2) Install backend dependencies
   cd backend
   pip install -r requirements.txt

3) Set your Gemini key in backend/.env
   Open backend/.env and set:
     GOOGLE_API_KEY=YOUR_KEY_HERE

   Notes:
   - The app loads backend/.env automatically.
   - Do NOT commit backend/.env (it contains secrets).

4) Start the backend server
   uvicorn main:app --reload --host 0.0.0.0 --port 8000

5) Verify backend is running
   - http://localhost:8000/
   - http://localhost:8000/api/health


Terminal 2 — Frontend (Next.js)
1) Install frontend dependencies
   cd /Users/harivegesna/Downloads/legal_3/legal_3/frontend
   npm install

2) Run the dev server
   npm run dev

3) Open the UI
   - http://localhost:3001


How to use the app
- In the UI, type a document type (example: "lease deed") and click Continue.
- The frontend calls the backend endpoints:
  - POST http://localhost:8000/api/required-fields
  - POST http://localhost:8000/api/generate
  - POST http://localhost:8000/api/chat


============================================================
REQUIRED RUNTIME FILES (FAISS INDEX)
============================================================

The backend loads these runtime assets (already included in this repo):
- legal_3/index_prep/faiss_index
- legal_3/index_prep/chunks_metadata_with_ids.csv

If these files are missing or corrupted, the backend will fail at startup.


============================================================
OPTIONAL: REBUILD THE INDEX (ONLY IF YOU CHANGE DATA)
============================================================

If you add/modify documents and want to regenerate the FAISS index:
- Use legal_3/preprocess.ipynb

The notebook contains 3 logical steps:
1) Extract text -> legal_3/preprocessed/raw_text/ + legal_3/preprocessed/manifest.csv
2) Clean + placeholders -> legal_3/preprocessed/clean_text/ + legal_3/preprocessed/manifest_cleaned.csv
3) Chunk + embed + FAISS -> legal_3/index_prep/
   - chunks_metadata.csv
   - chunks_metadata_with_ids.csv
   - embeddings.npy
   - faiss_index

Note: The notebook uses extra packages (pdfplumber, docx2txt, langdetect, etc.).


============================================================
OPTIONAL: DIAGNOSTICS / TESTS
============================================================

Run these from backend/ (with .venv activated and backend/.env set):
- Check what Gemini models your key can access:
  python check_models.py

- Run a Gemini diagnostic:
  python test_gemini_api.py

- Test API configuration/model listing:
  python test_v1_api.py

- Test document generation logic directly (loads FAISS + calls Gemini):
  python test_generate_endpoint.py


============================================================
TROUBLESHOOTING
============================================================

1) "403 ... API key was reported as leaked" or any Gemini 401/403
- Your API key is invalid/blocked.
- Put a new valid key into backend/.env and restart uvicorn.

2) Port already in use (8000 or 3001)
- Find process:
  lsof -i :8000
  lsof -i :3001
- Kill it:
  kill -9 <PID>

3) Backend fails to start with FAISS/metadata errors
- Ensure these exist:
  legal_3/index_prep/faiss_index
  legal_3/index_prep/chunks_metadata_with_ids.csv
- If not, rebuild using legal_3/preprocess.ipynb

4) Frontend can’t talk to backend
- Ensure backend is running on http://localhost:8000
- Ensure frontend is running on http://localhost:3001

