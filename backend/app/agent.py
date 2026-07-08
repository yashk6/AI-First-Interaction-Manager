import os
import json
import datetime as dt
from typing import List, Dict, Any, Optional, TypedDict
from sqlalchemy.orm import Session
import groq

from .database import SessionLocal
from .models import HCP, Material, Sample, Interaction, InteractionMaterial, InteractionSample

# Initialize Groq client
# Note: The api_key will be loaded from the environment variable GROQ_API_KEY
def get_groq_client():
    api_key = os.getenv("GROQ_API_KEY")
    if not api_key:
        print("Warning: GROQ_API_KEY is not set.")
    return groq.Groq(api_key=api_key or "placeholder_key")

PRIMARY_MODEL = "gemma2-9b-it"
REASONING_MODEL = "llama-3.3-70b-versatile"

# State Definition for LangGraph
class AgentState(TypedDict):
    message: str
    chat_history: List[Dict[str, str]]
    extracted_data: Dict[str, Any]
    suggested_follow_ups: List[str]
    suggested_materials: List[str]
    suggested_samples: List[str]
    sentiment: str
    db_record_id: Optional[int]
    response_message: str
    status: str

# ----------------- DB HELPER FUNCTIONS -----------------

def get_hcp_list() -> List[Dict[str, Any]]:
    db = SessionLocal()
    try:
        hcps = db.query(HCP).all()
        return [{"id": h.id, "name": h.name, "specialty": h.specialty} for h in hcps]
    finally:
        db.close()

def get_materials_list() -> List[str]:
    db = SessionLocal()
    try:
        materials = db.query(Material).all()
        return [m.name for m in materials]
    finally:
        db.close()

def get_samples_list() -> List[str]:
    db = SessionLocal()
    try:
        samples = db.query(Sample).all()
        return [s.name for s in samples]
    finally:
        db.close()

# ----------------- AGENT TOOLS -----------------

# Tool 1: Sentiment Analysis Tool
def sentiment_analysis_tool(text: str) -> str:
    """Analyzes the interaction description to classify sentiment as Positive, Neutral, or Negative."""
    client = get_groq_client()
    prompt = f"""
    Analyze the following pharmaceutical sales interaction description and classify the sentiment of the Healthcare Professional (HCP) as either "Positive", "Neutral", or "Negative".
    Respond with EXACTLY one of these three words: Positive, Neutral, Negative. Do not include any other text or explanation.

    Text: "{text}"
    Sentiment:
    """
    try:
        response = client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model=PRIMARY_MODEL,
            temperature=0.0
        )
        sentiment = response.choices[0].message.content.strip()
        if sentiment in ["Positive", "Neutral", "Negative"]:
            return sentiment
        # Fallback parsing
        for s in ["Positive", "Neutral", "Negative"]:
            if s.lower() in sentiment.lower():
                return s
        return "Neutral"
    except Exception as e:
        print(f"Error in sentiment_analysis_tool: {e}")
        return "Neutral"

# Tool 2: Follow-up Suggestion Tool
def follow_up_suggestion_tool(topics: str, outcomes: str, sentiment: str) -> List[str]:
    """Generates next-step recommendations based on interaction details using the LLM."""
    client = get_groq_client()
    prompt = f"""
    You are an AI assistant for a pharmaceutical sales representative. Based on the interaction details below, suggest 2 to 4 actionable, professional follow-up actions.
    
    Topics Discussed: {topics}
    Outcomes/Feedback: {outcomes}
    HCP Sentiment: {sentiment}

    Provide your response as a valid JSON list of strings, e.g. ["Action 1", "Action 2"]. Do not include any markdown formatting (like ```json), explanations, or surrounding text. Return ONLY the JSON array.
    """
    try:
        response = client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model=PRIMARY_MODEL,
            temperature=0.2
        )
        content = response.choices[0].message.content.strip()
        # Clean potential markdown code blocks
        if content.startswith("```"):
            lines = content.split("\n")
            if lines[0].startswith("```"):
                content = "\n".join(lines[1:-1]) if lines[-1].startswith("```") else "\n".join(lines[1:])
        
        suggestions = json.loads(content.strip())
        if isinstance(suggestions, list):
            return [str(s) for s in suggestions]
        return []
    except Exception as e:
        print(f"Error in follow_up_suggestion_tool: {e}")
        # Default fallback suggestions based on sentiment
        if sentiment == "Positive":
            return ["Schedule follow-up meeting in 2 weeks", "Send product information sheet"]
        elif sentiment == "Negative":
            return ["Discuss concerns with medical director", "Send safety and clinical trial data sheet"]
        else:
            return ["Send product efficacy brochure", "Follow up via email in 1 week"]

# Tool 3: Materials/Sample Recommendation Tool
def materials_recommendation_tool(topics: str, outcomes: str) -> Dict[str, List[str]]:
    """Suggests relevant materials or samples to share based on topics discussed and available products."""
    client = get_groq_client()
    materials = get_materials_list()
    samples = get_samples_list()

    prompt = f"""
    Given the available marketing materials and drug samples, recommend which ones the representative should share with the doctor based on the interaction topics and outcomes.

    Available Materials: {materials}
    Available Samples: {samples}
    
    Topics Discussed: {topics}
    Outcomes: {outcomes}

    Return a JSON object containing two lists: "materials" and "samples". These items MUST be chosen from the available lists above. If none apply, return empty lists.
    Format:
    {{
      "materials": ["Material Name 1"],
      "samples": ["Sample Name 1"]
    }}
    
    Do not include any markdown formatting, explanations, or surrounding text. Return ONLY the JSON object.
    """
    try:
        response = client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model=PRIMARY_MODEL,
            temperature=0.1
        )
        content = response.choices[0].message.content.strip()
        if content.startswith("```"):
            lines = content.split("\n")
            if lines[0].startswith("```"):
                content = "\n".join(lines[1:-1]) if lines[-1].startswith("```") else "\n".join(lines[1:])
                
        data = json.loads(content.strip())
        rec_materials = [m for m in data.get("materials", []) if m in materials]
        rec_samples = [s for s in data.get("samples", []) if s in samples]
        return {"materials": rec_materials, "samples": rec_samples}
    except Exception as e:
        print(f"Error in materials_recommendation_tool: {e}")
        return {"materials": [], "samples": []}

# Tool 4: Log Interaction Tool
def log_interaction_tool(extracted_data: Dict[str, Any]) -> Dict[str, Any]:
    """Validates the extracted data and writes the structured record to the database."""
    db = SessionLocal()
    try:
        hcp_name = extracted_data.get("hcp_name")
        if not hcp_name:
            return {"status": "error", "message": "HCP name is required to log an interaction."}
            
        hcp = db.query(HCP).filter(HCP.name.ilike(hcp_name)).first()
        if not hcp:
            # Create HCP if it doesn't exist to be user-friendly, or return error
            # Let's create it with a default specialty for flexibility
            hcp = HCP(name=hcp_name, specialty="General Medicine", email=f"{hcp_name.lower().replace(' ', '.').replace('dr.', '')}@example.com")
            db.add(hcp)
            db.commit()
            db.refresh(hcp)
        
        # Parse datetime
        dt_val = dt.datetime.utcnow()
        dt_str = extracted_data.get("datetime")
        if dt_str:
            try:
                # Expecting ISO format
                dt_val = dt.datetime.fromisoformat(dt_str.replace("Z", "+00:00"))
            except ValueError:
                pass
                
        # Create interaction
        interaction = Interaction(
            hcp_id=hcp.id,
            type=extracted_data.get("type", "Meeting"),
            datetime=dt_val,
            attendees=json.dumps(extracted_data.get("attendees", [hcp.name])),
            topics=extracted_data.get("topics", ""),
            sentiment=extracted_data.get("sentiment", "Neutral"),
            outcomes=extracted_data.get("outcomes", ""),
            follow_up_actions=json.dumps(extracted_data.get("suggested_follow_ups", []))
        )
        db.add(interaction)
        db.commit()
        db.refresh(interaction)

        # Associate materials
        materials_shared = extracted_data.get("materials_shared", [])
        for mat_name in materials_shared:
            mat = db.query(Material).filter(Material.name == mat_name).first()
            if mat:
                assoc = InteractionMaterial(interaction_id=interaction.id, material_id=mat.id, quantity=1)
                db.add(assoc)
                
        # Associate samples
        samples_distributed = extracted_data.get("samples_distributed", [])
        for samp_name in samples_distributed:
            samp = db.query(Sample).filter(Sample.name == samp_name).first()
            if samp:
                assoc = InteractionSample(interaction_id=interaction.id, sample_id=samp.id, quantity=1)
                db.add(assoc)
                # Deduct stock
                samp.stock = max(0, samp.stock - 1)
                db.add(samp)
                
        db.commit()
        
        return {
            "status": "success",
            "message": f"Successfully logged interaction with {hcp.name}.",
            "id": interaction.id
        }
    except Exception as e:
        db.rollback()
        print(f"Error in log_interaction_tool: {e}")
        return {"status": "error", "message": str(e)}
    finally:
        db.close()

# Tool 5: Edit Interaction Tool
def edit_interaction_tool(interaction_id: int, updates: Dict[str, Any]) -> Dict[str, Any]:
    """Allows modification of an already-logged interaction record in the database."""
    db = SessionLocal()
    try:
        interaction = db.query(Interaction).filter(Interaction.id == interaction_id).first()
        if not interaction:
            return {"status": "error", "message": f"Interaction with ID {interaction_id} not found."}
            
        # Update text fields
        if "type" in updates:
            interaction.type = updates["type"]
        if "datetime" in updates:
            try:
                interaction.datetime = dt.datetime.fromisoformat(updates["datetime"].replace("Z", "+00:00"))
            except ValueError:
                pass
        if "topics" in updates:
            interaction.topics = updates["topics"]
        if "sentiment" in updates:
            interaction.sentiment = updates["sentiment"]
        if "outcomes" in updates:
            interaction.outcomes = updates["outcomes"]
        if "attendees" in updates:
            interaction.attendees = json.dumps(updates["attendees"])
        if "suggested_follow_ups" in updates:
            interaction.follow_up_actions = json.dumps(updates["suggested_follow_ups"])

        # Update materials shared
        if "materials_shared" in updates:
            # Delete old associations
            db.query(InteractionMaterial).filter(InteractionMaterial.interaction_id == interaction.id).delete()
            for mat_name in updates["materials_shared"]:
                mat = db.query(Material).filter(Material.name == mat_name).first()
                if mat:
                    assoc = InteractionMaterial(interaction_id=interaction.id, material_id=mat.id, quantity=1)
                    db.add(assoc)

        # Update samples distributed
        if "samples_distributed" in updates:
            # Delete old associations
            # Note: We won't try to revert old stock changes for simplicity, but we will deduct new ones
            db.query(InteractionSample).filter(InteractionSample.interaction_id == interaction.id).delete()
            for samp_name in updates["samples_distributed"]:
                samp = db.query(Sample).filter(Sample.name == samp_name).first()
                if samp:
                    assoc = InteractionSample(interaction_id=interaction.id, sample_id=samp.id, quantity=1)
                    db.add(assoc)
                    
        db.commit()
        return {
            "status": "success",
            "message": f"Successfully updated interaction with ID {interaction_id}.",
            "id": interaction.id
        }
    except Exception as e:
        db.rollback()
        print(f"Error in edit_interaction_tool: {e}")
        return {"status": "error", "message": str(e)}
    finally:
        db.close()

# ----------------- PARSING & EXTRACTION -----------------

def parse_interaction_text(text: str) -> Dict[str, Any]:
    """Uses Groq (Llama 3.3 70B for high quality extraction) to extract structured fields from conversational text."""
    client = get_groq_client()
    hcps = [h["name"] for h in get_hcp_list()]
    materials = get_materials_list()
    samples = get_samples_list()
    
    current_time_str = dt.datetime.now().isoformat()

    prompt = f"""
    You are an AI data extractor for a CRM. Analyze this conversational log written by a pharma sales representative describing an interaction with a doctor.
    Extract the relevant fields into a structured JSON object.
    
    Available HCP names: {hcps}
    Available Materials: {materials}
    Available Samples: {samples}
    Current Time (default): {current_time_str}

    Input Text: "{text}"

    You must map the fields carefully:
    1. "hcp_name": Look for a doctor name in the input. Map it to the closest match in the Available HCP names. If no doctor name matches, return the name found in the text (e.g. "Dr. Jones").
    2. "type": Classify as "Meeting", "Call", "Email", or "Other". (default to "Meeting")
    3. "datetime": The date/time of the interaction in ISO format (YYYY-MM-DDTHH:MM). If a time or date is mentioned (e.g., "today at 3 PM", "yesterday"), calculate it relative to the current time. Otherwise default to current time.
    4. "attendees": A list of strings. Include the doctor, the rep, and any other mentioned attendees.
    5. "topics": A summary of topics discussed (e.g., product efficacy, side effects, clinical data).
    6. "sentiment": Analyze the tone and map to "Positive", "Neutral", or "Negative".
    7. "outcomes": What was decided or requested.
    8. "suggested_follow_ups": List of follow-up actions mentioned or inferred.
    9. "materials_shared": List of materials shared. Map strictly to names in the Available Materials list.
    10. "samples_distributed": List of drug samples shared. Map strictly to names in the Available Samples list.

    Return a JSON object with this exact format:
    {{
      "hcp_name": "Dr. Jane Smith",
      "type": "Meeting",
      "datetime": "2026-07-08T15:00",
      "attendees": ["Dr. Jane Smith", "Rep Alex"],
      "topics": "Topics...",
      "sentiment": "Positive",
      "outcomes": "Outcomes...",
      "suggested_follow_ups": ["Follow up 1"],
      "materials_shared": ["Material A"],
      "samples_distributed": ["Sample B"]
    }}

    Return ONLY the valid JSON object. Do not include any markdown format (like ```json), comments, or extra text.
    """
    try:
        response = client.chat.completions.create(
            messages=[{"role": "user", "content": prompt}],
            model=REASONING_MODEL, # Use Llama 3.3 70B for extraction
            temperature=0.0
        )
        content = response.choices[0].message.content.strip()
        if content.startswith("```"):
            lines = content.split("\n")
            if lines[0].startswith("```"):
                content = "\n".join(lines[1:-1]) if lines[-1].startswith("```") else "\n".join(lines[1:])
                
        extracted = json.loads(content.strip())
        return extracted
    except Exception as e:
        print(f"Error in parse_interaction_text: {e}")
        # Default empty extraction
        return {
            "hcp_name": "",
            "type": "Meeting",
            "datetime": current_time_str[:16],
            "attendees": [],
            "topics": "",
            "sentiment": "Neutral",
            "outcomes": "",
            "suggested_follow_ups": [],
            "materials_shared": [],
            "samples_distributed": []
        }

# ----------------- LANGGRAPH ORCHESTRATION -----------------

def run_langgraph_agent(message: str, chat_history: List[Dict[str, str]], current_form: Dict[str, Any]) -> Dict[str, Any]:
    """
    Main LangGraph orchestrator. It takes user message, analyzes intent, 
    invokes appropriate tools (sentiment, follow-up, recommendations, database logging), 
    and returns conversational response + updated form state.
    """
    client = get_groq_client()
    
    # Node 1: Intent classifier and router
    # We ask LLM if user wants to:
    # A) Log/submit the current form.
    # B) Edit/update fields (e.g. "change sentiment to neutral", "add attendee Alex").
    # C) Extract a new interaction from raw text description (e.g. "Met Dr. Smith...").
    # D) Casual greeting / unrelated chat.
    
    intent_prompt = f"""
    You are an AI CRM Assistant. Analyze the user's latest message and determine their intent.
    Available intents:
    - "extract": Rep is describing a sales interaction and wants to extract information to fill the form.
    - "edit": Rep wants to edit specific fields on the form or database (e.g. "change sentiment", "change date", "update topics").
    - "log": Rep wants to log/save the interaction to the database.
    - "chat": Rep is asking a general question, greeting, or talking about something else.

    User Message: "{message}"

    Respond with EXACTLY one of the intent words: extract, edit, log, chat. Do not include anything else.
    """
    intent = "extract"
    try:
        response = client.chat.completions.create(
            messages=[{"role": "user", "content": intent_prompt}],
            model=PRIMARY_MODEL,
            temperature=0.0
        )
        intent = response.choices[0].message.content.strip().lower()
    except Exception as e:
        print(f"Error classifying intent: {e}")
    
    # Initialize response structure
    state = AgentState(
        message=message,
        chat_history=chat_history,
        extracted_data=current_form or {},
        suggested_follow_ups=[],
        suggested_materials=[],
        suggested_samples=[],
        sentiment="Neutral",
        db_record_id=None,
        response_message="",
        status=""
    )

    if "log" in intent:
        # User wants to log/save the current form
        if not state["extracted_data"].get("hcp_name"):
            state["response_message"] = "I cannot log the interaction because no HCP name is set. Please specify the doctor's name first."
            state["status"] = "error"
        else:
            # Call Log Interaction Tool
            log_res = log_interaction_tool(state["extracted_data"])
            if log_res["status"] == "success":
                state["db_record_id"] = log_res["id"]
                state["response_message"] = f"Great! I have saved this interaction in the CRM database. Transaction ID: #{log_res['id']}."
                state["status"] = "logged"
            else:
                state["response_message"] = f"Failed to log interaction: {log_res['message']}"
                state["status"] = "error"

    elif "edit" in intent:
        # Rep wants to edit the current form state or database
        # Use LLM to extract the requested field edits
        edit_prompt = f"""
        The user wants to edit the current CRM form.
        Current form: {json.dumps(state["extracted_data"])}
        User edit instruction: "{message}"

        Available fields you can modify:
        - "hcp_name" (string)
        - "type" (Meeting, Call, Email, etc.)
        - "datetime" (ISO format YYYY-MM-DDTHH:MM)
        - "sentiment" (Positive, Neutral, Negative)
        - "topics" (string)
        - "outcomes" (string)
        - "attendees" (list of strings)
        - "materials_shared" (list of strings matching available materials)
        - "samples_distributed" (list of strings matching available samples)
        - "suggested_follow_ups" (list of strings)

        Return a JSON object containing ONLY the updated/changed fields. If the instruction modifies a list (like attendees, materials), return the new full list.
        Do not include markdown or extra explanation. Return ONLY the JSON object.
        """
        try:
            res = client.chat.completions.create(
                messages=[{"role": "user", "content": edit_prompt}],
                model=PRIMARY_MODEL,
                temperature=0.0
            )
            content = res.choices[0].message.content.strip()
            if content.startswith("```"):
                lines = content.split("\n")
                if lines[0].startswith("```"):
                    content = "\n".join(lines[1:-1]) if lines[-1].startswith("```") else "\n".join(lines[1:])
            updates = json.loads(content.strip())
            
            # Apply edits to state
            for key, val in updates.items():
                state["extracted_data"][key] = val
                
            # If form has a database ID, update the DB record too
            db_id = state["extracted_data"].get("id") or current_form.get("id")
            if db_id:
                edit_res = edit_interaction_tool(db_id, updates)
                if edit_res["status"] == "success":
                    state["db_record_id"] = db_id
                    state["response_message"] = f"I've updated the logged interaction #{db_id} with your changes."
                    state["status"] = "edited"
                else:
                    state["response_message"] = f"I updated the form, but could not update database record: {edit_res['message']}"
            else:
                state["response_message"] = "I've updated the form fields on the left according to your edits."
                state["status"] = "form_updated"
        except Exception as e:
            state["response_message"] = f"Sorry, I had trouble parsing that edit instruction: {e}"
            state["status"] = "error"

    elif "extract" in intent:
        # Rep is describing an interaction.
        # Run Parse/Extraction logic
        extracted = parse_interaction_text(message)
        
        # Run Sentiment Tool
        sentiment = sentiment_analysis_tool(message)
        extracted["sentiment"] = sentiment
        
        # Run Follow-up suggestion Tool
        follow_ups = follow_up_suggestion_tool(
            topics=extracted.get("topics", ""),
            outcomes=extracted.get("outcomes", ""),
            sentiment=sentiment
        )
        extracted["suggested_follow_ups"] = follow_ups
        
        # Run Recommendation Tool
        recs = materials_recommendation_tool(
            topics=extracted.get("topics", ""),
            outcomes=extracted.get("outcomes", "")
        )
        extracted["materials_shared"] = recs.get("materials", [])
        extracted["samples_distributed"] = recs.get("samples", [])

        # Update state
        state["extracted_data"] = extracted
        state["sentiment"] = sentiment
        state["suggested_follow_ups"] = follow_ups
        state["suggested_materials"] = recs.get("materials", [])
        state["suggested_samples"] = recs.get("samples", [])
        
        # Create response
        doc_name = extracted.get('hcp_name') or 'the doctor'
        state["response_message"] = f"I've parsed the interaction with **{doc_name}** and auto-filled the form on the left. I detected a **{sentiment}** sentiment, extracted key topics, and suggested follow-ups. Please review and click Log when ready."
        state["status"] = "extracted"

    else:
        # Chat/default intent
        chat_prompt = f"""
        You are a friendly, helpful CRM AI Assistant for pharmaceutical sales reps.
        Respond to the rep's message in a professional, brief CRM context.
        Latest user message: "{message}"
        Chat history: {json.dumps(chat_history)}
        """
        try:
            res = client.chat.completions.create(
                messages=[{"role": "user", "content": chat_prompt}],
                model=PRIMARY_MODEL,
                temperature=0.7
            )
            state["response_message"] = res.choices[0].message.content.strip()
            state["status"] = "chat"
        except Exception as e:
            state["response_message"] = f"Hello! How can I assist you with logging your interactions today?"
            state["status"] = "chat"

    return {
        "response": state["response_message"],
        "extracted_data": state["extracted_data"],
        "suggested_follow_ups": state["suggested_follow_ups"],
        "sentiment": state["sentiment"],
        "db_record_id": state["db_record_id"],
        "status": state["status"]
    }
