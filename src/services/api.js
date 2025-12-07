import { fetchNewsArticles, searchNews, fetchLiveNews, fetchPersonalizedNews } from './newsService';

const generateBiasData = () => {
  const left = Math.floor(Math.random() * 40) + 20;
  const center = Math.floor(Math.random() * 40) + 20;
  const right = Math.floor(Math.random() * 40) + 20;
  
  const total = left + center + right;
  return {
    left: Math.round((left / total) * 100),
    center: Math.round((center / total) * 100),
    right: Math.round((right / total) * 100)
  };
};

const transformArticle = (article, category) => {
  const biasData = generateBiasData();
  
  // Determine overall bias from leaning data for quick reference
  let overallBias = 'CENTRIST';
  if (biasData.left > biasData.right && biasData.left > biasData.center) {
    overallBias = 'PROGRESSIVE';
  } else if (biasData.right > biasData.left && biasData.right > biasData.center) {
    overallBias = 'CONSERVATIVE';
  }
  
  return {
    id: article.id || `article-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    title: article.title,
    description: article.description,
    content: article.description || 'Content not available. Click to read full article.',
    image: article.image || article.urlToImage,
    publishedAt: article.publishedAt,
    url: article.url || '#',
    source: {
      name: article.source || 'Unknown Source'
    },
    sourceCount: Math.floor(Math.random() * 5) + 1,
    leaning: biasData,
    category: category,
    bias: article.bias || overallBias,
    matchScore: article.matchScore || Math.floor(Math.random() * 20) + 75 // Default 75-95%
  };
};

const getFallbackArticles = (category) => {
  const timestamp = new Date().toISOString();
  
  const fallbackData = {
    general: [
      {
        id: 'fallback-1',
        title: "Breaking News: Major Global Developments",
        description: "Stay informed with the latest updates from around the world covering significant events and trends.",
        content: "This is a comprehensive overview of current global events. For detailed coverage, please visit our full article section.",
        image: null,
        publishedAt: timestamp,
        url: "#",
        source: { name: "Global News Network" },
        sourceCount: 3,
        leaning: { left: 35, center: 40, right: 25 },
        category: 'general',
        bias: 'CENTRIST',
        matchScore: 85
      }
    ],
    technology: [
      {
        id: 'tech-fallback-1',
        title: "Latest Technology Innovations",
        description: "Discover the newest advancements in technology that are shaping our future.",
        content: "Technology continues to evolve at a rapid pace. Read more about the latest developments.",
        image: null,
        publishedAt: timestamp,
        url: "#",
        source: { name: "Tech Review" },
        sourceCount: 2,
        leaning: { left: 30, center: 45, right: 25 },
        category: 'technology',
        bias: 'CENTRIST',
        matchScore: 88
      }
    ],
    politics: [
      {
        id: 'politics-fallback-1',
        title: "Political Landscape Update",
        description: "Current developments in the political sphere affecting national and international policies.",
        content: "Stay updated with the latest political news and analysis.",
        image: null,
        publishedAt: timestamp,
        url: "#",
        source: { name: "Politics Daily" },
        sourceCount: 4,
        leaning: { left: 40, center: 35, right: 25 },
        category: 'politics',
        bias: 'PROGRESSIVE',
        matchScore: 82
      }
    ]
  };
  
  return fallbackData[category] || fallbackData.general;
};

// Cache for API responses to prevent duplicate calls
const responseCache = new Map();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

const getCachedResponse = (key) => {
  const cached = responseCache.get(key);
  if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
    return cached.data;
  }
  return null;
};

const setCachedResponse = (key, data) => {
  responseCache.set(key, {
    data,
    timestamp: Date.now()
  });
};

export const api = {
  getArticles: async (category = "general") => {
    const cacheKey = `articles-${category}`;
    const cached = getCachedResponse(cacheKey);
    
    if (cached) {
      console.log(`API: Using cached ${category} articles...`);
      return cached;
    }
    
    try {
      console.log(`API: Fetching ${category} articles...`);
      
      const articles = await fetchNewsArticles(category);
      
      if (articles.length === 0) {
        const result = {
          status: "error",
          message: "No articles found",
          articles: []
        };
        setCachedResponse(cacheKey, result);
        return result;
      }
      
      const transformedArticles = articles.map(article => 
        transformArticle(article, category)
      );
      
      const result = {
        status: "success",
        articles: transformedArticles,
        total: transformedArticles.length,
        timestamp: new Date().toISOString()
      };
      
      setCachedResponse(cacheKey, result);
      return result;
      
    } catch (error) {
      console.error("API Error in getArticles:", error);
      const result = {
        status: "error",
        message: error.message || "Failed to fetch articles",
        articles: getFallbackArticles(category)
      };
      setCachedResponse(cacheKey, result);
      return result;
    }
  },

  getTopHeadlines: async () => {
    const cacheKey = 'top-headlines';
    const cached = getCachedResponse(cacheKey);
    
    if (cached) {
      console.log('API: Using cached top headlines...');
      return cached;
    }
    
    try {
      console.log('API: Fetching top headlines...');
      
      const articles = await fetchNewsArticles('general');
      
      if (articles.length === 0) {
        const result = {
          status: "error",
          message: "No headlines found",
          articles: []
        };
        setCachedResponse(cacheKey, result);
        return result;
      }
      
      const transformedArticles = articles.map(article => 
        transformArticle(article, 'headlines')
      );
      
      const result = {
        status: "success",
        articles: transformedArticles,
        total: transformedArticles.length,
        timestamp: new Date().toISOString()
      };
      
      setCachedResponse(cacheKey, result);
      return result;
      
    } catch (error) {
      console.error("API Error in getTopHeadlines:", error);
      const result = {
        status: "error",
        message: error.message || "Failed to fetch headlines",
        articles: getFallbackArticles('general')
      };
      setCachedResponse(cacheKey, result);
      return result;
    }
  },

  searchArticles: async (query, category = "general") => {
    const cacheKey = `search-${query}-${category}`;
    const cached = getCachedResponse(cacheKey);
    
    if (cached) {
      console.log(`API: Using cached search for "${query}"...`);
      return cached;
    }
    
    try {
      console.log(`🔍 API: Searching for "${query}" in ${category}...`);
      
      // First try the dedicated search function
      let searchResults = [];
      try {
        searchResults = await searchNews(query);
      } catch (searchError) {
        console.log('Search API failed, falling back to filtering...');
        // Fallback to filtering all articles
        const allArticles = await fetchNewsArticles(category);
        searchResults = allArticles.filter(article => {
          const title = article.title || '';
          const description = article.description || '';
          return (
            title.toLowerCase().includes(query.toLowerCase()) ||
            description.toLowerCase().includes(query.toLowerCase())
          );
        });
      }
      
      console.log(`✅ Found ${searchResults.length} articles for "${query}"`);
      
      if (searchResults.length === 0) {
        console.log('❌ No articles found for query:', query);
        const result = {
          status: "error",
          message: `No results found for "${query}"`,
          articles: []
        };
        setCachedResponse(cacheKey, result);
        return result;
      }
      
      const transformedArticles = searchResults.map(article => 
        transformArticle(article, category)
      );
      
      const result = {
        status: "success",
        articles: transformedArticles,
        total: transformedArticles.length,
        query: query,
        timestamp: new Date().toISOString()
      };
      
      setCachedResponse(cacheKey, result);
      return result;
      
    } catch (error) {
      console.error("❌ API Error in searchArticles:", error);
      const result = {
        status: "error",
        message: error.message || "Search failed",
        articles: []
      };
      setCachedResponse(cacheKey, result);
      return result;
    }
  },

  // NEW: Get live breaking news
  getLiveNews: async (options = {}) => {
    const cacheKey = `live-news-${JSON.stringify(options)}`;
    const cached = getCachedResponse(cacheKey);
    
    if (cached) {
      console.log('API: Using cached live news...');
      return cached;
    }
    
    try {
      console.log('API: Fetching live news...');
      
      const articles = await fetchLiveNews(options);
      
      if (articles.length === 0) {
        const result = {
          status: "error",
          message: "No live news found",
          articles: []
        };
        setCachedResponse(cacheKey, result);
        return result;
      }
      
      const transformedArticles = articles.map(article => 
        transformArticle(article, article.category || 'general')
      );
      
      const result = {
        status: "success",
        articles: transformedArticles,
        total: transformedArticles.length,
        isLive: true,
        timestamp: new Date().toISOString()
      };
      
      setCachedResponse(cacheKey, result);
      return result;
      
    } catch (error) {
      console.error("API Error in getLiveNews:", error);
      const result = {
        status: "error",
        message: error.message || "Failed to fetch live news",
        articles: []
      };
      setCachedResponse(cacheKey, result);
      return result;
    }
  },

  // NEW: Get personalized news for user
  getPersonalizedNews: async (userData) => {
    const cacheKey = `personalized-${userData.userId}-${Date.now()}`; // User-specific cache
    const cached = getCachedResponse(cacheKey);
    
    if (cached) {
      console.log('API: Using cached personalized news...');
      return cached;
    }
    
    try {
      console.log('API: Fetching personalized news...', userData);
      
      const articles = await fetchPersonalizedNews(userData);
      
      if (articles.length === 0) {
        const result = {
          status: "error",
          message: "No personalized news found",
          articles: []
        };
        setCachedResponse(cacheKey, result);
        return result;
      }
      
      const transformedArticles = articles.map(article => 
        transformArticle(article, article.category || 'general')
      );
      
      // Sort by match score
      transformedArticles.sort((a, b) => b.matchScore - a.matchScore);
      
      const result = {
        status: "success",
        articles: transformedArticles,
        total: transformedArticles.length,
        isPersonalized: true,
        userBiasProfile: userData.biasProfile,
        timestamp: new Date().toISOString()
      };
      
      setCachedResponse(cacheKey, result);
      return result;
      
    } catch (error) {
      console.error("API Error in getPersonalizedNews:", error);
      const result = {
        status: "error",
        message: error.message || "Failed to fetch personalized news",
        articles: []
      };
      setCachedResponse(cacheKey, result);
      return result;
    }
  },

  // NEW: Get trending news
  getTrendingNews: async () => {
    const cacheKey = 'trending-news';
    const cached = getCachedResponse(cacheKey);
    
    if (cached) {
      console.log('API: Using cached trending news...');
      return cached;
    }
    
    try {
      console.log('API: Fetching trending news...');
      
      // Fetch live news with trending flag
      const articles = await fetchLiveNews({
        limit: 10,
        trending: true,
        categories: ['general', 'politics', 'technology', 'business']
      });
      
      if (articles.length === 0) {
        const result = {
          status: "error",
          message: "No trending news found",
          articles: []
        };
        setCachedResponse(cacheKey, result);
        return result;
      }
      
      const transformedArticles = articles.map(article => 
        transformArticle(article, article.category || 'general')
      );
      
      // Mark as trending
      transformedArticles.forEach(article => {
        article.isTrending = true;
      });
      
      const result = {
        status: "success",
        articles: transformedArticles,
        total: transformedArticles.length,
        isTrending: true,
        timestamp: new Date().toISOString()
      };
      
      setCachedResponse(cacheKey, result);
      return result;
      
    } catch (error) {
      console.error("API Error in getTrendingNews:", error);
      const result = {
        status: "error",
        message: error.message || "Failed to fetch trending news",
        articles: []
      };
      setCachedResponse(cacheKey, result);
      return result;
    }
  },

  // NEW: Clear cache (useful for manual refresh)
  clearCache: () => {
    responseCache.clear();
    console.log('API cache cleared');
    return {
      status: "success",
      message: "Cache cleared successfully"
    };
  },

  // NEW: Get cache stats
  getCacheStats: () => {
    return {
      status: "success",
      cacheSize: responseCache.size,
      cacheEntries: Array.from(responseCache.keys())
    };
  }
};