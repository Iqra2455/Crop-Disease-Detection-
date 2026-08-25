from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker


# e.g., "postgresql://postgres:admin@localhost:5432/leafguard_db"
DATABASE_URL = "postgresql://postgres:admin@localhost:5432/leafguard_db"

# create Database Engine 
engine = create_engine(DATABASE_URL)

# Database Session configurator
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# database tables inherit (Base class)
Base = declarative_base()

# FastAPI ke routes mein database session access karne ka tareeqa (Dependency)
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()