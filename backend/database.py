from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()

# Use environment variable with fallback
MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017/truthlens")

client = MongoClient(MONGODB_URI)
db = client.truthlens
users_collection = db.users

# Create indexes for better performance
users_collection.create_index("email", unique=True)