import os
from sqlalchemy import create_engine, Column, String, Float, Text, DateTime, Integer, Date, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from dotenv import load_dotenv
from datetime import datetime

load_dotenv()

DATABASE_URL = os.environ.get("DATABASE_URL")

if not DATABASE_URL:
    raise ValueError("DATABASE_URL not found in .env file. Check your backend/.env")

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class Satellite(Base):
    __tablename__ = "satellites"

    norad_id = Column(String(10), primary_key=True)
    name = Column(String(255))
    country = Column(String(100))
    launch_date = Column(Date)
    created_at = Column(DateTime, default=datetime.utcnow)


class TleHistory(Base):
    __tablename__ = "tle_history"

    id = Column(Integer, primary_key=True, autoincrement=True)
    norad_id = Column(String(10), ForeignKey("satellites.norad_id"))
    epoch = Column(DateTime)
    line1 = Column(Text)
    line2 = Column(Text)
    mean_motion = Column(Float)
    inclination = Column(Float)
    eccentricity = Column(Float)
    raan = Column(Float)
    lat = Column(Float)
    lon = Column(Float)
    altitude_km = Column(Float)
    anomaly_score = Column(Float, default=0.0)
    risk_level = Column(String(20), default="normal")
    timestamp = Column(DateTime, default=datetime.utcnow)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()