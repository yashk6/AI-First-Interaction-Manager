import os
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import dotenv

# Load env variables from root workspace directory if present
# This checks parent directories relative to this file
dotenv_path = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), '.env')
if os.path.exists(dotenv_path):
    dotenv.load_dotenv(dotenv_path)
else:
    dotenv.load_dotenv()

# Fetch DB URL, defaulting to local SQLite if not provided
# Prefer DIRECT_URL for direct connections (e.g. from Python backend) over DATABASE_URL (which might have pgbouncer)
DATABASE_URL = os.getenv("DIRECT_URL") or os.getenv("DATABASE_URL")

if not DATABASE_URL:
    # Fallback to local SQLite file
    DATABASE_URL = "sqlite:///./hcp_crm.db"
    print("Database URL not found in environment, falling back to local SQLite: ./hcp_crm.db")
else:
    # SQLAlchemy requires 'postgresql://' instead of 'postgres://'
    if DATABASE_URL.startswith("postgres://"):
        DATABASE_URL = DATABASE_URL.replace("postgres://", "postgresql://", 1)
    
    # Strip pgbouncer=true query parameter if it exists as it is not supported by psycopg2
    if "pgbouncer=true" in DATABASE_URL:
        # Remove pgbouncer=true and handle surrounding '&' or '?' characters
        if "?pgbouncer=true&" in DATABASE_URL:
            DATABASE_URL = DATABASE_URL.replace("pgbouncer=true&", "")
        elif "&pgbouncer=true" in DATABASE_URL:
            DATABASE_URL = DATABASE_URL.replace("&pgbouncer=true", "")
        elif "?pgbouncer=true" in DATABASE_URL:
            DATABASE_URL = DATABASE_URL.replace("?pgbouncer=true", "")
            
    print(f"Connecting to database: {DATABASE_URL.split('@')[-1] if '@' in DATABASE_URL else DATABASE_URL}")

# SQLite specific config
connect_args = {}
if DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
