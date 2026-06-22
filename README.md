# Project Echo – Echo Eternity

Project Echo is a digital legacy platform designed to preserve memories, life stories, and knowledge of loved ones. It uses advanced conversational AI, structured knowledge graphs, and secure file archives to build an interactive, eternal legacy of an individual. 

## Tech Stack
- **Frontend**: Next.js 14 (App Router), React, Tailwind CSS, TypeScript
- **Backend**: FastAPI, Python, pgvector
- **Database / Auth / Storage**: Supabase (PostgreSQL)

## Local Setup

### 1. Prerequisites
- Node.js (v18+)
- Python (3.10+)
- Supabase account with an active project

### 2. Environment Variables
You must set up environment variables for both the frontend and the backend. **Never push your `.env` files to GitHub.**

Copy `.env.example` to the root, frontend, and backend directories as needed. Use the provided placeholders as a reference for keys required by the platform:

- `SUPABASE_URL`: Your Supabase Project URL.
- `SUPABASE_SERVICE_ROLE_KEY`: Service role key (used by backend and secure Server Actions).
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Publishable key for the frontend.
- `OPENAI_API_KEY`: OpenAI API key for conversational chat and transcript processing.
- `NEXT_PUBLIC_API_URL`: Backend URL (typically `http://localhost:8000`).

### 3. Backend Setup
1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Create a virtual environment and install dependencies:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   pip install -r requirements.txt
   ```
3. Run the FastAPI server:
   ```bash
   uvicorn app.main:app --reload
   ```

### 4. Frontend Setup
1. Navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install Node.js dependencies:
   ```bash
   npm install
   ```
3. Run the Next.js development server:
   ```bash
   npm run dev
   ```

The frontend will be accessible at `http://localhost:3000`.
