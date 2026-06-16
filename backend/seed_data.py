"""
Standalone script to seed the database.
Run this before starting the server to ensure data is populated.
"""
import asyncio
import sys
import os

# Add the backend directory to the path
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.database import create_tables, async_session
from app.utils.seed import seed_database


async def main():
    print("🔧 Creating tables...")
    await create_tables()
    print("✅ Tables created")

    print("🌱 Seeding database...")
    async with async_session() as session:
        await seed_database(session)
    print("✅ Done!")


if __name__ == "__main__":
    asyncio.run(main())
