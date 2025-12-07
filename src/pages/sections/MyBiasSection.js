import React from 'react';

const MyBiasSection = ({ user }) => {
  return (
    <div className="section-content">
      <div className="section-header">
        <h1 className="main-title">My News Bias</h1>
        <p className="description">Deep insights into your reading habits and media diet</p>
      </div>

      <div className="bias-dashboard">
        {/* Bias Overview */}
        <div className="bias-overview">
          <div className="overview-card">
            <h3>Bias Distribution</h3>
            <div className="bias-chart">
              <div className="bias-bar detailed">
                <div className="bias-segment left" style={{width: '25%'}}>
                  <span>25% Left</span>
                </div>
                <div className="bias-segment center-left" style={{width: '20%'}}>
                  <span>20% Center-Left</span>
                </div>
                <div className="bias-segment center" style={{width: '30%'}}>
                  <span>30% Center</span>
                </div>
                <div className="bias-segment center-right" style={{width: '15%'}}>
                  <span>15% Center-Right</span>
                </div>
                <div className="bias-segment right" style={{width: '10%'}}>
                  <span>10% Right</span>
                </div>
              </div>
            </div>
          </div>

          <div className="metrics-grid">
            <div className="metric-card">
              <span className="metric-value">78%</span>
              <span className="metric-label">Diversity Score</span>
              <span className="metric-description">How balanced your reading is across political spectrums</span>
            </div>
            <div className="metric-card">
              <span className="metric-value">8.2/10</span>
              <span className="metric-label">Credibility Score</span>
              <span className="metric-description">Average factuality of your sources</span>
            </div>
            <div className="metric-card">
              <span className="metric-value">65%</span>
              <span className="metric-label">Factual Content</span>
              <span className="metric-description">Percentage of highly factual sources</span>
            </div>
          </div>
        </div>

        {/* Reading Insights */}
        <div className="insights-section">
          <h3>Reading Insights</h3>
          <div className="insights-grid">
            <div className="insight-card">
              <h4>Most Read Topics</h4>
              <div className="topics-list">
                <div className="topic-rank">
                  <span className="rank">1</span>
                  <span className="topic-name">Technology</span>
                  <span className="topic-count">42 articles</span>
                </div>
                <div className="topic-rank">
                  <span className="rank">2</span>
                  <span className="topic-name">Politics</span>
                  <span className="topic-count">38 articles</span>
                </div>
                <div className="topic-rank">
                  <span className="rank">3</span>
                  <span className="topic-name">Climate</span>
                  <span className="topic-count">25 articles</span>
                </div>
              </div>
            </div>

            <div className="insight-card">
              <h4>Top Locations</h4>
              <div className="locations-list">
                <div className="location-item">
                  <span className="country">🇺🇸 United States</span>
                  <span className="percentage">45%</span>
                </div>
                <div className="location-item">
                  <span className="country">🇨🇦 Canada</span>
                  <span className="percentage">30%</span>
                </div>
                <div className="location-item">
                  <span className="country">🇪🇺 Europe</span>
                  <span className="percentage">15%</span>
                </div>
              </div>
            </div>

            <div className="insight-card">
              <h4>Bias Trends</h4>
              <div className="trend-chart">
                <div className="trend-line left">Left leaning trend ↗</div>
                <div className="trend-line center">Stable center reading →</div>
                <div className="trend-line right">Decreasing right reading ↘</div>
              </div>
            </div>
          </div>
        </div>

        {/* Lens+ Blindspot Detection */}
        <div className="blindspot-section">
          <h3>Lens+ Blindspot Detection</h3>
          <div className="blindspot-cards">
            <div className="blindspot-card">
              <div className="blindspot-header">
                <span className="blindspot-icon">👁️</span>
                <span className="blindspot-title">Missing Perspectives</span>
              </div>
              <p>You're reading 80% less conservative coverage on immigration topics</p>
              <button className="action-btn primary">Explore Conservative Sources</button>
            </div>
            <div className="blindspot-card">
              <div className="blindspot-header">
                <span className="blindspot-icon">🌍</span>
                <span className="blindspot-title">Regional Gap</span>
              </div>
              <p>Limited coverage from Asian perspectives on technology news</p>
              <button className="action-btn primary">Add Asian Sources</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyBiasSection;