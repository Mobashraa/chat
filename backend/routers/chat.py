from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List
from services.rag_chain import answer_question
from routers.bot import bots_db

router = APIRouter()

class Message(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    messages: List[Message]
    bot_id: str

@router.post("/")
async def chat_with_bot(request: ChatRequest):
    try:
        bot_config = bots_db.get(request.bot_id, bots_db["default"])
        messages = [message.model_dump() for message in request.messages]
        response = answer_question(request.bot_id, bot_config, messages)
        return {"role": "assistant", "content": response}
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
