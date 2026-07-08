import datetime as dt
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Table
from sqlalchemy.orm import relationship
from .database import Base

# Association table for Interaction <-> Material (many-to-many)
class InteractionMaterial(Base):
    __tablename__ = "interaction_materials"
    
    interaction_id = Column(Integer, ForeignKey("interactions.id", ondelete="CASCADE"), primary_key=True)
    material_id = Column(Integer, ForeignKey("materials.id", ondelete="CASCADE"), primary_key=True)
    quantity = Column(Integer, default=1)

# Association table for Interaction <-> Sample (many-to-many)
class InteractionSample(Base):
    __tablename__ = "interaction_samples"
    
    interaction_id = Column(Integer, ForeignKey("interactions.id", ondelete="CASCADE"), primary_key=True)
    sample_id = Column(Integer, ForeignKey("samples.id", ondelete="CASCADE"), primary_key=True)
    quantity = Column(Integer, default=1)

class HCP(Base):
    __tablename__ = "hcps"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), unique=True, index=True, nullable=False)
    specialty = Column(String(255), nullable=True)
    email = Column(String(255), nullable=True)
    
    interactions = relationship("Interaction", back_populates="hcp", cascade="all, delete-orphan")

class Material(Base):
    __tablename__ = "materials"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), unique=True, nullable=False)
    type = Column(String(100), default="Brochure") # Brochure, Clinical Study, PDF, etc.

class Sample(Base):
    __tablename__ = "samples"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), unique=True, nullable=False)
    stock = Column(Integer, default=0)

class Interaction(Base):
    __tablename__ = "interactions"
    
    id = Column(Integer, primary_key=True, index=True)
    hcp_id = Column(Integer, ForeignKey("hcps.id", ondelete="CASCADE"), nullable=False)
    type = Column(String(100), default="Meeting") # Meeting, Call, Email, etc.
    datetime = Column(DateTime, default=dt.datetime.utcnow, nullable=False)
    attendees = Column(Text, nullable=True) # Stored as a JSON string of attendee names
    topics = Column(Text, nullable=True)
    sentiment = Column(String(50), default="Neutral") # Positive, Neutral, Negative
    outcomes = Column(Text, nullable=True)
    follow_up_actions = Column(Text, nullable=True) # Stored as a JSON string of follow-up tasks
    created_at = Column(DateTime, default=dt.datetime.utcnow)
    
    # Relationships
    hcp = relationship("HCP", back_populates="interactions")
    materials_association = relationship("InteractionMaterial", cascade="all, delete-orphan")
    samples_association = relationship("InteractionSample", cascade="all, delete-orphan")

    @property
    def materials_list(self):
        return [assoc.material_id for assoc in self.materials_association]

    @property
    def samples_list(self):
        return [assoc.sample_id for assoc in self.samples_association]
