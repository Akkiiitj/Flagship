import os
import glob
import subprocess
import psycopg2
import sys
import shutil

# Add app to sys.path to import settings
# sys.path.append(os.path.join(os.path.dirname(__file__), "app"))
from app.core.config import settings

# --- CONFIGURATION ---
ALEMBIC_VERSIONS_DIR = os.path.join(os.path.dirname(__file__), "alembic", "versions")
DB_URL = settings.SQLALCHEMY_DATABASE_URI

# --- 1. Delete all migration files in alembic/versions/ ---
def delete_migration_files():
    files = glob.glob(os.path.join(ALEMBIC_VERSIONS_DIR, "*"))
    for f in files:
        if os.path.isfile(f):
            os.remove(f)
        elif os.path.isdir(f):
            shutil.rmtree(f)
    print(f"Deleted {len(files)} migration files from {ALEMBIC_VERSIONS_DIR}")

# --- 2. Drop alembic_version table from the database ---
def drop_alembic_version_table():
    if not DB_URL:
        print("Set SQLALCHEMY_DATABASE_URI in your environment.")
        return
    conn = psycopg2.connect(DB_URL)
    conn.autocommit = True
    cur = conn.cursor()
    try:
        cur.execute("DROP TABLE IF EXISTS alembic_version;")
        print("Dropped alembic_version table.")
    except Exception as e:
        print(f"Error dropping alembic_version table: {e}")
    finally:
        cur.close()
        conn.close()

# --- 3. Run alembic revision ---
def run_alembic_revision():
    subprocess.run(["alembic", "revision", "--autogenerate", "-m", "Description of changes"], check=True)
    print("Alembic revision created.")

# --- 4. Run alembic upgrade head ---
def run_alembic_upgrade():
    subprocess.run(["alembic", "upgrade", "head"], check=True)
    print("Alembic upgrade applied.")

if __name__ == "__main__":
    delete_migration_files()
    drop_alembic_version_table()
    run_alembic_revision()
    run_alembic_upgrade() 