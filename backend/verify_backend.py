import os
import sys
import json
import dotenv

# Load environment
dotenv.load_dotenv(dotenv_path="../.env")

# Add the parent directory to Python path
sys.path.append(os.path.abspath(os.path.dirname(__file__)))

from app.database import SessionLocal, Base, engine
from app.models import HCP, Material, Sample, Interaction
from app.agent import (
    sentiment_analysis_tool,
    follow_up_suggestion_tool,
    materials_recommendation_tool,
    log_interaction_tool,
    edit_interaction_tool
)

def test_database():
    print("Testing database connection and query...")
    db = SessionLocal()
    try:
        hcps = db.query(HCP).all()
        print(f"Found {len(hcps)} HCPs in database.")
        for h in hcps:
            print(f" - {h.name} ({h.specialty})")
            
        materials = db.query(Material).all()
        print(f"Found {len(materials)} Materials.")
        
        samples = db.query(Sample).all()
        print(f"Found {len(samples)} Samples.")
        
        interactions = db.query(Interaction).all()
        print(f"Found {len(interactions)} logged interactions.")
        for i in interactions:
            print(f" - Interaction ID {i.id} with HCP ID {i.hcp_id} (Sentiment: {i.sentiment})")
            
        print("Database verification passed!\n")
    except Exception as e:
        print(f"Database verification failed: {e}\n")
    finally:
        db.close()

def test_agent_tools():
    print("Testing LangGraph Agent Tools (Mocked or API depending on key)...")
    if not os.getenv("GROQ_API_KEY"):
        print("Warning: GROQ_API_KEY environment variable is not set. Tools requiring the API will fail or fall back.")
    
    # 1. Sentiment Tool
    print("Testing Sentiment Analysis Tool...")
    sentiment = sentiment_analysis_tool("The doctor was extremely pleased with the efficacy data and would like to order starter packs.")
    print(f"Result: {sentiment}")
    
    # 2. Follow-ups Tool
    print("Testing Follow-up Suggestion Tool...")
    follow_ups = follow_up_suggestion_tool("LipidLow trials", "Wants starter packs and a brochure", "Positive")
    print(f"Result: {follow_ups}")
    
    # 3. Materials Recommendation Tool
    print("Testing Materials Recommendation Tool...")
    recs = materials_recommendation_tool("Cardiology patient LipidLow efficacy", "Requested trials summary")
    print(f"Result: {recs}")
    
    # 4. Log Interaction Tool
    print("Testing Log Interaction Tool...")
    dummy_data = {
        "hcp_name": "Dr. Jane Smith",
        "type": "Call",
        "datetime": "2026-07-08T14:30",
        "attendees": ["Dr. Jane Smith"],
        "topics": "Follow-up phone call to check on starter pack stock.",
        "sentiment": "Neutral",
        "outcomes": "Stock is sufficient, doctor has prescribed it to 2 patients.",
        "suggested_follow_ups": ["Call again in a month"],
        "materials_shared": ["Safety Profile Booklet"],
        "samples_distributed": []
    }
    log_res = log_interaction_tool(dummy_data)
    print(f"Log result: {log_res}")
    
    # 5. Edit Interaction Tool
    if log_res.get("status") == "success":
        print("Testing Edit Interaction Tool...")
        edit_res = edit_interaction_tool(log_res["id"], {"sentiment": "Positive", "outcomes": "Excellent progress, doctor loves it!"})
        print(f"Edit result: {edit_res}")

if __name__ == "__main__":
    test_database()
    # We will only run tool tests if key is set or mock testing is required
    test_agent_tools()
