import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/api";
import "./HomePage.css";

const HomePage = () => {
  const [articles, setArticles] = useState([]);
  const [warArticles, setWarArticles] = useState([]);
  const [canadianArticles, setCanadianArticles] = useState([]);
  const [localArticles, setLocalArticles] = useState([]);
  const [featuredArticle, setFeaturedArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const loadArticles = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      // Load general articles for main section
      const generalResponse = await api.getArticles('general');
      
      // Load war-specific articles for War Room
      const warResponse = await api.getArticles('war');
      
      // Load Canadian articles for Canadian Politics and Local News
      const canadianResponse = await api.getArticles('canadian-politics');
      
      // Load local Canadian news
      const localResponse = await api.getArticles('local-canada');

      if (generalResponse.status === "success" && generalResponse.articles) {
        setArticles(generalResponse.articles);
        if (generalResponse.articles.length > 0) {
          setFeaturedArticle(generalResponse.articles[0]);
        }
      }

      if (warResponse.status === "success" && warResponse.articles) {
        setWarArticles(warResponse.articles);
      }

      if (canadianResponse.status === "success" && canadianResponse.articles) {
        setCanadianArticles(canadianResponse.articles);
      }

      if (localResponse.status === "success" && localResponse.articles) {
        setLocalArticles(localResponse.articles);
      }

    } catch (error) {
      setError("Failed to connect to news service");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fallback to filter general articles if specific endpoints don't exist
  const loadArticlesWithFilter = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.getArticles('general');
      
      if (response.status === "success" && response.articles) {
        const allArticles = response.articles;
        setArticles(allArticles);
        
        if (allArticles.length > 0) {
          setFeaturedArticle(allArticles[0]);
        }

        // Filter for war articles (Ukraine, Gaza, Palestine, etc.)
        const warArticles = allArticles.filter(article => 
          article.title.toLowerCase().includes('war') ||
          article.title.toLowerCase().includes('ukraine') ||
          article.title.toLowerCase().includes('gaza') ||
          article.title.toLowerCase().includes('palestine') ||
          article.title.toLowerCase().includes('conflict') ||
          article.title.toLowerCase().includes('israel') ||
          article.description.toLowerCase().includes('war') ||
          article.description.toLowerCase().includes('conflict')
        );
        setWarArticles(warArticles.length > 0 ? warArticles : allArticles.slice(0, 3));

        // Filter for Canadian politics
        const canadianArticles = allArticles.filter(article =>
          article.title.toLowerCase().includes('canada') ||
          article.title.toLowerCase().includes('canadian') ||
          article.title.toLowerCase().includes('trudeau') ||
          article.title.toLowerCase().includes('ottawa') ||
          article.source?.name.toLowerCase().includes('canada')
        );
        setCanadianArticles(canadianArticles.length > 0 ? canadianArticles : allArticles.slice(0, 3));

        // Filter for local Canadian news
        const localArticles = allArticles.filter(article =>
          article.title.toLowerCase().includes('toronto') ||
          article.title.toLowerCase().includes('vancouver') ||
          article.title.toLowerCase().includes('montreal') ||
          article.title.toLowerCase().includes('calgary') ||
          article.title.toLowerCase().includes('alberta') ||
          article.title.toLowerCase().includes('ontario') ||
          article.title.toLowerCase().includes('british columbia') ||
          article.source?.name.toLowerCase().includes('local')
        );
        setLocalArticles(localArticles.length > 0 ? localArticles : allArticles.slice(0, 3));

      } else {
        setError("Failed to load articles");
      }
    } catch (error) {
      setError("Failed to connect to news service");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadArticlesWithFilter();
  }, [loadArticlesWithFilter]);

  const handleArticleClick = (article) => {
    navigate(`/article/${article.id}`, { state: { article } });
  };

  const handleTopicClick = (topic) => {
    navigate(`/topic/${topic.toLowerCase().replace(/\s+/g, '-')}`);
  };

  const getBiasType = (leaning) => {
    const { left, center, right } = leaning;
    if (left >= center && left >= right) return "left";
    if (center >= left && center >= right) return "center";
    return "right";
  };

  const getHighestBias = (leaning) => {
    const { left, center, right } = leaning;
    return Math.max(left, center, right);
  };

  const formatDate = (dateString) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return 'Recent';
    }
  };

  if (loading) {
    return (
      <div className="homepage">
        <div className="loading">
          <div className="loading-spinner"></div>
          <p>Loading latest news from TruthLens...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="homepage">
      {error && (
        <div className="error-banner">
          <span>{error}</span>
          <button onClick={loadArticlesWithFilter}>Retry</button>
        </div>
      )}

      {/* ORIGINAL 3-COLUMN LAYOUT - 25%/50%/25% */}
      <div className="content-container">
        {/* Left Column - Daily News */}
        <div className="left-column">
          <div className="section-header">
            <h2>Daily News</h2>
            <div className="stories-count">
              {articles.length} stories
            </div>
          </div>

          {articles.slice(1, 6).map((article) => (
            <div 
              key={article.id} 
              className="left-article" 
              onClick={() => handleArticleClick(article)}
            >
              <h3>{article.title}</h3>
              <div className="left-article-meta">
                <div className="left-bias-indicator">
                  <span>{getHighestBias(article.leaning)}% {getBiasType(article.leaning)}</span>
                </div>
                <div className="sources-count">{article.sourceCount || 3} sources</div>
              </div>
            </div>
          ))}

          <div className="section-header">
            <h2>Daily Briefing</h2>
            <div className="date-badge">
              {new Date().toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}
            </div>
          </div>

          <div className="daily-briefing-articles">
            {articles.slice(6, 8).map((article) => (
              <div 
                key={article.id} 
                className="daily-briefing-article" 
                onClick={() => handleArticleClick(article)}
              >
                <img 
                  src={article.image}
                  alt={article.title}
                  onError={(e) => {
                    e.target.src = "https://via.placeholder.com/70x70/1a1a1a/ffffff?text=News";
                  }}
                />
                <div className="daily-briefing-article-content">
                  <h3>{article.title}</h3>
                  <div className="daily-briefing-bias">
                    <div className="compact-bias-bar">
                      <div className="compact-bias-left" style={{width: `${article.leaning.left}%`}}></div>
                      <div className="compact-bias-center" style={{width: `${article.leaning.center}%`}}></div>
                      <div className="compact-bias-right" style={{width: `${article.leaning.right}%`}}></div>
                    </div>
                    <span>{article.sourceCount || 3} sources</span>
                  </div>
                  <div className="daily-briefing-meta">
                    <span>{getHighestBias(article.leaning)}% {getBiasType(article.leaning)}</span>
                    <span>{formatDate(article.publishedAt)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Center Column - Featured Article */}
        <div className="center-column">
          {featuredArticle && (
            <div className="featured-story">
              <img 
                src={featuredArticle.image}
                alt={featuredArticle.title}
                className="featured-image"
                onError={(e) => {
                  e.target.src = "https://via.placeholder.com/600x280/1a1a1a/ffffff?text=Featured+News";
                }}
              />
              <div className="featured-content">
                <h2>{featuredArticle.title}</h2>
                
                <div className="bias-bar-rectangle">
                  <div className="bias-bar">
                    <div className="bias-segment left" style={{width: `${featuredArticle.leaning.left}%`}}>
                      <span className="bias-text">Left {featuredArticle.leaning.left}%</span>
                    </div>
                    <div className="bias-segment center" style={{width: `${featuredArticle.leaning.center}%`}}>
                      <span className="bias-text">Center {featuredArticle.leaning.center}%</span>
                    </div>
                    <div className="bias-segment right" style={{width: `${featuredArticle.leaning.right}%`}}>
                      <span className="bias-text">Right {featuredArticle.leaning.right}%</span>
                    </div>
                  </div>
                </div>

                <div className="article-content">
                  <p>{featuredArticle.content}</p>
                </div>

                <div className="article-meta">
                  <div className="source-info">
                    <span className="source-name">{featuredArticle.source.name}</span>
                    <span className="publish-date">Published: {formatDate(featuredArticle.publishedAt)}</span>
                  </div>
                  <button 
                    className="read-full-button"
                    onClick={() => handleArticleClick(featuredArticle)}
                  >
                    Read Full Article →
                  </button>
                </div>
              </div>
            </div>
          )}

          {articles.slice(2, 5).map((article) => (
            <div 
              key={article.id} 
              className="center-article" 
              onClick={() => handleArticleClick(article)}
            >
              <h3>{article.title}</h3>
              <p>{article.description}</p>
              <div className="center-article-meta">
                <span className="sources-count">{article.sourceCount || 3} sources</span>
                <div className="left-bias-indicator">
                  <span>{getHighestBias(article.leaning)}% {getBiasType(article.leaning)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Right Column - Bias Insights */}
        <div className="right-column">
          <div className="sidebar-section">
            <h3>Bias Breakdown</h3>
            <div className="bias-trends">
              <div className="bias-trend-item">
                <div className="trend-topic">Trump</div>
                <div className="trend-bias">
                  <div className="bias-bar-mini">
                    <div className="bias-left" style={{width: '35%'}}></div>
                    <div className="bias-center" style={{width: '25%'}}></div>
                    <div className="bias-right" style={{width: '40%'}}></div>
                  </div>
                  <span className="bias-label">Right</span>
                </div>
              </div>
              
              <div className="bias-trend-item">
                <div className="trend-topic">Climate</div>
                <div className="trend-bias">
                  <div className="bias-bar-mini">
                    <div className="bias-left" style={{width: '60%'}}></div>
                    <div className="bias-center" style={{width: '25%'}}></div>
                    <div className="bias-right" style={{width: '15%'}}></div>
                  </div>
                  <span className="bias-label">Left</span>
                </div>
              </div>
              
              <div className="bias-trend-item">
                <div className="trend-topic">Economy</div>
                <div className="trend-bias">
                  <div className="bias-bar-mini">
                    <div className="bias-left" style={{width: '30%'}}></div>
                    <div className="bias-center" style={{width: '45%'}}></div>
                    <div className="bias-right" style={{width: '25%'}}></div>
                  </div>
                  <span className="bias-label">Balanced</span>
                </div>
              </div>
            </div>
          </div>

          <div className="sidebar-section">
            <h3>My News Bias</h3>
            <div className="bias-profile">
              <div className="engagement-stats">
                <div className="stat-item">
                  <div className="stat-number">0</div>
                  <div className="stat-label">Stories Read</div>
                </div>
                <div className="stat-item">
                  <div className="stat-number">0</div>
                  <div className="stat-label">Articles Compared</div>
                </div>
              </div>
              
              <div className="bias-rectangles">
                <div className="bias-rectangle left">42%</div>
                <div className="bias-rectangle center">35%</div>
                <div className="bias-rectangle right">23%</div>
              </div>
            </div>
          </div>

          <div className="sidebar-section">
            <h3>Fact Check</h3>
            <div className="fact-check">
              <div className="fact-statement">
                "The economy grew by 3.5% last quarter"
              </div>
              <div className="fact-verdict true">
                ✅ Mostly True
              </div>
              <div className="fact-sources">
                Verified by 5 independent sources
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* THIN WHITE LINE SEPARATOR */}
      <div className="full-width-separator"></div>

      {/* NEW SECTION: DAILY LOCAL NEWS - 25% left, 75% right */}
      <div className="local-news-container">
        <div className="local-news-left">
          <div className="section-header">
            <h2>Daily Local News</h2>
          </div>
          <div className="local-news-description">
            Discover stories and media bias happening right in your city.
          </div>
          <div className="city-input-container">
            <input 
              type="text" 
              placeholder="Enter your city's name"
              className="city-input"
            />
            <button className="submit-city-button">
              Submit
            </button>
          </div>
        </div>

        <div className="local-news-right">
          <div className="local-news-articles">
            {localArticles.slice(0, 3).map((article) => (
              <div 
                key={article.id} 
                className="local-news-article" 
                onClick={() => handleArticleClick(article)}
              >
                <img 
                  src={article.image}
                  alt={article.title}
                  className="local-article-image"
                  onError={(e) => {
                    e.target.src = "https://via.placeholder.com/120x100/1a1a1a/ffffff?text=Local";
                  }}
                />
                <div className="local-article-content">
                  <h3>{article.title}</h3>
                  <p>{article.description}</p>
                  <div className="local-article-bias">
                    <div className="compact-bias-bar">
                      <div className="compact-bias-left" style={{width: `${article.leaning.left}%`}}></div>
                      <div className="compact-bias-center" style={{width: `${article.leaning.center}%`}}></div>
                      <div className="compact-bias-right" style={{width: `${article.leaning.right}%`}}></div>
                    </div>
                    <span className="bias-percentage">{getHighestBias(article.leaning)}% {getBiasType(article.leaning)}</span>
                    <span className="sources-count">{article.sourceCount || 3} sources</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* THIN WHITE LINE SEPARATOR */}
      <div className="full-width-separator"></div>

      {/* NEW SECTION: WAR ROOM - 75% left, 25% right */}
      <div className="war-room-container">
        <div className="war-room-left">
          <div className="section-header">
            <h2>War Room</h2>
            <div className="section-subtitle">Global Conflict Coverage & Media Bias Analysis</div>
          </div>

          <div className="war-articles">
            {warArticles.slice(0, 3).map((article, index) => (
              <div 
                key={article.id} 
                className={`war-article ${index === 0 ? 'featured-war-article' : ''}`}
                onClick={() => handleArticleClick(article)}
              >
                <img 
                  src={article.image}
                  alt={article.title}
                  className="war-article-image"
                  onError={(e) => {
                    e.target.src = "https://via.placeholder.com/300x180/1a1a1a/ffffff?text=Conflict+News";
                  }}
                />
                <div className="war-article-content">
                  <h3>{article.title}</h3>
                  <p>{article.description}</p>
                  <div className="war-article-bias">
                    <div className="compact-bias-bar">
                      <div className="compact-bias-left" style={{width: `${article.leaning.left}%`}}></div>
                      <div className="compact-bias-center" style={{width: `${article.leaning.center}%`}}></div>
                      <div className="compact-bias-right" style={{width: `${article.leaning.right}%`}}></div>
                    </div>
                    <span className="bias-percentage">{getHighestBias(article.leaning)}% {getBiasType(article.leaning)}</span>
                    <span className="sources-count">{article.sourceCount || 3} sources</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="war-room-right">
          <div className="sidebar-section">
            <h3>Lens+</h3>
            <div className="lens-plus-content">
              <div className="lens-plus-item">
                <div className="lens-plus-topic">Middle East Coverage</div>
                <div className="lens-plus-description">See beyond single-narrative reporting with multi-perspective analysis</div>
              </div>
              <div className="lens-plus-item">
                <div className="lens-plus-topic">Ukraine Conflict</div>
                <div className="lens-plus-description">Compare Eastern vs Western media framing of frontline developments</div>
              </div>
              <div className="lens-plus-item">
                <div className="lens-plus-topic">Global Conflicts</div>
                <div className="lens-plus-description">Comprehensive coverage of Yemen, Sudan, and other crisis zones</div>
              </div>
            </div>
          </div>

          <div className="sidebar-section">
            <h3>Truth Data Alert</h3>
            <div className="email-signup">
              <div className="email-description">
                Get notified when we detect bias blindspots in war coverage
              </div>
              <input 
                type="email" 
                placeholder="Enter your email address"
                className="email-input"
              />
              <button className="email-submit-button">
                Subscribe to Alerts
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* THIN WHITE LINE SEPARATOR */}
      <div className="full-width-separator"></div>

      {/* NEW SECTION: LATEST STORIES - 25% left, 75% right */}
      <div className="latest-stories-container">
        <div className="latest-stories-left">
          <div className="section-header">
            <h2>Latest Stories</h2>
          </div>
          <div className="latest-stories-description">
            Breaking news coverage from multiple sources with bias analysis.
          </div>

          <div className="similar-topics-section">
            <h3>Similar News Topics</h3>
            <div className="topics-grid">
              <div className="topic-row">
                <div className="topic-item" onClick={() => handleTopicClick("Israel-Gaza")}>
                  <span className="topic-name">Israel-Gaza</span>
                </div>
                <div className="topic-item" onClick={() => handleTopicClick("U.S.-Canada Relations")}>
                  <span className="topic-name">U.S.-Canada Relations</span>
                  <span className="topic-plus">+</span>
                </div>
              </div>
              <div className="topic-row">
                <div className="topic-item" onClick={() => handleTopicClick("Canadian Economy")}>
                  <span className="topic-name">Canadian Economy</span>
                </div>
                <div className="topic-item" onClick={() => handleTopicClick("Toronto Blue Jays")}>
                  <span className="topic-name">Toronto Blue Jays</span>
                  <span className="topic-plus">+</span>
                </div>
              </div>
              <div className="topic-row">
                <div className="topic-item" onClick={() => handleTopicClick("Los Angeles Dodgers")}>
                  <span className="topic-name">Los Angeles Dodgers</span>
                </div>
                <div className="topic-item" onClick={() => handleTopicClick("Canadian Politics")}>
                  <span className="topic-name">Canadian Politics</span>
                  <span className="topic-plus">+</span>
                </div>
              </div>
              <div className="topic-row">
                <div className="topic-item" onClick={() => handleTopicClick("NHL")}>
                  <span className="topic-name">NHL</span>
                </div>
                <div className="topic-item" onClick={() => handleTopicClick("Climate Change")}>
                  <span className="topic-name">Climate Change</span>
                  <span className="topic-plus">+</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="latest-stories-right">
          <div className="latest-stories-articles">
            {articles.slice(0, 4).map((article) => (
              <div 
                key={article.id} 
                className="latest-story-item" 
                onClick={() => handleArticleClick(article)}
              >
                <div className="latest-story-content">
                  <h3>{article.title}</h3>
                  <div className="latest-story-location">{article.source?.name || 'News Source'}</div>
                  <div className="latest-story-bias-bar">
                    <div className="bias-bar">
                      <div className="bias-segment left" style={{width: `${article.leaning.left}%`}}>
                        <span className="bias-text">Left {article.leaning.left}%</span>
                      </div>
                      <div className="bias-segment center" style={{width: `${article.leaning.center}%`}}>
                        <span className="bias-text">Center {article.leaning.center}%</span>
                      </div>
                      <div className="bias-segment right" style={{width: `${article.leaning.right}%`}}>
                        <span className="bias-text">Right {article.leaning.right}%</span>
                      </div>
                    </div>
                    <div className="sources-count">{article.sourceCount || 3} sources</div>
                  </div>
                </div>
                <img 
                  src={article.image}
                  alt={article.title}
                  className="latest-story-image"
                  onError={(e) => {
                    e.target.src = "https://via.placeholder.com/80x60/1a1a1a/ffffff?text=News";
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* THIN WHITE LINE SEPARATOR */}
      <div className="full-width-separator"></div>

      {/* NEW SECTION: CANADIAN POLITICS NEWS - 60% left, 40% right */}
      <div className="canadian-politics-container">
        <div className="canadian-politics-left">
          <div className="section-header">
            <h2>Canadian Politics News</h2>
            <div className="section-subtitle">Latest Canadian Politics News</div>
          </div>

          <div className="canadian-politics-content">
            {/* Main Article */}
            {canadianArticles[0] && (
              <div 
                className="main-canadian-article" 
                onClick={() => handleArticleClick(canadianArticles[0])}
              >
                <img 
                  src={canadianArticles[0].image}
                  alt={canadianArticles[0].title}
                  className="main-canadian-image"
                  onError={(e) => {
                    e.target.src = "https://via.placeholder.com/600x300/1a1a1a/ffffff?text=Canadian+Politics";
                  }}
                />
                <div className="main-canadian-content">
                  <h3 className="article-title">{canadianArticles[0].title}</h3>
                  <div className="canadian-bias-bar">
                    <div className="bias-bar">
                      <div className="bias-segment left" style={{width: `${canadianArticles[0].leaning.left}%`}}>
                        <span className="bias-text">Left {canadianArticles[0].leaning.left}%</span>
                      </div>
                      <div className="bias-segment center" style={{width: `${canadianArticles[0].leaning.center}%`}}>
                        <span className="bias-text">Center {canadianArticles[0].leaning.center}%</span>
                      </div>
                      <div className="bias-segment right" style={{width: `${canadianArticles[0].leaning.right}%`}}>
                        <span className="bias-text">Right {canadianArticles[0].leaning.right}%</span>
                      </div>
                    </div>
                    <div className="sources-count">{canadianArticles[0].sourceCount || 3} sources</div>
                  </div>
                </div>
              </div>
            )}

            {/* Side Articles */}
            <div className="side-canadian-articles">
              {canadianArticles.slice(1, 3).map((article) => (
                <div 
                  key={article.id}
                  className="side-canadian-article" 
                  onClick={() => handleArticleClick(article)}
                >
                  <img 
                    src={article.image}
                    alt={article.title}
                    className="side-canadian-image"
                    onError={(e) => {
                      e.target.src = "https://via.placeholder.com/200x120/1a1a1a/ffffff?text=Politics";
                    }}
                  />
                  <div className="side-canadian-content">
                    <h4 className="article-title">{article.title}</h4>
                    <div className="canadian-bias-bar">
                      <div className="compact-bias-bar">
                        <div className="compact-bias-left" style={{width: `${article.leaning.left}%`}}></div>
                        <div className="compact-bias-center" style={{width: `${article.leaning.center}%`}}></div>
                        <div className="compact-bias-right" style={{width: `${article.leaning.right}%`}}></div>
                      </div>
                      <span className="sources-count">{article.sourceCount || 3} sources</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="canadian-politics-right">
          <div className="lens-plus-section">
            <div className="lens-header">
              <h3>Lens+</h3>
              <p>Our version of blind spots - helping you see beyond your media bubble</p>
            </div>
            
            <div className="newsletter-signup">
              <p>Get the weekly Lens+ report sent to your inbox and stay up to date with your bias blindspot.</p>
              <div className="signup-form">
                <input type="email" placeholder="Email address" className="email-input" />
                <button className="subscribe-btn">Subscribe</button>
              </div>
            </div>
          </div>

          <div className="under-radar-section">
            <div className="under-radar-header">
              <h3>Under the Radar</h3>
              <p>Important but underreported Canadian stories</p>
            </div>
            
            <div className="under-radar-content">
              <p className="under-radar-description">
                While national outlets focused on housing, local papers covered a massive education policy shift in Saskatchewan.
              </p>
              <div className="under-radar-stats">
                <span className="coverage-gap">Coverage Gap: 85%</span>
                <span className="local-sources">12 local sources</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* THIN WHITE LINE SEPARATOR */}
      <div className="full-width-separator"></div>
      <div className="footer-container">
        {/* Navigation Sidebar */}
        <div className="nav-sidebar">
          <div className="nav-section">
            <h4>News</h4>
            <ul>
              <li>Home Page</li>
              <li>Local News</li>
              <li>Blindspot Feed</li>
              <li>International</li>
            </ul>
          </div>

          <div className="nav-section">
            <h4>International</h4>
            <ul>
              <li>North America</li>
              <li>South America</li>
              <li>Europe</li>
              <li>Asia</li>
              <li>Australia</li>
              <li>Africa</li>
            </ul>
          </div>

          <div className="nav-section">
            <h4>Trending International</h4>
            <ul>
              <li>Halloween</li>
              <li>Toronto Blue Jays</li>
              <li>Los Angeles Dodgers</li>
              <li>Government Shutdown</li>
              <li>Donald Trump</li>
            </ul>
          </div>

          <div className="nav-section">
            <h4>Trending in U.S.</h4>
            <ul>
              <li>Israel-Gaza</li>
              <li>Government Shutdown</li>
              <li>Halloween</li>
              <li>NBA</li>
              <li>Basketball</li>
            </ul>
          </div>

          <div className="nav-section">
            <h4>Trending in U.K.</h4>
            <ul>
              <li>Israel-Gaza</li>
              <li>Premier League</li>
              <li>Manchester United</li>
              <li>Arsenal FC</li>
              <li>NHS</li>
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="main-footer">
          <div className="footer-column">
            <h5>Company</h5>
            <ul>
              <li>About</li>
              <li>History</li>
              <li>Mission</li>
              <li>Blog</li>
              <li>Testimonials</li>
              <li>Group Subscriptions</li>
              <li>Subscribe</li>
              <li>Gift</li>
              <li>Free Trial</li>
              <li>Careers</li>
              <li>Affiliates</li>
            </ul>
          </div>

          <div className="footer-column">
            <h5>Help</h5>
            <ul>
              <li>Help Center</li>
              <li>FAQ</li>
              <li>Contact Us</li>
              <li>For Educators/Libraries</li>
              <li>Media Bias Ratings</li>
              <li>Ownership and Factuality Ratings</li>
              <li>Referral Code</li>
              <li>News Sources</li>
              <li>Topics</li>
            </ul>
          </div>

          <div className="footer-column">
            <h5>Tools</h5>
            <ul>
              <li>App</li>
              <li>Browser Extension</li>
              <li>Daily Newsletter</li>
              <li>Blindspot Report Newsletter</li>
              <li>Burst Your Bubble Newsletter</li>
              <li>Timelines</li>
            </ul>
          </div>

          <div className="footer-column">
            <h5>Legal</h5>
            <ul>
              <li>Privacy Policy</li>
              <li>Manage Cookies</li>
              <li>Privacy Preferences</li>
              <li>Terms and Conditions</li>
            </ul>
          </div>

          <div className="footer-column">
            <h5>Canada</h5>
            <ul>
              <li>Canadian Edition</li>
              <li>Local Coverage</li>
              <li>Regional News</li>
            </ul>
          </div>

          {/* Logo Section - Positioned to the right */}
          <div className="logo-section">
            <div className="truthlens-logo">TRUTHLENS</div>
            <div className="logo-tagline">See beyond the bias</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;