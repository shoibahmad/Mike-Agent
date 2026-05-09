import os
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

url: str = os.environ.get("SUPABASE_URL", "https://xyzcompany.supabase.co")
key: str = os.environ.get("SUPABASE_KEY", "public-anon-key")

# We use an optional client in case credentials are not yet set
def get_supabase() -> Client:
    return create_client(url, key)
