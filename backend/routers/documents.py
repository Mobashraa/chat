from fastapi import APIRouter, HTTPException, UploadFile, File
from pydantic import BaseModel
import os
import shutil
from routers.bot import create_bot_from_url
from services.scraper import scrape_url
from services.vector_store import add_documents, ingest_file, ingest_text

router = APIRouter()

UPLOAD_DIR = "uploaded_docs"
os.makedirs(UPLOAD_DIR, exist_ok=True)

class CrawlRequest(BaseModel):
    url: str
    bot_id: str | None = None


class TextRequest(BaseModel):
    title: str
    content: str
    bot_id: str = "default"

@router.post("/upload")
async def upload_document(file: UploadFile = File(...)):
    try:
        file_path = os.path.join(UPLOAD_DIR, file.filename)
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        
        # Process and store in FAISS
        result = ingest_file(file_path)

        return {"filename": file.filename, "status": "Uploaded and embedded", **result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/crawl")
async def crawl_website(request: CrawlRequest):
    try:
        document = scrape_url(request.url)
        if request.bot_id:
            bot_id = request.bot_id
            bot = {"id": bot_id}
        else:
            bot = create_bot_from_url(document.metadata["source"], document.metadata.get("title"))
            bot_id = bot["id"]

        chunks = add_documents(bot_id, [document])
        iframe = f'<iframe src="http://localhost:3000/chat/{bot_id}" style="position:fixed;right:0;bottom:0;width:440px;height:680px;max-width:100vw;max-height:100vh;border:0;background:transparent;z-index:999999;" frameborder="0" allowtransparency="true"></iframe>'
        script = f'<script src="http://localhost:3000/embed.js" data-bot-id="{bot_id}"></script>'
        return {
            "url": document.metadata["source"],
            "bot_id": bot_id,
            "bot": bot,
            "chunks": chunks,
            "status": "Website scraped and chatbot trained",
            "embed": {"iframe": iframe, "script": script},
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/text")
async def add_text_source(request: TextRequest):
    try:
        result = ingest_text(request.title, request.content, bot_id=request.bot_id)
        return {"title": request.title, "status": "Text source embedded", **result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
