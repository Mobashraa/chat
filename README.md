# Complete AI Chatbot Platform

This is a complete Chatbase-like AI chatbot platform built with Next.js (Frontend) and FastAPI (Backend).

## Features
- **Knowledge Base Creation**: Upload PDFs, DOCX, TXT or Crawl website URLs.
- **RAG-based Chatbot**: Uses Retrieval Augmented Generation to provide context-aware responses from uploaded data.
- **Bot Customization**: Change the bot name, base prompt/system message, and UI theme (light/dark).
- **Lead Collection**: Automatically prompt users for their Name and Email before they can start chatting.
- **Embed System**: Generate script tag/iframe code to embed a floating chat widget on any website.
- **API Layer**: REST API for chatbot queries.
- **Dashboard UI**: Full settings dashboard to manage integrations (Zapier, Slack, WhatsApp).

## Folder Structure
```
chat/
│
├── frontend/             # Next.js Application
│   ├── public/
│   │   └── embed.js      # The embeddable chat widget script
│   ├── src/
│   │   ├── app/          # Next.js App Router (Dashboard & Chat Iframe pages)
│   │   ├── components/   # React Components (Chat UI)
│   │   └── lib/          # Utilities
│   ├── package.json
│   └── tailwind.config.ts
│
├── backend/              # FastAPI Backend
│   ├── main.py           # FastAPI application entry point
│   ├── routers/          # API Route handlers (chat, documents, bot)
│   ├── services/         # Business logic (RAG, Vector Store)
│   ├── models/           # Pydantic / SQLAlchemy models
│   ├── requirements.txt  # Python dependencies
│   └── .env              # Environment variables
│
└── README.md             # This file
```

## Running Locally

From the project root, run both the backend and frontend together:

```bash
npm run dev
```

This starts:
- FastAPI backend on `http://localhost:8000`
- frontend preview on `http://localhost:3000`

You can view the API documentation at `http://localhost:8000/docs`.

### First-time setup

Install frontend dependencies:

```bash
cd frontend
npm install
```

Install backend dependencies:

```bash
cd ../backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

Create `backend/.env` and add your OpenAI API key.

### Backend (FastAPI)
1. Navigate to the backend directory: `cd backend`
2. Create a virtual environment: `python -m venv venv`
3. Activate the virtual environment:
   - Windows: `venv\Scripts\activate`
   - Mac/Linux: `source venv/bin/activate`
4. Install dependencies: `pip install -r requirements.txt`
5. Create a `.env` file from the sample and add your OpenAI API Key.
6. Run the server: `uvicorn main:app --reload`
The backend will run on `http://localhost:8000`. You can view the API documentation at `http://localhost:8000/docs`.

### Frontend (Next.js)
1. Navigate to the frontend directory: `cd frontend`
2. Install dependencies: `npm install`
3. Run the development server: `npm run dev`
The frontend will run on `http://localhost:3000`.

If you specifically want to run the Next.js dev server instead of the lightweight preview server, use:

```bash
npm run dev:next
```

## Deployment Steps

### Frontend (Vercel)
1. Push your repository to GitHub.
2. Go to [Vercel](https://vercel.com) and sign in.
3. Click "Add New" > "Project".
4. Import your GitHub repository.
5. Set the "Root Directory" to `frontend`.
6. Add any necessary environment variables (e.g., `NEXT_PUBLIC_API_URL`).
7. Click "Deploy".

### Backend (Railway/Render)
1. Push your repository to GitHub.
2. **On Render**:
   - Create a new "Web Service".
   - Connect your GitHub repository.
   - Set the "Root Directory" to `backend`.
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - Add your Environment Variables (like `OPENAI_API_KEY`).
   - Click "Create Web Service".
3. Update the `NEXT_PUBLIC_API_URL` in your frontend's environment variables to point to your new deployed backend URL.

## Advanced Features to implement
- Multi-bot support (store `bot_id` in a database)
- Role-based access and User Authentication (JWT)
- Webhooks
