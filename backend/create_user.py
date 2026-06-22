import os
from supabase import create_client, Client

url: str = os.environ.get("SUPABASE_URL", "https://YOUR_PROJECT_ID.supabase.co")
key: str = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "YOUR_SECRET_KEY")

try:
    supabase: Client = create_client(url, key)
    res = supabase.auth.admin.create_user({
        "email": "user@example.com",
        "password": "securepassword",
        "email_confirm": True
    })
    print("User created successfully!")
except Exception as e:
    print(f"Error creating user: {e}")
