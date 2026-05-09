from database import get_supabase
import json

def check_schema():
    supabase = get_supabase()
    try:
        # Try to select one row with all columns
        res = supabase.table("candidates").select("*").limit(1).execute()
        if res.data:
            print(f"Columns found: {list(res.data[0].keys())}")
        else:
            print("No data found in candidates table.")
    except Exception as e:
        print(f"Error checking schema: {e}")

if __name__ == "__main__":
    check_schema()
