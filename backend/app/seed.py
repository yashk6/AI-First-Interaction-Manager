import datetime
from .database import SessionLocal, Base, engine
from .models import HCP, Material, Sample, Interaction, InteractionMaterial, InteractionSample

def seed_database():
    # Create tables
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        # Check if database is already seeded
        if db.query(HCP).first() is not None:
            print("Database already contains data, skipping seed.")
            return

        print("Seeding database...")
        
        # 1. Seed HCPs
        hcps = [
            HCP(name="Dr. Jane Smith", specialty="Cardiology", email="jane.smith@cardio.org"),
            HCP(name="Dr. Robert Chen", specialty="Endocrinology", email="r.chen@medcenter.com"),
            HCP(name="Dr. Sarah Patel", specialty="Pediatrics", email="spatel@childrensclinic.org"),
            HCP(name="Dr. William Jones", specialty="Neurology", email="jones.neurology@gmail.com"),
            HCP(name="Dr. Elena Rostova", specialty="Oncology", email="e.rostova@cancercenter.edu")
        ]
        db.add_all(hcps)
        db.commit()
        
        # 2. Seed Materials
        materials = [
            Material(name="Efficacy Brochure V2", type="Brochure"),
            Material(name="Safety Profile Booklet", type="Brochure"),
            Material(name="Clinical Study (Phase III) Results", type="Clinical Study"),
            Material(name="Prescribing Information Guide", type="PDF"),
            Material(name="Patient Support Program Sheet", type="PDF")
        ]
        db.add_all(materials)
        db.commit()

        # 3. Seed Samples
        samples = [
            Sample(name="LipidLow 20mg Starter Pack", stock=150),
            Sample(name="GlucoGuard 5mg Sample", stock=100),
            Sample(name="CardioCare 10mg Capsule", stock=200),
            Sample(name="RespiClear Inhaler Trial Kit", stock=50)
        ]
        db.add_all(samples)
        db.commit()

        # 4. Seed an initial interaction to show history
        dr_smith = db.query(HCP).filter(HCP.name == "Dr. Jane Smith").first()
        efficacy_brochure = db.query(Material).filter(Material.name == "Efficacy Brochure V2").first()
        lipidlow_sample = db.query(Sample).filter(Sample.name == "LipidLow 20mg Starter Pack").first()

        initial_interaction = Interaction(
            hcp_id=dr_smith.id,
            type="Meeting",
            datetime=datetime.datetime.utcnow() - datetime.timedelta(days=2),
            attendees='["Dr. Jane Smith", "Rep Alex"]',
            topics="Discussed LipidLow efficacy data compared to competitors and starter pack distribution.",
            sentiment="Positive",
            outcomes="Dr. Smith expressed interest in prescribing LipidLow for new patients. She requested a clinical trial study PDF and starter packs.",
            follow_up_actions='["Send clinical study PDF", "Follow up next week about starter pack feedback"]'
        )
        db.add(initial_interaction)
        db.commit()
        
        # Add materials/samples to the interaction
        db.add(InteractionMaterial(interaction_id=initial_interaction.id, material_id=efficacy_brochure.id, quantity=1))
        db.add(InteractionSample(interaction_id=initial_interaction.id, sample_id=lipidlow_sample.id, quantity=2))
        db.commit()

        print("Database seeded successfully!")
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_database()
