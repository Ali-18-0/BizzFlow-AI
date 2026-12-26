"""Optional seed script for local development.

Creates ONLY the System Admin account and default PlatformSettings (AI disabled, WhatsApp OFF).
Sellers register and onboard their own businesses dynamically — NO hardcoded 3 sellers.
"""

import os
import sys

# Allow running directly from repository root: python database/seed_data/seed.py
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "backend"))

from app.core.database import Base, SessionLocal, engine
from app.models import *  # noqa: F401, F403
from app.services.auth_service import ensure_platform_bootstrap


def main():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        ensure_platform_bootstrap(db)
        print("BizFlow AI bootstrap complete: System Admin & PlatformSettings ready.")
    finally:
        db.close()


if __name__ == "__main__":
    main()
