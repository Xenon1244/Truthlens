import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './LocalPage.css';

const LocalPage = () => {
  const { user } = useAuth();
  const [city, setCity] = useState('');
  const [locationSet, setLocationSet] = useState(false);
  const [useCurrentLocation, setUseCurrentLocation] = useState(false);

  const handleSetLocation = (e) => {
    e.preventDefault();
    if (city.trim()) {
      setLocationSet(true);
    }
  };

  const handleUseCurrentLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUseCurrentLocation(true);
          // In a real app, you would reverse geocode here to get city name
          setCity('Your Current Location');
          setLocationSet(true);
        },
        (error) => {
          console.error('Error getting location:', error);
          alert('Unable to get your current location. Please enter your city manually.');
        }
      );
    } else {
      alert('Geolocation is not supported by your browser. Please enter your city manually.');
    }
  };

  // If location is not set, show the setup page
  if (!locationSet) {
    return (
      <div className="local-page">
        <div className="local-setup-container">
          <div className="local-setup-card">
            <h1>Choose a location to create a custom local feed</h1>
            <p className="setup-description">
              Read top news stories for your location, get a summary of local news publishers, and the weekly weather forecast.
            </p>
            
            <form onSubmit={handleSetLocation} className="location-form">
              <div className="input-group">
                <label htmlFor="city">Enter your city's name</label>
                <input
                  type="text"
                  id="city"
                  placeholder="e.g., New York, Toronto, London"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
              </div>
              
              <button type="submit" className="set-location-btn">
                Set Your Location
              </button>
            </form>
            
            <div className="or-divider">
              <span>Or</span>
            </div>
            
            <button 
              className="current-location-btn"
              onClick={handleUseCurrentLocation}
            >
              <span className="location-icon">📍</span>
              Enable location permissions
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Once location is set, show the local news feed
  return (
    <div className="local-page">
      <div className="local-news-container">
        <div className="local-header">
          <h1>Local News</h1>
          <p className="header-description">Stories relevant to your region and community</p>
          <div className="current-location-display">
            <span className="location-icon-small">📍</span>
            Showing news for {useCurrentLocation ? 'Your Current Location' : city}
          </div>
        </div>
        
        <div className="local-news-feed">
          <div className="news-card">
            <div className="news-header">
              <span className="news-bias bias-neutral">NEUTRAL</span>
            </div>
            <h3 className="news-title">Federal Reserve Announces Interest Rate Decision</h3>
            <p className="news-summary">
              Central bank maintains current rates amid economic stability and controlled inflation...
            </p>
            <div className="news-footer">
              <span className="news-source">AP News</span>
              <span className="news-date">• 06/12/2025</span>
            </div>
            <div className="news-actions">
              <button className="read-article-btn">Read Full Article</button>
              <button className="save-btn">Save</button>
              <button className="compare-btn">Compare Sources</button>
            </div>
          </div>
          
          <div className="news-card">
            <div className="news-header">
              <span className="news-bias bias-centrist">CENTRIST</span>
            </div>
            <h3 className="news-title">State Legislation on Tech Regulation Advances</h3>
            <p className="news-summary">
              New bills targeting big tech companies move forward in several state legislatures...
            </p>
            <div className="news-footer">
              <span className="news-source">Reuters</span>
              <span className="news-date">• 06/12/2025</span>
            </div>
            <div className="news-actions">
              <button className="read-article-btn">Read Full Article</button>
              <button className="save-btn">Save</button>
              <button className="compare-btn">Compare Sources</button>
            </div>
          </div>
          
          {/* More news cards would go here */}
        </div>
        
        <div className="local-features">
          <div className="feature-card">
            <h4>Local Publishers Summary</h4>
            <p>Get insights into local news sources and their coverage patterns</p>
          </div>
          <div className="feature-card">
            <h4>Weekly Weather Forecast</h4>
            <p>Stay updated with local weather conditions</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LocalPage;