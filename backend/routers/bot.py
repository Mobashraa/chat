import os
import re
import json
from urllib.parse import urlparse
from pathlib import Path

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from services.rag_chain import openai_runtime_status
from services.vector_store import embedding_runtime_status

router = APIRouter()

BOT_STORE_PATH = Path(__file__).resolve().parents[1] / "db" / "bots.json"

DEFAULT_BOTS = {
    "default": {
        "id": "default",
        "name": "My Custom Bot",
        "base_prompt": (
            "You are a helpful, professional, generic AI chatbot. "
            "Use the scraped or uploaded knowledge base as the source of truth for factual questions. "
            "If the answer is not present, say so clearly and offer a useful next step."
        ),
        "model": os.getenv("OPENAI_CHAT_MODEL", "gpt-4o-mini").strip().strip("\"'"),
        "theme": "light",
        "collect_leads": False,
        "lead_title": "Let's know each other!",
        "source_url": None,
    }
}


def _load_bots() -> dict:
    if not BOT_STORE_PATH.exists():
        return DEFAULT_BOTS.copy()
    try:
        with BOT_STORE_PATH.open("r", encoding="utf-8") as file:
            stored = json.load(file)
        if isinstance(stored, dict):
            return {**DEFAULT_BOTS, **stored}
    except (OSError, json.JSONDecodeError):
        pass
    return DEFAULT_BOTS.copy()


def _save_bots() -> None:
    BOT_STORE_PATH.parent.mkdir(parents=True, exist_ok=True)
    with BOT_STORE_PATH.open("w", encoding="utf-8") as file:
        json.dump(bots_db, file, indent=2)


bots_db = _load_bots()

class BotConfig(BaseModel):
    name: Optional[str] = None
    base_prompt: Optional[str] = None
    model: Optional[str] = None
    theme: Optional[str] = None
    collect_leads: Optional[bool] = None
    lead_title: Optional[str] = None


@router.get("/openai/status")
async def get_openai_status():
    return {
        "chat": openai_runtime_status(),
        "embeddings": embedding_runtime_status(),
    }


def _slugify(value: str) -> str:
    slug = re.sub(r"[^a-zA-Z0-9]+", "-", value.lower()).strip("-")
    return slug[:48] or "website"


def create_bot_from_url(url: str, title: str | None = None) -> dict:
    parsed = urlparse(url)
    bot_id = _slugify(parsed.netloc + parsed.path)
    original_bot_id = bot_id
    counter = 2
    while bot_id in bots_db and bots_db[bot_id].get("source_url") != url:
        bot_id = f"{original_bot_id}-{counter}"
        counter += 1

    bot = {
        **bots_db["default"],
        "id": bot_id,
        "name": title or parsed.netloc or "Website Assistant",
        "source_url": url,
    }
    bots_db[bot_id] = bot
    _save_bots()
    return bot


@router.get("/{bot_id}")
async def get_bot(bot_id: str):
    bot = bots_db.get(bot_id)
    if not bot:
        raise HTTPException(status_code=404, detail="Bot not found")
    return bot

@router.put("/{bot_id}")
async def update_bot(bot_id: str, config: BotConfig):
    if bot_id not in bots_db:
        raise HTTPException(status_code=404, detail="Bot not found")
    
    update_data = config.model_dump(exclude_unset=True)
    bots_db[bot_id].update(update_data)
    _save_bots()
    
    return bots_db[bot_id]

@router.get("/{bot_id}/embed")
async def get_embed_code(bot_id: str):
    script_tag = f'<script src="http://localhost:3000/embed.js" data-bot-id="{bot_id}"></script>'
    iframe_tag = f'<iframe src="http://localhost:3000/chat/{bot_id}" style="position:fixed;right:0;bottom:0;width:440px;height:680px;max-width:100vw;max-height:100vh;border:0;background:transparent;z-index:999999;" frameborder="0" allowtransparency="true"></iframe>'
    return {
        "script": script_tag,
        "iframe": iframe_tag
    }
