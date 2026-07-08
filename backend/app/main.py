import json
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional
from sqlalchemy.orm import Session
import datetime as dt

from .database import get_db, Base, engine
from .models import HCP, Material, Sample, Interaction, InteractionMaterial, InteractionSample
from .agent import run_langgraph_agent, log_interaction_tool, edit_interaction_tool

# Initialize database tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="CRM HCP Interaction Logger API")

# Enable CORS for frontend access
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For local testing, allow all. In production, restrict to frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ----------------- PYDANTIC SCHEMAS -----------------

class InteractionCreateSchema(BaseModel):
    hcp_name: str
    type: str = "Meeting"
    datetime: str
    attendees: List[str] = []
    topics: str = ""
    sentiment: str = "Neutral"
    outcomes: str = ""
    suggested_follow_ups: List[str] = []
    materials_shared: List[str] = []
    samples_distributed: List[str] = []

class InteractionResponseSchema(BaseModel):
    id: int
    hcp_id: int
    hcp_name: str
    type: str
    datetime: str
    attendees: List[str]
    topics: str
    sentiment: str
    outcomes: str
    follow_up_actions: List[str]
    materials_shared: List[str]
    samples_distributed: List[str]
    created_at: str

    model_config = {"from_attributes": True}

class ChatRequestSchema(BaseModel):
    message: str
    chat_history: List[Dict[str, str]] = []
    current_form: Optional[Dict[str, Any]] = None

# Helper to format DB Interaction object into Schema Dict
def format_interaction(interaction: Interaction, db: Session) -> Dict[str, Any]:
    # Fetch HCP name
    hcp = db.query(HCP).filter(HCP.id == interaction.hcp_id).first()
    hcp_name = hcp.name if hcp else "Unknown HCP"

    # Fetch materials
    materials_shared = []
    for assoc in interaction.materials_association:
        mat = db.query(Material).filter(Material.id == assoc.material_id).first()
        if mat:
            materials_shared.append(mat.name)

    # Fetch samples
    samples_distributed = []
    for assoc in interaction.samples_association:
        samp = db.query(Sample).filter(Sample.id == assoc.sample_id).first()
        if samp:
            samples_distributed.append(samp.name)

    # Parse JSON lists
    try:
        attendees = json.loads(interaction.attendees) if interaction.attendees else []
    except Exception:
        attendees = [hcp_name] if hcp_name else []

    try:
        follow_ups = json.loads(interaction.follow_up_actions) if interaction.follow_up_actions else []
    except Exception:
        follow_ups = []

    return {
        "id": interaction.id,
        "hcp_id": interaction.hcp_id,
        "hcp_name": hcp_name,
        "type": interaction.type,
        "datetime": interaction.datetime.isoformat(),
        "attendees": attendees,
        "topics": interaction.topics or "",
        "sentiment": interaction.sentiment or "Neutral",
        "outcomes": interaction.outcomes or "",
        "follow_up_actions": follow_ups,
        "materials_shared": materials_shared,
        "samples_distributed": samples_distributed,
        "created_at": interaction.created_at.isoformat() if interaction.created_at else ""
    }

# ----------------- REST ENDPOINTS -----------------

@app.get("/api/hcps")
def get_hcps(db: Session = Depends(get_db)):
    hcps = db.query(HCP).all()
    return [{"id": h.id, "name": h.name, "specialty": h.specialty, "email": h.email} for h in hcps]

@app.get("/api/materials")
def get_materials(db: Session = Depends(get_db)):
    materials = db.query(Material).all()
    return [{"id": m.id, "name": m.name, "type": m.type} for m in materials]

@app.get("/api/samples")
def get_samples(db: Session = Depends(get_db)):
    samples = db.query(Sample).all()
    return [{"id": s.id, "name": s.name, "stock": s.stock} for s in samples]

@app.get("/api/interactions")
def get_interactions(db: Session = Depends(get_db)):
    interactions = db.query(Interaction).order_by(Interaction.created_at.desc()).all()
    return [format_interaction(i, db) for i in interactions]

@app.post("/api/interactions")
def create_interaction(payload: InteractionCreateSchema, db: Session = Depends(get_db)):
    # Re-use log_interaction_tool which handles database writing and entity safety
    res = log_interaction_tool(payload.dict())
    if res["status"] == "success":
        interaction = db.query(Interaction).filter(Interaction.id == res["id"]).first()
        return format_interaction(interaction, db)
    else:
        raise HTTPException(status_code=400, detail=res["message"])

@app.put("/api/interactions/{id}")
def update_interaction(id: int, payload: InteractionCreateSchema, db: Session = Depends(get_db)):
    # Re-use edit_interaction_tool which handles DB record edits and association safety
    res = edit_interaction_tool(id, payload.dict())
    if res["status"] == "success":
        interaction = db.query(Interaction).filter(Interaction.id == id).first()
        return format_interaction(interaction, db)
    else:
        raise HTTPException(status_code=400, detail=res["message"])

@app.post("/api/chat")
def chat_with_agent(payload: ChatRequestSchema):
    # Route input to LangGraph Agent
    res = run_langgraph_agent(
        message=payload.message,
        chat_history=payload.chat_history,
        current_form=payload.current_form
    )
    return res

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host="0.0.0.0", port=8000, reload=True)
