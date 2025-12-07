import os
import requests
from datetime import datetime, timedelta

# News API configuration
NEWS_API_KEY = os.getenv('NEWS_API_KEY', 'your_default_api_key_here')
NEWS_API_URL = "https://gnews.io/api/v4/top-headlines"

# Category mapping for GNews
CATEGORY_MAPPING = {
    'general': 'general',
    'sports': 'sports', 
    'tech': 'technology',
    'politics': 'general',
    'business': 'business',
    'entertainment': 'entertainment',
    'health': 'health',
    'science': 'science'
}

async def get_latest_articles(category='general', count=10, query=None):
    """
    Fetch latest articles from GNews API
    """
    try:
        if query:
            # Search endpoint
            params = {
                'token': NEWS_API_KEY,
                'lang': 'en',
                'max': count,
                'q': query
            }
            response = requests.get("https://gnews.io/api/v4/search", params=params)
        else:
            # Top headlines endpoint
            gnews_category = CATEGORY_MAPPING.get(category, 'general')
            params = {
                'token': NEWS_API_KEY,
                'lang': 'en',
                'max': count,
                'category': gnews_category
            }
            response = requests.get(NEWS_API_URL, params=params)
        
        if response.status_code == 200:
            data = response.json()
            articles = data.get('articles', [])
            
            # Format articles with bias information
            formatted_articles = []
            for article in articles:
                formatted_article = {
                    'id': article.get('url', '').split('/')[-1] or str(hash(article.get('title', ''))),
                    'title': article.get('title', ''),
                    'description': article.get('description', ''),
                    'content': article.get('content', ''),
                    'url': article.get('url', ''),
                    'image': article.get('image', ''),
                    'publishedAt': article.get('publishedAt', ''),
                    'source': {
                        'name': article.get('source', {}).get('name', 'Unknown Source'),
                        'url': article.get('source', {}).get('url', '')
                    },
                    'category': category,
                    'leaning': generate_bias_breakdown(article),
                    'sourceCount': 3
                }
                formatted_articles.append(formatted_article)
            
            return formatted_articles
        else:
            print(f"News API error: {response.status_code}")
            return get_mock_articles(category, count)
            
    except Exception as e:
        print(f"Error fetching news: {e}")
        return get_mock_articles(category, count)

def generate_bias_breakdown(article):
    """
    Generate mock bias breakdown for demonstration
    """
    import random
    left = random.randint(20, 40)
    right = random.randint(20, 40) 
    center = 100 - left - right
    
    return {
        'left': max(left, 0),
        'center': max(center, 0),
        'right': max(right, 0)
    }

def get_mock_articles(category, count):
    """
    Return mock articles when API fails
    """
    mock_articles = []
    for i in range(count):
        mock_articles.append({
            'id': f'mock_{category}_{i}',
            'title': f'Sample {category.title()} Article {i+1}',
            'description': f'This is a sample description for a {category} article.',
            'content': f'Full content of the sample {category} article would go here.',
            'url': f'https://example.com/{category}/{i}',
            'image': 'https://via.placeholder.com/400x200/1a1a1a/ffffff?text=News+Image',
            'publishedAt': (datetime.now() - timedelta(hours=i)).isoformat(),
            'source': {
                'name': 'Example News',
                'url': 'https://example.com'
            },
            'category': category,
            'leaning': {
                'left': 33,
                'center': 34, 
                'right': 33
            },
            'sourceCount': 3
        })
    return mock_articles