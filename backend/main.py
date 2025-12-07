from fastapi import FastAPI, HTTPException, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from datetime import datetime
import requests
from bson import ObjectId
from typing import Optional

# Internal imports
from services.news_service import get_latest_articles
from auth_models import UserCreate, UserLogin, UserPreferences, UserResponse, Token
from auth_utils import verify_password, get_password_hash, create_access_token, verify_token
from database import users_collection

app = FastAPI(title="TruthLens API", version="1.0.0")

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return {"message": "TruthLens API is running"}

@app.get("/api/health")
def health():
    return {"status": "ok", "message": "API running"}

# Security
security = HTTPBearer()

# Dependency to get current user
async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    user_id = verify_token(credentials.credentials)
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    user = users_collection.find_one({"_id": ObjectId(user_id)})
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
        )
    
    return user

async def get_optional_user(credentials: HTTPAuthorizationCredentials = None):
    """Optional dependency - returns user if authenticated, None if not"""
    if credentials is None:
        return None
    
    try:
        user_id = verify_token(credentials.credentials)
        if user_id:
            user = users_collection.find_one({"_id": ObjectId(user_id)})
            return user
    except:
        pass
    
    return None

# Sample realistic news data
SAMPLE_ARTICLES = {
    "general": [
        {
            "id": "1",
            "title": "Global Climate Summit Reaches Historic Agreement on Emissions",
            "description": "World leaders unite on ambitious carbon reduction targets for 2030.",
            "content": "In a landmark decision at the Global Climate Summit, countries have committed to reducing carbon emissions by 50% before 2030. The agreement includes substantial funding for renewable energy projects and climate adaptation in developing nations. Environmental groups are calling this the most significant climate agreement since the Paris Accord.",
            "url": "https://truthlens.com/article/climate-summit-2024",
            "image": "https://images.unsplash.com/photo-1569163139394-de44cb54d0c3?w=400&h=250&fit=crop",
            "publishedAt": "2024-01-15T14:30:00Z",
            "source": {"name": "Global News Network"},
            "category": "general",
            "leaning": {"left": 65, "center": 25, "right": 10},
            "sourceCount": 3,
            "location": "International"
        },
        {
            "id": "2", 
            "title": "Tech Giant Unveils Revolutionary AI Assistant",
            "description": "New AI system can understand and respond to complex human emotions.",
            "content": "A leading technology company has announced a breakthrough in artificial intelligence: an AI assistant capable of understanding emotional context and responding with empathy. Early demonstrations show the system providing mental health support and personalized learning assistance. Critics raise concerns about privacy and emotional manipulation.",
            "url": "https://truthlens.com/article/ai-assistant-breakthrough",
            "image": "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=400&h=250&fit=crop",
            "publishedAt": "2024-01-15T12:15:00Z",
            "source": {"name": "Tech Innovation Daily"},
            "category": "technology",
            "leaning": {"left": 30, "center": 50, "right": 20},
            "sourceCount": 2,
            "location": "United States"
        },
        {
            "id": "3",
            "title": "Stock Markets Hit Record High Amid Economic Recovery",
            "description": "Global markets surge as economic indicators show strong post-pandemic growth.",
            "content": "Stock markets around the world reached unprecedented levels today, with the S&P 500 and NASDAQ both setting new records. Analysts attribute the surge to strong corporate earnings, declining inflation, and optimistic economic forecasts. The rally was led by technology and renewable energy sectors.",
            "url": "https://truthlens.com/article/markets-record-high",
            "image": "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=400&h=250&fit=crop",
            "publishedAt": "2024-01-15T10:45:00Z",
            "source": {"name": "Financial Times"},
            "category": "business",
            "leaning": {"left": 25, "center": 40, "right": 35},
            "sourceCount": 4,
            "location": "Global"
        }
    ],
    "sports": [
        {
            "id": "4",
            "title": "Underdog Team Wins Championship in Historic Upset",
            "description": "Last-place team completes incredible turnaround to claim championship title.",
            "content": "In one of the greatest underdog stories in sports history, a team that was ranked last at the beginning of the season has won the championship. The victory came in overtime with a stunning last-second goal that left fans in disbelief. The team's coach credited their success to perseverance and innovative training methods.",
            "url": "https://truthlens.com/article/championship-upset",
            "image": "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400&h=250&fit=crop",
            "publishedAt": "2024-01-15T16:20:00Z",
            "source": {"name": "Sports Network"},
            "category": "sports",
            "leaning": {"left": 20, "center": 60, "right": 20},
            "sourceCount": 2,
            "location": "United States"
        }
    ],
    "politics": [
        {
            "id": "5",
            "title": "Bipartisan Bill Aims to Reform Healthcare System",
            "description": "Lawmakers from both parties propose comprehensive healthcare legislation.",
            "content": "In a rare show of bipartisanship, legislators have introduced a bill that would expand healthcare coverage while controlling costs. The proposal includes measures to reduce prescription drug prices and increase access to mental health services. The bill has received support from healthcare providers but faces opposition from pharmaceutical companies.",
            "url": "https://truthlens.com/article/healthcare-bill",
            "image": "https://images.unsplash.com/photo-1529107386315-e1a2ed48a620?w=400&h=250&fit=crop",
            "publishedAt": "2024-01-15T13:10:00Z",
            "source": {"name": "Political Review"},
            "category": "politics",
            "leaning": {"left": 45, "center": 35, "right": 20},
            "sourceCount": 3,
            "location": "United States"
        }
    ]
}

# Authentication Endpoints
@app.post("/api/auth/register", response_model=Token)
async def register(user_data: UserCreate):
    """Register a new user"""
    # Check if user already exists
    existing_user = users_collection.find_one({"email": user_data.email})
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered"
        )
    
    # Create new user
    user_dict = {
        "email": user_data.email,
        "password": get_password_hash(user_data.password),
        "preferences": {
            "topics": [],
            "sources": [],
            "biasPreference": "balanced",
            "location": ""
        },
        "readingHistory": [],
        "created_at": datetime.utcnow()
    }
    
    result = users_collection.insert_one(user_dict)
    user_dict["_id"] = result.inserted_id
    
    # Create token
    access_token = create_access_token(data={"sub": str(user_dict["_id"])})
    
    # Prepare user response
    user_response = UserResponse(
        id=str(user_dict["_id"]),
        email=user_dict["email"],
        preferences=UserPreferences(**user_dict["preferences"]),
        created_at=user_dict["created_at"]
    )
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        user=user_response
    )

@app.post("/api/auth/login", response_model=Token)
async def login(user_data: UserLogin):
    """Login user"""
    user = users_collection.find_one({"email": user_data.email})
    if not user or not verify_password(user_data.password, user["password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password"
        )
    
    # Create token
    access_token = create_access_token(data={"sub": str(user["_id"])})
    
    # Prepare user response
    user_response = UserResponse(
        id=str(user["_id"]),
        email=user["email"],
        preferences=UserPreferences(**user["preferences"]),
        created_at=user["created_at"]
    )
    
    return Token(
        access_token=access_token,
        token_type="bearer",
        user=user_response
    )

@app.get("/api/auth/me", response_model=UserResponse)
async def get_current_user_profile(current_user: dict = Depends(get_current_user)):
    """Get current user profile"""
    return UserResponse(
        id=str(current_user["_id"]),
        email=current_user["email"],
        preferences=UserPreferences(**current_user["preferences"]),
        created_at=current_user["created_at"]
    )

@app.put("/api/auth/preferences", response_model=UserResponse)
async def update_preferences(
    preferences: UserPreferences,
    current_user: dict = Depends(get_current_user)
):
    """Update user preferences"""
    users_collection.update_one(
        {"_id": current_user["_id"]},
        {"$set": {"preferences": preferences.dict()}}
    )
    
    # Get updated user
    updated_user = users_collection.find_one({"_id": current_user["_id"]})
    
    return UserResponse(
        id=str(updated_user["_id"]),
        email=updated_user["email"],
        preferences=UserPreferences(**updated_user["preferences"]),
        created_at=updated_user["created_at"]
    )

# News Endpoints
@app.get("/api/articles")
async def get_articles(category: str = "general", country: str = "us", current_user: Optional[dict] = Depends(get_optional_user)):
    """Get articles by category"""
    try:
        articles = await get_latest_articles(category=category, country=country)
        
        return {
            "status": "success",
            "category": category,
            "country": country,
            "totalResults": len(articles),
            "articles": articles,
            "source": "NewsAPI"
        }
    except Exception as e:
        # Fallback to sample data
        articles = SAMPLE_ARTICLES.get(category, SAMPLE_ARTICLES["general"])
        return {
            "status": "success",
            "category": category,
            "country": country,
            "totalResults": len(articles),
            "articles": articles,
            "source": "Sample Data (API Fallback)"
        }

@app.get("/api/articles/search")
async def search_articles(q: str, category: str = "general", current_user: Optional[dict] = Depends(get_optional_user)):
    """Search articles"""
    if not q:
        raise HTTPException(status_code=400, detail="Query parameter 'q' is required")
    
    try:
        articles = await get_latest_articles(query=q)
        
        return {
            "status": "success",
            "query": q,
            "category": category,
            "totalResults": len(articles),
            "articles": articles,
            "source": "NewsAPI"
        }
    except Exception as e:
        # Fallback to filtered sample data
        all_articles = []
        for cat_articles in SAMPLE_ARTICLES.values():
            all_articles.extend(cat_articles)
        
        filtered_articles = [
            article for article in all_articles 
            if q.lower() in article["title"].lower() or q.lower() in article["description"].lower()
        ]
        
        if not filtered_articles:
            filtered_articles = SAMPLE_ARTICLES["general"][:2]
            for article in filtered_articles:
                article["title"] = f"Related: {article['title']}"
        
        return {
            "status": "success",
            "query": q,
            "category": category,
            "totalResults": len(filtered_articles),
            "articles": filtered_articles,
            "source": "Sample Data (API Fallback)"
        }

@app.post("/api/summarize")
async def summarize_article(article_data: dict):
    """AI article summarization"""
    title = article_data.get("title", "")
    content = article_data.get("content", "")
    
    # Simple AI summary simulation
    sentences = [s.strip() for s in content.split('.') if s.strip()]
    if len(sentences) > 3:
        summary = '. '.join(sentences[:3]) + '.'
    else:
        summary = content
    
    return {
        "status": "success",
        "summary": summary,
        "trust_score": 4,
        "key_points": sentences[:3] if len(sentences) > 3 else [content[:100] + "..."]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)