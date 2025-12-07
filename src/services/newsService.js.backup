// newsService.js - Complete API Service

// API Configuration
const API_CONFIG = {
  gnews: {
    key: process.env.REACT_APP_GNEWS_API_KEY || '9e498d0b494baaf84956a568df49671b',
    baseUrl: 'https://gnews.io/api/v4'
  },
  newsapi: {
    key: process.env.REACT_APP_NEWSAPI_KEY || '7867cb2cdbbd41ca9d05af42b51e1888',
    baseUrl: 'https://newsapi.org/v2'
  }
};

// Category mapping
const categoryMapping = {
  general: 'general',
  technology: 'technology',
  sports: 'sports',
  politics: 'general',
  local: 'general',
  environment: 'general',
  economy: 'business',
  education: 'general',
  society: 'general',
  trending: 'general',
  business: 'business',
  health: 'health',
  world: 'general'
};

// Basic fallback articles
const getFallbackArticles = (category) => {
  const timestamp = new Date().toISOString();
  return [
    {
      id: 'fallback-1',
      title: "Breaking News: Major Global Developments",
      description: "Stay informed with the latest updates from around the world covering significant events and trends.",
      content: "This is a comprehensive overview of current global events.",
      image: null,
      publishedAt: timestamp,
      url: "#",
      source: 'Global News Network',
      bias: "CENTRIST",
      category: category || 'general'
    }
  ];
};

// Basic bias analysis
const analyzeArticleBias = (title, description) => {
  const text = (title + ' ' + (description || '')).toLowerCase();
  
  const progressiveKeywords = [
    'climate change', 'renewable', 'green new deal', 'social justice', 
    'equity', 'lgbtq', 'universal healthcare', 'progressive', 'left-wing'
  ];
  
  const conservativeKeywords = [
    'limited government', 'traditional', 'free market', 'conservative', 
    'right-wing', 'tax cut', 'border security', 'second amendment'
  ];
  
  const progressiveCount = progressiveKeywords.filter(keyword => text.includes(keyword)).length;
  const conservativeCount = conservativeKeywords.filter(keyword => text.includes(keyword)).length;
  
  if (progressiveCount > conservativeCount) return 'PROGRESSIVE';
  if (conservativeCount > progressiveCount) return 'CONSERVATIVE';
  
  return ['PROGRESSIVE', 'CONSERVATIVE', 'CENTRIST'][Math.floor(Math.random() * 3)];
};

// Calculate bias match score
const calculateBiasMatchScore = (userBias, articleBias) => {
  const biasScores = {
    'PROGRESSIVE': { 'PROGRESSIVE': 95, 'CENTRIST': 85, 'CONSERVATIVE': 60 },
    'CENTRIST': { 'PROGRESSIVE': 80, 'CENTRIST': 90, 'CONSERVATIVE': 80 },
    'CONSERVATIVE': { 'PROGRESSIVE': 60, 'CENTRIST': 85, 'CONSERVATIVE': 95 }
  };
  
  const userBiasUpper = userBias?.toUpperCase() || 'CENTRIST';
  const articleBiasUpper = articleBias?.toUpperCase() || 'CENTRIST';
  
  return biasScores[userBiasUpper]?.[articleBiasUpper] || 75;
};

// GNews API Implementation
const fetchFromGNews = async (category = 'general', options = {}) => {
  try {
    const apiCategory = categoryMapping[category] || 'general';
    const limit = options.limit || 10;
    
    let url;
    if (options.query) {
      url = `${API_CONFIG.gnews.baseUrl}/search?q=${encodeURIComponent(options.query)}&token=${API_CONFIG.gnews.key}&lang=en&max=${limit}`;
    } else {
      url = `${API_CONFIG.gnews.baseUrl}/top-headlines?token=${API_CONFIG.gnews.key}&category=${apiCategory}&lang=en&max=${limit}&country=us`;
    }
    
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`GNews API error: ${response.status}`);
    }

    const data = await response.json();
    
    if (data.articles && data.articles.length > 0) {
      return data.articles.map((article, index) => ({
        id: `gnews-${index}-${Date.now()}`,
        title: article.title,
        description: article.description,
        url: article.url,
        image: article.image,
        publishedAt: article.publishedAt,
        source: article.source?.name || 'Unknown Source',
        category: category,
        bias: analyzeArticleBias(article.title, article.description)
      }));
    }
    throw new Error('No articles from GNews');
  } catch (error) {
    console.warn('GNews failed:', error.message);
    throw error;
  }
};

// NewsAPI Implementation
const fetchFromNewsAPI = async (category = 'general', options = {}) => {
  try {
    const apiCategory = categoryMapping[category] || 'general';
    const limit = options.limit || 10;
    
    let url;
    if (options.query) {
      url = `${API_CONFIG.newsapi.baseUrl}/everything?apiKey=${API_CONFIG.newsapi.key}&q=${encodeURIComponent(options.query)}&language=en&pageSize=${limit}`;
    } else {
      url = `${API_CONFIG.newsapi.baseUrl}/top-headlines?apiKey=${API_CONFIG.newsapi.key}&category=${apiCategory}&language=en&pageSize=${limit}&country=us`;
    }
    
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`NewsAPI error: ${response.status}`);
    }

    const data = await response.json();
    
    if (data.articles && data.articles.length > 0) {
      return data.articles.map((article, index) => ({
        id: `newsapi-${index}-${Date.now()}`,
        title: article.title,
        description: article.description,
        url: article.url,
        image: article.urlToImage,
        publishedAt: article.publishedAt,
        source: article.source?.name || 'Unknown Source',
        category: category,
        bias: analyzeArticleBias(article.title, article.description)
      }));
    }
    throw new Error('No articles from NewsAPI');
  } catch (error) {
    console.warn('NewsAPI failed:', error.message);
    throw error;
  }
};

// Main function with fallback logic
export const fetchNewsArticles = async (category = 'general', options = {}) => {
  console.log(`Fetching ${category} news articles...`);
  
  try {
    console.log('Trying GNews API...');
    const articles = await fetchFromGNews(category, options);
    console.log(`Successfully loaded ${articles.length} articles from GNews`);
    return articles;
  } catch (gnewsError) {
    console.log('GNews failed, trying NewsAPI...');
    
    try {
      const articles = await fetchFromNewsAPI(category, options);
      console.log(`Successfully loaded ${articles.length} articles from NewsAPI`);
      return articles;
    } catch (newsapiError) {
      console.log('Both APIs failed, using fallback articles');
      return getFallbackArticles(category);
    }
  }
};

// Search functionality
export const searchNews = async (query) => {
  try {
    const url = `https://gnews.io/api/v4/search?q=${encodeURIComponent(query)}&token=${API_CONFIG.gnews.key}&lang=en&max=10`;
    
    const response = await fetch(url);
    
    if (response.ok) {
      const data = await response.json();
      if (data.articles && data.articles.length > 0) {
        return data.articles.map((article, index) => ({
          id: `search-${index}-${Date.now()}`,
          title: article.title,
          description: article.description,
          url: article.url,
          image: article.image,
          publishedAt: article.publishedAt,
          source: article.source?.name || 'Unknown Source',
          bias: analyzeArticleBias(article.title, article.description)
        }));
      }
    }
  } catch (error) {
    console.warn('GNews search failed:', error);
  }
  
  return getFallbackArticles('search').filter(article => 
    article.title.toLowerCase().includes(query.toLowerCase()) ||
    article.description.toLowerCase().includes(query.toLowerCase())
  );
};

// Enhanced fetchLiveNews function for ForYou page
export const fetchLiveNews = async (options = {}) => {
  const { limit = 10, categories = ['general'], trending = false } = options;
  
  try {
    const allArticles = [];
    
    for (const category of categories) {
      try {
        const articles = await fetchNewsArticles(category, { limit: Math.ceil(limit / categories.length) });
        allArticles.push(...articles);
      } catch (error) {
        console.warn(`Failed to fetch ${category} news:`, error);
      }
    }
    
    // Remove duplicates
    const uniqueArticles = [];
    const seenUrls = new Set();
    
    for (const article of allArticles) {
      if (!seenUrls.has(article.url)) {
        seenUrls.add(article.url);
        uniqueArticles.push(article);
      }
    }
    
    // Sort by date (newest first)
    uniqueArticles.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
    
    // Mark trending articles
    if (trending) {
      uniqueArticles.forEach((article, index) => {
        if (index < 3) {
          article.isTrending = true;
        }
      });
    }
    
    return uniqueArticles.slice(0, limit);
  } catch (error) {
    console.error('Error fetching live news:', error);
    return getFallbackArticles('general');
  }
};

// Personalized news fetch based on user profile
export const fetchPersonalizedNews = async (userData) => {
  const { biasProfile = 'CENTRIST', preferences = {}, categories = [] } = userData;
  
  try {
    // Determine categories based on user preferences
    const userCategories = categories.length > 0 ? categories : 
      ['politics', 'technology', 'business', 'world', 'health'];
    
    // Fetch news from user's preferred categories
    const allArticles = await fetchLiveNews({
      limit: 20,
      categories: userCategories
    });
    
    // Score articles based on user bias profile
    const scoredArticles = allArticles.map(article => {
      let matchScore = calculateBiasMatchScore(biasProfile, article.bias);
      
      // Adjust score based on user preferences
      if (preferences.categories && preferences.categories.includes(article.category)) {
        matchScore += 10;
      }
      
      return {
        ...article,
        matchScore: Math.min(matchScore, 99), // Cap at 99%
        personalized: true
      };
    });
    
    // Sort by match score (highest first)
    scoredArticles.sort((a, b) => b.matchScore - a.matchScore);
    
    return scoredArticles.slice(0, 15); // Return top 15
  } catch (error) {
    console.error('Error fetching personalized news:', error);
    return [];
  }
};

// Export all functions
export default {
  fetchNewsArticles,
  searchNews,
  fetchLiveNews,
  fetchPersonalizedNews,
  fetchFromGNews,
  fetchFromNewsAPI
};