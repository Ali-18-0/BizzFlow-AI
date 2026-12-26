"""Simulated chat, Groq AI draft extraction, and human handover router."""

import json
from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.ai.groq_agent import extract_order_with_groq, get_public_ai_status
from app.core.database import get_db
from app.core.dependencies import get_current_business_id
from app.models.business import Business
from app.models.conversation import Conversation, Message
from app.schemas.conversation import (
    AiStatusPublicResponse,
    ConversationCreateRequest,
    ConversationResponse,
    HandoverToggleRequest,
    HumanReplyRequest,
    SimulateMessageRequest,
    SimulateMessageResponse,
)

router = APIRouter(prefix="/conversations", tags=["Conversations & AI"])


@router.get("/ai-status", response_model=AiStatusPublicResponse)
def read_ai_status(db: Session = Depends(get_db)):
    return get_public_ai_status(db)


@router.get("", response_model=List[ConversationResponse])
def list_conversations(
    business_id: int = Depends(get_current_business_id),
    db: Session = Depends(get_db),
):
    return (
        db.query(Conversation)
        .filter(Conversation.business_id == business_id)
        .order_by(Conversation.updated_at.desc(), Conversation.id.desc())
        .all()
    )


@router.post("", response_model=ConversationResponse)
def create_conversation(
    payload: ConversationCreateRequest,
    business_id: int = Depends(get_current_business_id),
    db: Session = Depends(get_db),
):
    convo = Conversation(
        business_id=business_id,
        customer_name=payload.customer_name.strip(),
        customer_phone=payload.customer_phone.strip(),
        channel=payload.channel,
        ai_paused=False,
        status="OPEN",
    )
    db.add(convo)
    db.commit()
    db.refresh(convo)
    return convo


@router.post("/{conversation_id}/simulate", response_model=SimulateMessageResponse)
def simulate_customer_message(
    conversation_id: int,
    payload: SimulateMessageRequest,
    business_id: int = Depends(get_current_business_id),
    db: Session = Depends(get_db),
):
    convo = (
        db.query(Conversation)
        .filter(Conversation.id == conversation_id, Conversation.business_id == business_id)
        .first()
    )
    if not convo:
        raise HTTPException(status_code=404, detail="Conversation not found.")

    biz = db.query(Business).filter(Business.id == business_id).first()

    # Record incoming customer message
    customer_msg = Message(
        conversation_id=convo.id,
        sender_type="CUSTOMER",
        content=payload.content.strip(),
    )
    db.add(customer_msg)
    db.flush()

    ai_status = get_public_ai_status(db)
    draft_proposal = None
    validation_errors = []

    if convo.ai_paused:
        db.add(
            Message(
                conversation_id=convo.id,
                sender_type="SYSTEM",
                content="AI replies are paused (Human Takeover active). Reply manually below.",
            )
        )
    elif not ai_status.ai_available:
        db.add(
            Message(
                conversation_id=convo.id,
                sender_type="SYSTEM",
                content=f"AI Agent is currently DISABLED ({ai_status.reason or 'Unconfigured'}). Use manual reply or Manual Order Entry.",
            )
        )
    else:
        reply_text, draft_proposal, validation_errors = extract_order_with_groq(
            db, biz, payload.content.strip()
        )
        draft_json = json.dumps(draft_proposal) if draft_proposal else None
        if draft_json:
            convo.last_draft_json = draft_json
        db.add(
            Message(
                conversation_id=convo.id,
                sender_type="AI",
                content=reply_text or "Draft prepared for review.",
                extracted_draft_json=draft_json,
            )
        )

    db.commit()
    db.refresh(convo)
    return SimulateMessageResponse(
        conversation=convo,
        ai_status=ai_status,
        draft_proposal=draft_proposal,
        validation_errors=validation_errors,
    )


@router.post("/{conversation_id}/human-reply", response_model=ConversationResponse)
def send_human_reply(
    conversation_id: int,
    payload: HumanReplyRequest,
    business_id: int = Depends(get_current_business_id),
    db: Session = Depends(get_db),
):
    convo = (
        db.query(Conversation)
        .filter(Conversation.id == conversation_id, Conversation.business_id == business_id)
        .first()
    )
    if not convo:
        raise HTTPException(status_code=404, detail="Conversation not found.")

    db.add(
        Message(
            conversation_id=convo.id,
            sender_type="HUMAN_AGENT",
            content=payload.content.strip(),
        )
    )
    db.commit()
    db.refresh(convo)
    return convo


@router.patch("/{conversation_id}/handover", response_model=ConversationResponse)
def toggle_handover(
    conversation_id: int,
    payload: HandoverToggleRequest,
    business_id: int = Depends(get_current_business_id),
    db: Session = Depends(get_db),
):
    convo = (
        db.query(Conversation)
        .filter(Conversation.id == conversation_id, Conversation.business_id == business_id)
        .first()
    )
    if not convo:
        raise HTTPException(status_code=404, detail="Conversation not found.")

    convo.ai_paused = payload.ai_paused
    db.add(
        Message(
            conversation_id=convo.id,
            sender_type="SYSTEM",
            content=(
                "Human agent took over this conversation. AI replies are paused."
                if payload.ai_paused
                else "Conversation returned to AI assistant."
            ),
        )
    )
    db.commit()
    db.refresh(convo)
    return convo
