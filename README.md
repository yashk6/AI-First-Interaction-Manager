# AI-First CRM HCP Module – Log Interaction Screen

A modern CRM interface for pharmaceutical and life-sciences field representatives to log and manage interactions with Healthcare Professionals (HCPs). This project features a split-screen interface:
1. **Left Side**: A structured data entry form with searchable selectors, multi-select sections for materials/samples, observed sentiment radios, and AI suggested next steps.
2. **Right Side**: An AI Assistant Chat Panel powered by a **LangGraph** agent and **Groq LLM** that parses natural language notes, automatically extracts entities, updates the form in real-time, and interacts with the database.

---

## Technical Stack

- **Frontend**: React (built with Vite) + Redux for state management, styled with Vanilla CSS and Google Inter font.
- **Backend**: Python 3.11+ with FastAPI.
- **AI Agent Framework**: LangGraph.
- **LLM Provider**: Groq API (`gemma2-9b-it` as primary, `llama-3.3-70b-versatile` for extraction).
- **Database**: PostgreSQL (SQLAlchemy ORM) – configured for Neon DB and SQLite fallback.

---

## Features & User Experience

- **Conversational Form Filling**: Type natural log entries (e.g. *"Met Dr. Smith today at 3 PM, discussed LipidLow efficacy trials, positive sentiment, gave her efficacy brochure"*) in the chat panel. The LangGraph agent extracts the entities and instantly auto-populates the left-hand form.
- **Direct Database Logging**: Submit parsed records to the database with a single click using the "Log" button in the chat panel or the form itself.
- **AI-Driven Sentiment Analysis**: Auto-detects HCP sentiment (Positive / Neutral / Negative) from the text using LLM reasoning.
- **AI Suggested Follow-ups**: Proactively suggests action items (e.g., *"Schedule follow-up meeting in 2 weeks"*, *"Send safety data sheets"*) which reps can click to instantly append to the Outcomes/Follow-up textarea.
- **Materials & Sample Recommendations**: Dynamically recommends brochures and starter packs from the database based on the discussion topics.
- **Summarize from Voice Note**: Interactive mock voice recorder. Requesting user consent triggers a pulsing audio recorder and transcribes the speech to auto-fill the form via the LangGraph pipeline.

---

## Project Structure

```
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── database.py      # SQLAlchemy DB engine & connection setup
│   │   ├── models.py        # SQLAlchemy schema (HCP, Interaction, Materials, Samples)
│   │   ├── agent.py         # LangGraph orchestrator & 5 LLM tools
│   │   ├── main.py          # FastAPI server and endpoints
│   │   └── seed.py          # Database initializer and mock data seeder
│   ├── verify_backend.py    # Offline test script for DB and agent tools
│   └── .venv/               # Python virtual environment
├── frontend/
│   ├── src/
│   │   ├── components/      # React components (Form, Chat Panel, HCPSearch, etc.)
│   │   ├── store.js         # Redux configureStore & slices (form, chat, metadata)
│   │   ├── App.jsx          # Root view coordinating state & API fetching
│   │   ├── index.css        # Vanilla CSS styling with Google Inter font
│   │   └── main.jsx         # App mounting & Redux Provider wrapping
│   ├── package.json
│   └── vite.config.js
└── README.md                # This file
```

---

## How to Run Locally

### 1. Set Up the Backend

1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv .venv
   # Windows:
   .venv\Scripts\activate
   # macOS/Linux:
   source .venv/bin/activate
   ```
3. Install dependencies:
   ```bash
   pip install fastapi uvicorn sqlalchemy psycopg2-binary langgraph langchain-core langchain-groq pydantic python-dotenv
   ```
4. Set up environment variables:
   Create a `.env` file in the root directory (or reuse the existing one) and configure:
   ```env
   # PostgreSQL Connection (Defaulting to Neon DB)
   DATABASE_URL="postgresql://neondb_owner:npg_X5vqJpf2Vuma@ep-late-credit-atyk7b1f.c-9.us-east-1.aws.neon.tech/neondb?sslmode=require"
   DIRECT_URL="postgresql://neondb_owner:npg_X5vqJpf2Vuma@ep-late-credit-atyk7b1f.c-9.us-east-1.aws.neon.tech/neondb?sslmode=require"
   
   # Groq API Credentials
   GROQ_API_KEY="your_groq_api_key_here"
   ```
5. Run migrations & seed the database:
   ```bash
   python -m app.seed
   ```
6. Start the FastAPI server:
   ```bash
   python -m app.main
   ```
   The backend API will be available at `http://localhost:8000`.

### 2. Set Up the Frontend

1. Navigate to the `frontend/` directory:
   ```bash
   cd ../frontend
   ```
2. Install Node dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   Open your browser and navigate to the local URL (typically `http://localhost:5173`).

---

## LangGraph Agent & Tool Architecture

The AI assistant uses **LangGraph** to model a state-driven agent. When a user submits a message, the orchestrator:
1. Classifies user intent (extract interaction, edit record, log record, general chat).
2. Dynamically routes execution to one or more of the 5 custom tools.
3. Consolidates the outputs, updates the UI's Redux state, and replies to the representative.

### The 5 Custom Agent Tools:

1. **Log Interaction Tool** (`log_interaction_tool`)
   - **Inputs**: Extracted structured dictionary of interaction details.
   - **Process**: Validates inputs, matches the HCP name, decreases drug stock counts for any distributed samples, and writes the structured record directly into the database.
2. **Edit Interaction Tool** (`edit_interaction_tool`)
   - **Inputs**: Target interaction ID + update parameters.
   - **Process**: Queries the database for the interaction record and applies structured field updates or updates relationship association tables (materials shared/samples distributed).
3. **Sentiment Analysis Tool** (`sentiment_analysis_tool`)
   - **Inputs**: Free-text conversation logs.
   - **Process**: Prompts `gemma2-9b-it` to analyze the representative's text and return an exact sentiment classification (`Positive`, `Neutral`, or `Negative`).
4. **Follow-up Suggestion Tool** (`follow_up_suggestion_tool`)
   - **Inputs**: Topics and outcomes text.
   - **Process**: Reasons over the topics and HCP sentiment to suggest 2-4 professional next steps (e.g. *"Schedule check-in meeting"*, *"Send clinical pamphlets"*).
5. **Materials/Sample Recommendation Tool** (`materials_recommendation_tool`)
   - **Inputs**: Discussed topics and outcomes.
   - **Process**: Evaluates topics against available database items and recommends specific brochures and starter samples to distribute.
