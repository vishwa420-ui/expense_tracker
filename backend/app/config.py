import os
from dotenv import load_dotenv

load_dotenv()

SECRET_KEY = os.getenv("SECRET_KEY", "")
ALGORITHM = os.getenv("ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES = int(
    os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "60")
)
DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./expense_tracker.db")

if not SECRET_KEY or SECRET_KEY == "replace_with_a_long_random_secret":
    raise RuntimeError(
        "Set a unique SECRET_KEY in your .env file before starting the API."
    )
if len(SECRET_KEY) < 32:
    raise RuntimeError(
        "SECRET_KEY must be at least 32 characters. Generate one with: "
        "python -c \"import secrets; print(secrets.token_urlsafe(48))\""
    )
