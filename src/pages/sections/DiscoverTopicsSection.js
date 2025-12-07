import React, { useState } from 'react';

const DiscoverTopicsSection = ({ user }) => {
  const [activeCategory, setActiveCategory] = useState('all');
  
  const categories = ['all', 'politics', 'technology', 'science', 'business', 'health', 'entertainment', 'sports'];

  const topics = [
    {
      id: 1,
      name: 'Artificial Intelligence',
      category: 'technology',
      followers: '2.4M',
      bias: { left: 30, center: 50, right: 20 },
      lensPlus: true,
      description: 'Latest developments in AI and machine learning'
    },
    {
      id: 2,
      name: 'Climate Policy',
      category: 'politics',
      followers: '1.8M',
      bias: { left: 60, center: 25, right: 15 },
      lensPlus: false,
      description: 'Environmental policies and climate change initiatives'
    },
    {
      id: 3,
      name: 'Space Exploration',
      category: 'science',
      followers: '890K',
      bias: { left: 20, center: 65, right: 15 },
      lensPlus: true,
      description: 'Space missions, astronomy, and cosmic discoveries'
    },
    {
      id: 4,
      name: 'Cryptocurrency',
      category: 'business',
      followers: '1.2M',
      bias: { left: 25, center: 40, right: 35 },
      lensPlus: false,
      description: 'Digital currencies and blockchain technology'
    },
    {
      id: 5,
      name: 'Mental Health',
      category: 'health',
      followers: '1.1M',
      bias: { left: 45, center: 40, right: 15 },
      lensPlus: true,
      description: 'Mental wellness and psychological research'
    }
  ];

  const filteredTopics = activeCategory === 'all' 
    ? topics 
    : topics.filter(topic => topic.category === activeCategory);

  return (
    <div className="section-content">
      <div className="section-header">
        <h1 className="main-title">Discover Topics</h1>
        <p className="description">Explore new subjects and deepen your understanding with diverse perspectives</p>
      </div>

      <div className="discover-dashboard">
        {/* Category Filter */}
        <div className="category-filter">
          {categories.map(category => (
            <button
              key={category}
              className={`category-btn ${activeCategory === category ? 'active' : ''}`}
              onClick={() => setActiveCategory(category)}
            >
              {category.charAt(0).toUpperCase() + category.slice(1)}
            </button>
          ))}
        </div>

        {/* Topics Grid */}
        <div className="topics-grid-discover">
          {filteredTopics.map(topic => (
            <div key={topic.id} className="topic-card">
              <div className="topic-header">
                <h3 className="topic-name">{topic.name}</h3>
                {topic.lensPlus && <span className="lens-plus-badge">Lens+</span>}
              </div>
              
              <p className="topic-description">{topic.description}</p>
              
              <div className="topic-stats">
                <span className="followers">{topic.followers} followers</span>
                <div className="bias-breakdown-mini">
                  <div className="bias-bar mini">
                    <div className="bias-segment left" style={{width: `${topic.bias.left}%`}}></div>
                    <div className="bias-segment center" style={{width: `${topic.bias.center}%`}}></div>
                    <div className="bias-segment right" style={{width: `${topic.bias.right}%`}}></div>
                  </div>
                  <div className="bias-labels">
                    <span>L {topic.bias.left}%</span>
                    <span>C {topic.bias.center}%</span>
                    <span>R {topic.bias.right}%</span>
                  </div>
                </div>
              </div>

              <div className="topic-actions">
                <button className="action-btn primary">Follow Topic</button>
                {topic.lensPlus && (
                  <button className="action-btn">Explore Perspectives</button>
                )}
              </div>

              {/* Lens+ Insights */}
              {topic.lensPlus && (
                <div className="lens-plus-insights">
                  <div className="insight-item">
                    <span className="insight-icon">👁️</span>
                    <span className="insight-text">Conservative perspectives under-represented in your reading</span>
                  </div>
                  <div className="insight-item">
                    <span className="insight-icon">🌍</span>
                    <span className="insight-text">45% of coverage from US sources only</span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* AI Recommendations */}
        <div className="ai-recommendations">
          <h3>AI-Powered Recommendations</h3>
          <div className="recommendations-grid">
            <div className="recommendation-card">
              <div className="recommendation-header">
                <span className="recommendation-icon">🤖</span>
                <span className="recommendation-title">Based on your interests</span>
              </div>
              <p>We think you'll enjoy these topics based on your reading of Technology and Science</p>
              <div className="recommended-topics">
                <span className="recommended-topic">Quantum Computing</span>
                <span className="recommended-topic">Renewable Energy</span>
                <span className="recommended-topic">Bio-technology</span>
              </div>
            </div>

            <div className="recommendation-card">
              <div className="recommendation-header">
                <span className="recommendation-icon">⚖️</span>
                <span className="recommendation-title">Balance your perspective</span>
              </div>
              <p>Explore these to get more diverse viewpoints</p>
              <div className="recommended-topics">
                <span className="recommended-topic">Conservative Policy</span>
                <span className="recommended-topic">Libertarian Views</span>
                <span className="recommended-topic">International Media</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DiscoverTopicsSection;