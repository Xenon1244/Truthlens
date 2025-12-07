import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './ForYouPage.css';

const ForYouPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const handleDiscoverClick = () => {
    navigate('/discover');
  };

  if (!user) {
    return (
      <div className="for-you-page">
        <div className="for-you-content">
          <div className="page-header">
            <h1>For You</h1>
            <p className="page-description">Personalized news feed based on your reading habits and perspectives</p>
          </div>
          
          <div className="signin-section">
            <div className="signin-card">
              <h2>Sign In to Access Your Personalized Feed</h2>
              <p>Get stories tailored to your interests and perspectives based on your bias profile.</p>
              
              <button 
                className="signin-button"
                onClick={() => navigate('/login')}
              >
                Sign In / Sign Up
              </button>
              
              <p className="signin-note">
                Your bias profile helps us show you balanced perspectives from multiple sources
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="for-you-page">
      <div className="for-you-content">
        {/* Removed the page header for logged-in users */}
        
        {/* Empty state with CTA button */}
        <div className="empty-feed-container">
          <div className="empty-feed-card">
            <div className="empty-state-icon">
              📰
            </div>
            
            <h2>Your feed is empty</h2>
            
            <p className="empty-state-description">
              Follow topics and sources to get personalized news recommendations
            </p>
            
            <button 
              className="choose-story-btn"
              onClick={handleDiscoverClick}
            >
              Choose Your Story
            </button>
            
            <p className="empty-state-note">
              Discover trending topics and follow your interests
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ForYouPage;