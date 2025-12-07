import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import './AccountPage.css';

// Import section components
import MyBiasSection from './sections/MyBiasSection';
import NotificationsSection from './sections/NotificationsSection';
import DiscoverTopicsSection from './sections/DiscoverTopicsSection';

const AccountPage = () => {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [activeSection, setActiveSection] = useState('dashboard');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleConnectAccount = async (provider) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('/api/account/connect-account', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ provider })
      });
      
      if (response.ok) {
        const updatedUser = await response.json();
        if (updateUser) {
          updateUser(updatedUser);
        }
        alert(`${provider.charAt(0).toUpperCase() + provider.slice(1)} account connected successfully!`);
      }
    } catch (error) {
      console.error('Error connecting account:', error);
      alert('Failed to connect account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSubscription = async (plan) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('/api/account/subscription', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ plan })
      });
      
      if (response.ok) {
        const updatedUser = await response.json();
        if (updateUser) {
          updateUser(updatedUser);
        }
        alert(`Subscription updated to ${plan} plan!`);
      }
    } catch (error) {
      console.error('Error updating subscription:', error);
      alert('Failed to update subscription. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await fetch('/api/account', {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      if (response.ok) {
        alert('Account deleted successfully');
        logout();
      }
    } catch (error) {
      console.error('Error deleting account:', error);
      alert('Failed to delete account. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePrivacy = async (setting, value) => {
    try {
      const token = localStorage.getItem('token');
      const updatedSettings = {
        ...user.privacy_settings,
        [setting]: value
      };
      
      const response = await fetch('/api/account/privacy', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updatedSettings)
      });
      
      if (response.ok) {
        const updatedUser = await response.json();
        if (updateUser) {
          updateUser(updatedUser);
        }
      }
    } catch (error) {
      console.error('Error updating privacy settings:', error);
    }
  };

  const handleUpdateTopic = async (topicName, active) => {
    try {
      const token = localStorage.getItem('token');
      const updatedTopics = user.topics.map(topic => 
        topic.name === topicName ? { ...topic, active } : topic
      );
      
      const response = await fetch('/api/account/topics', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ topics: updatedTopics })
      });
      
      if (response.ok) {
        const updatedUser = await response.json();
        if (updateUser) {
          updateUser(updatedUser);
        }
      }
    } catch (error) {
      console.error('Error updating topics:', error);
    }
  };

  const handleUpdateProfile = async (field, value) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const updates = { [field]: value };
      
      const response = await fetch('/api/account/info', {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updates)
      });
      
      if (response.ok) {
        const updatedUser = await response.json();
        if (updateUser) {
          updateUser(updatedUser);
        }
        alert('Profile updated successfully!');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return <div className="loading">Loading your account...</div>;
  }

  const renderContent = () => {
    switch(activeSection) {
      case 'dashboard':
        return (
          <div className="account-main">
            <h1 className="main-title">Account Dashboard</h1>
            <h2 className="welcome-message">Welcome back, {user.name}!</h2>
            <p className="description">
              Here's your reading overview and account activity.
            </p>

            <div className="dashboard-grid">
              <div className="dashboard-card">
                <h3>Reading Summary</h3>
                <div className="stats-grid">
                  <div className="stat-item">
                    <span className="stat-value">{user.reading_stats?.stories_this_week || 0}</span>
                    <span className="stat-label">Stories this week</span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-value">{user.reading_stats?.stories_this_month || 0}</span>
                    <span className="stat-label">This month</span>
                  </div>
                </div>
                {user.reading_stats?.bias_breakdown && (
                  <div className="bias-breakdown">
                    <h4>Your Reading Bias</h4>
                    <div className="bias-bar">
                      <div className="bias-segment center" style={{width: `${user.reading_stats.bias_breakdown.center || 0}%`}}>
                        <span>{user.reading_stats.bias_breakdown.center || 0}% Center</span>
                      </div>
                      <div className="bias-segment left" style={{width: `${user.reading_stats.bias_breakdown.left || 0}%`}}>
                        <span>{user.reading_stats.bias_breakdown.left || 0}% Left</span>
                      </div>
                      <div className="bias-segment right" style={{width: `${user.reading_stats.bias_breakdown.right || 0}%`}}>
                        <span>{user.reading_stats.bias_breakdown.right || 0}% Right</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="dashboard-card">
                <h3>Your Activity</h3>
                <div className="activity-list">
                  {user.saved_stories && user.saved_stories.length > 0 ? (
                    user.saved_stories.slice(0, 3).map((story, index) => (
                      <div key={index} className="activity-item">
                        <span className="activity-icon">⭐</span>
                        <span className="activity-text">Saved "{story.title}"</span>
                        <span className="activity-time">
                          {new Date(story.saved_at).toLocaleDateString()}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="activity-item">
                      <span className="activity-icon">📖</span>
                      <span className="activity-text">Start reading to see your activity</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="dashboard-card">
                <h3>Your Interests</h3>
                <div className="topics-list">
                  {user.topics && user.topics.filter(topic => topic.active).slice(0, 5).map(topic => (
                    <span key={topic.name} className="topic-tag">{topic.name}</span>
                  ))}
                </div>
                <button 
                  className="action-btn"
                  onClick={() => setActiveSection('stories')}
                >
                  Manage Interests
                </button>
              </div>

              <div className="dashboard-card">
                <h3>Subscription Status</h3>
                <div className="subscription-preview">
                  <div className={`plan-badge ${user.subscription?.plan || 'free'}`}>
                    {(user.subscription?.plan || 'free').charAt(0).toUpperCase() + (user.subscription?.plan || 'free').slice(1)}
                  </div>
                  <p>
                    {(user.subscription?.plan || 'free') === 'free' 
                      ? 'Upgrade to unlock premium features' 
                      : 'Active subscription'
                    }
                  </p>
                  <button 
                    className="action-btn primary"
                    onClick={() => setActiveSection('subscription')}
                  >
                    {(user.subscription?.plan || 'free') === 'free' ? 'View Plans' : 'Manage Subscription'}
                  </button>
                </div>
              </div>

              <div className="dashboard-card">
                <h3>Account Overview</h3>
                <div className="account-overview">
                  <div className="overview-item">
                    <span className="overview-label">Member since</span>
                    <span className="overview-value">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Recently'}
                    </span>
                  </div>
                  <div className="overview-item">
                    <span className="overview-label">Email</span>
                    <span className="overview-value">{user.email}</span>
                  </div>
                  <div className="overview-item">
                    <span className="overview-label">Location</span>
                    <span className="overview-value">{user.country || 'Not set'}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'account-info':
        return (
          <div className="account-main">
            <h1 className="main-title">Account Information</h1>
            
            <div className="account-info-content">
              <div className="info-section">
                <div className="info-row">
                  <span className="info-label">User ID</span>
                  <span className="info-value">{user.uid || user.id}</span>
                </div>
              </div>

              <div className="info-section">
                <h3 className="section-subtitle">Profile Picture</h3>
                <div className="profile-picture-section">
                  <div className="profile-picture">
                    {user.profile_picture ? (
                      <img src={user.profile_picture} alt="Profile" />
                    ) : (
                      <i className="fas fa-user-circle"></i>
                    )}
                  </div>
                  <button className="action-btn">Change Photo</button>
                </div>
              </div>

              <div className="info-section">
                <div className="info-row">
                  <span className="info-label">Name</span>
                  <div className="info-value-edit">
                    <span>{user.name}</span>
                    <button 
                      className="action-btn"
                      onClick={() => {
                        const newName = prompt('Enter your name:', user.name);
                        if (newName && newName !== user.name) {
                          handleUpdateProfile('name', newName);
                        }
                      }}
                    >
                      Edit
                    </button>
                  </div>
                </div>
                <div className="info-row">
                  <span className="info-label">Email</span>
                  <div className="info-value-edit">
                    <span>{user.email}</span>
                    <span className="email-verified">Verified</span>
                  </div>
                </div>
                <div className="info-row">
                  <span className="info-label">Country</span>
                  <div className="info-value-edit">
                    <span>{user.country || 'Not set'}</span>
                    <button 
                      className="action-btn"
                      onClick={() => {
                        const newCountry = prompt('Enter your country:', user.country || '');
                        if (newCountry && newCountry !== user.country) {
                          handleUpdateProfile('country', newCountry);
                        }
                      }}
                    >
                      {user.country ? 'Change' : 'Set'}
                    </button>
                  </div>
                </div>
                <div className="info-row">
                  <span className="info-label">Region</span>
                  <div className="info-value-edit">
                    <span>{user.region || 'Not set'}</span>
                    <button 
                      className="action-btn"
                      onClick={() => {
                        const newRegion = prompt('Enter your region:', user.region || '');
                        if (newRegion && newRegion !== user.region) {
                          handleUpdateProfile('region', newRegion);
                        }
                      }}
                    >
                      {user.region ? 'Change' : 'Set'}
                    </button>
                  </div>
                </div>
              </div>

              <div className="info-section">
                <h3 className="section-subtitle">Preferences</h3>
                <div className="preferences-grid">
                  <button className="preference-btn">
                    <span className="btn-icon">🌐</span>
                    <span className="btn-text">Language: {user.language || 'English'}</span>
                    <span className="btn-arrow">→</span>
                  </button>
                  <button className="preference-btn">
                    <span className="btn-icon">⏰</span>
                    <span className="btn-text">Timezone: {user.timezone || 'UTC-5'}</span>
                    <span className="btn-arrow">→</span>
                  </button>
                  <button className="preference-btn">
                    <span className="btn-icon">🔒</span>
                    <span className="btn-text">Change Password</span>
                    <span className="btn-arrow">→</span>
                  </button>
                  <button 
                    className="preference-btn danger"
                    onClick={() => setShowDeleteConfirm(true)}
                  >
                    <span className="btn-icon">🗑️</span>
                    <span className="btn-text">Delete Account</span>
                    <span className="btn-arrow">→</span>
                  </button>
                </div>
              </div>

              <div className="info-section">
                <h3 className="section-subtitle">Sign-in methods</h3>
                <div className="signin-methods">
                  <div className="method-item">
                    <div className="method-info">
                      <div className="method-icon">✉️</div>
                      <div className="method-details">
                        <span className="method-name">Email & Password</span>
                        <span className="method-email">{user.email}</span>
                      </div>
                    </div>
                    <div className="method-actions">
                      <span className="method-status connected">Primary</span>
                    </div>
                  </div>
                  
                  <div className="method-item">
                    <div className="method-info">
                      <div className="method-icon">G</div>
                      <div className="method-details">
                        <span className="method-name">Google</span>
                        <span className="method-email">
                          {user.connected_accounts?.google ? 'Connected' : 'Not connected'}
                        </span>
                      </div>
                    </div>
                    <div className="method-actions">
                      {user.connected_accounts?.google ? (
                        <span className="method-status connected">Connected</span>
                      ) : (
                        <button 
                          className="action-btn primary"
                          onClick={() => handleConnectAccount('google')}
                          disabled={loading}
                        >
                          {loading ? 'Connecting...' : '+ Connect'}
                        </button>
                      )}
                    </div>
                  </div>
                  
                  <div className="method-item">
                    <div className="method-info">
                      <div className="method-icon">A</div>
                      <div className="method-details">
                        <span className="method-name">Apple</span>
                        <span className="method-email">
                          {user.connected_accounts?.apple ? 'Connected' : 'Not connected'}
                        </span>
                      </div>
                    </div>
                    <div className="method-actions">
                      {user.connected_accounts?.apple ? (
                        <span className="method-status connected">Connected</span>
                      ) : (
                        <button 
                          className="action-btn primary"
                          onClick={() => handleConnectAccount('apple')}
                          disabled={loading}
                        >
                          {loading ? 'Connecting...' : '+ Connect'}
                        </button>
                      )}
                    </div>
                  </div>
                  
                  <div className="method-item">
                    <div className="method-info">
                      <div className="method-icon">F</div>
                      <div className="method-details">
                        <span className="method-name">Facebook</span>
                        <span className="method-email">
                          {user.connected_accounts?.facebook ? 'Connected' : 'Not connected'}
                        </span>
                      </div>
                    </div>
                    <div className="method-actions">
                      {user.connected_accounts?.facebook ? (
                        <span className="method-status connected">Connected</span>
                      ) : (
                        <button 
                          className="action-btn primary"
                          onClick={() => handleConnectAccount('facebook')}
                          disabled={loading}
                        >
                          {loading ? 'Connecting...' : '+ Connect'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'subscription':
        return (
          <div className="account-main">
            <h1 className="main-title">Subscription</h1>
            
            <div className="subscription-content">
              <div className="plan-cards">
                <div className={`plan-card ${(user.subscription?.plan || 'free') === 'free' ? 'current' : ''}`}>
                  <h3>Free</h3>
                  <div className="plan-price">$0/month</div>
                  <ul className="plan-features">
                    <li>Basic bias comparison</li>
                    <li>Limited article views</li>
                    <li>Standard news feed</li>
                  </ul>
                  {(user.subscription?.plan || 'free') === 'free' && (
                    <div className="current-plan-badge">Current Plan</div>
                  )}
                  {(user.subscription?.plan || 'free') !== 'free' && (
                    <button 
                      className="action-btn"
                      onClick={() => handleUpdateSubscription('free')}
                      disabled={loading}
                    >
                      {loading ? 'Updating...' : 'Downgrade'}
                    </button>
                  )}
                </div>

                <div className={`plan-card ${(user.subscription?.plan || 'free') === 'plus' ? 'current featured' : 'featured'}`}>
                  <h3>Plus</h3>
                  <div className="plan-price">$4.99/month</div>
                  <ul className="plan-features">
                    <li>Advanced bias analysis</li>
                    <li>Unlimited article views</li>
                    <li>Personalized feed</li>
                    <li>Ad-free experience</li>
                  </ul>
                  {(user.subscription?.plan || 'free') === 'plus' ? (
                    <div className="current-plan-badge">Current Plan</div>
                  ) : (
                    <button 
                      className="action-btn primary"
                      onClick={() => handleUpdateSubscription('plus')}
                      disabled={loading}
                    >
                      {loading ? 'Updating...' : (user.subscription?.plan === 'free' ? 'Upgrade' : 'Switch to Plus')}
                    </button>
                  )}
                </div>

                <div className={`plan-card ${(user.subscription?.plan || 'free') === 'pro' ? 'current' : ''}`}>
                  <h3>Pro</h3>
                  <div className="plan-price">$9.99/month</div>
                  <ul className="plan-features">
                    <li>All Plus features</li>
                    <li>Detailed bias reports</li>
                    <li>Source credibility scores</li>
                    <li>Early access to features</li>
                  </ul>
                  {(user.subscription?.plan || 'free') === 'pro' ? (
                    <div className="current-plan-badge">Current Plan</div>
                  ) : (
                    <button 
                      className="action-btn primary"
                      onClick={() => handleUpdateSubscription('pro')}
                      disabled={loading}
                    >
                      {loading ? 'Updating...' : 'Upgrade'}
                    </button>
                  )}
                </div>

                <div className={`plan-card ${(user.subscription?.plan || 'free') === 'premium' ? 'current' : ''}`}>
                  <h3>Premium</h3>
                  <div className="plan-price">$14.99/month</div>
                  <ul className="plan-features">
                    <li>All Pro features</li>
                    <li>AI-powered insights</li>
                    <li>Priority support</li>
                    <li>Custom news alerts</li>
                  </ul>
                  {(user.subscription?.plan || 'free') === 'premium' ? (
                    <div className="current-plan-badge">Current Plan</div>
                  ) : (
                    <button 
                      className="action-btn primary"
                      onClick={() => handleUpdateSubscription('premium')}
                      disabled={loading}
                    >
                      {loading ? 'Updating...' : 'Upgrade'}
                    </button>
                  )}
                </div>
              </div>

              <div className="billing-section">
                <h3>Billing Information</h3>
                <div className="billing-details">
                  <div className="info-row">
                    <span className="info-label">Current Plan</span>
                    <span className="info-value">
                      {(user.subscription?.plan || 'free').charAt(0).toUpperCase() + (user.subscription?.plan || 'free').slice(1)}
                    </span>
                  </div>
                  <div className="info-row">
                    <span className="info-label">Status</span>
                    <span className="info-value">
                      {user.subscription?.status || 'Active'}
                    </span>
                  </div>
                </div>
                <button className="action-btn">Manage Payment Methods</button>
                <button className="action-btn">View Billing History</button>
              </div>
            </div>
          </div>
        );
      
      case 'stories':
        return (
          <div className="account-main">
            <h1 className="main-title">Stories & Reading</h1>
            
            <div className="stories-content">
              <div className="stories-section">
                <h3>Saved Stories</h3>
                <div className="stories-list">
                  {user.saved_stories && user.saved_stories.length > 0 ? (
                    user.saved_stories.map((story, index) => (
                      <div key={index} className="story-item">
                        <span className="story-title">{story.title}</span>
                        <span className="story-date">
                          {new Date(story.saved_at).toLocaleDateString()}
                        </span>
                      </div>
                    ))
                  ) : (
                    <div className="no-stories">
                      <span className="no-stories-icon">📚</span>
                      <span className="no-stories-text">No saved stories yet</span>
                    </div>
                  )}
                </div>
                <button className="action-btn">View All Saved</button>
              </div>

              <div className="stories-section">
                <h3>Reading History</h3>
                <div className="history-stats">
                  <div className="stat-card">
                    <span className="stat-number">{user.reading_stats?.stories_this_week || 0}</span>
                    <span className="stat-label">This Week</span>
                  </div>
                  <div className="stat-card">
                    <span className="stat-number">{user.reading_stats?.stories_this_month || 0}</span>
                    <span className="stat-label">This Month</span>
                  </div>
                  <div className="stat-card">
                    <span className="stat-number">{user.reading_stats?.total_stories || 0}</span>
                    <span className="stat-label">Total</span>
                  </div>
                </div>
                <button className="action-btn">View Full History</button>
              </div>

              <div className="stories-section">
                <h3>Your Topics</h3>
                <div className="topics-grid">
                  {[
                    { name: 'Technology', active: user.topics?.some(t => t.name === 'Technology' && t.active) || false },
                    { name: 'Politics', active: user.topics?.some(t => t.name === 'Politics' && t.active) || false },
                    { name: 'Science', active: user.topics?.some(t => t.name === 'Science' && t.active) || false },
                    { name: 'Sports', active: user.topics?.some(t => t.name === 'Sports' && t.active) || false },
                    { name: 'Entertainment', active: user.topics?.some(t => t.name === 'Entertainment' && t.active) || false },
                    { name: 'Business', active: user.topics?.some(t => t.name === 'Business' && t.active) || false },
                    { name: 'Health', active: user.topics?.some(t => t.name === 'Health' && t.active) || false },
                    { name: 'Environment', active: user.topics?.some(t => t.name === 'Environment' && t.active) || false }
                  ].map(topic => (
                    <div key={topic.name} className={`topic-item ${topic.active ? 'active' : ''}`}>
                      <span className="topic-name">{topic.name}</span>
                      {topic.active ? (
                        <button 
                          className="topic-remove"
                          onClick={() => handleUpdateTopic(topic.name, false)}
                        >
                          ×
                        </button>
                      ) : (
                        <button 
                          className="topic-add"
                          onClick={() => handleUpdateTopic(topic.name, true)}
                        >
                          +
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'privacy':
        return (
          <div className="account-main">
            <h1 className="main-title">Privacy & Security</h1>
            
            <div className="privacy-content">
              <div className="privacy-section">
                <h3>Privacy Settings</h3>
                <div className="privacy-options">
                  <div className="privacy-option">
                    <span className="option-label">Make reading activity private</span>
                    <label className="toggle-switch">
                      <input 
                        type="checkbox" 
                        checked={user.privacy_settings?.reading_activity_private || false}
                        onChange={(e) => handleUpdatePrivacy('reading_activity_private', e.target.checked)}
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                  <div className="privacy-option">
                    <span className="option-label">Allow data for personalization</span>
                    <label className="toggle-switch">
                      <input 
                        type="checkbox" 
                        checked={user.privacy_settings?.allow_data_personalization || true}
                        onChange={(e) => handleUpdatePrivacy('allow_data_personalization', e.target.checked)}
                      />
                      <span className="slider"></span>
                    </label>
                  </div>
                </div>
              </div>

              <div className="privacy-section">
                <h3>Data Management</h3>
                <div className="data-actions">
                  <button className="action-btn">
                    <span className="btn-icon">📥</span>
                    Download My Data
                  </button>
                  <button className="action-btn">
                    <span className="btn-icon">🗑️</span>
                    Delete All Data
                  </button>
                  <button 
                    className="action-btn danger"
                    onClick={() => setShowDeleteConfirm(true)}
                  >
                    <span className="btn-icon">⚠️</span>
                    Delete Account
                  </button>
                </div>
              </div>

              <div className="privacy-section">
                <h3>Security</h3>
                <div className="security-logs">
                  <div className="log-item">
                    <span className="log-device">Current Session</span>
                    <span className="log-time">Now</span>
                    <span className="log-status current">Active</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'link-institutions':
        return (
          <div className="account-main">
            <h1 className="main-title">Link Institutions</h1>
            
            <div className="institutions-content">
              <div className="institution-card">
                <h3>University/Organization Access</h3>
                <p>Link your institution to access premium features for free</p>
                
                <div className="institution-form">
                  <div className="form-group">
                    <label>Institution Name</label>
                    <input type="text" placeholder="Enter your university or organization" />
                  </div>
                  <div className="form-group">
                    <label>Verification Method</label>
                    <select>
                      <option>Select verification method</option>
                      <option>Student Email</option>
                      <option>Faculty ID</option>
                      <option>Organization Email</option>
                    </select>
                  </div>
                  <button className="action-btn primary">Verify Institution</button>
                </div>
              </div>
            </div>
          </div>
        );
      
      default:
        return (
          <div className="account-main">
            <h1 className="main-title">Account Dashboard</h1>
            <h2 className="welcome-message">Welcome back, {user.name}!</h2>
            <p className="description">
              Here you can manage your account settings, preferences, and subscription.
            </p>
          </div>
        );
    }
  };

  return (
    <div className="groundnews-account">
      {/* Delete Account Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>Delete Your Account</h3>
            <p>Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently lost.</p>
            <div className="modal-actions">
              <button 
                className="action-btn danger" 
                onClick={handleDeleteAccount}
                disabled={loading}
              >
                {loading ? 'Deleting...' : 'Yes, Delete My Account'}
              </button>
              <button 
                className="action-btn" 
                onClick={() => setShowDeleteConfirm(false)}
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="account-layout">
        {/* Left Sidebar */}
        <div className="account-sidebar">
          <div className="sidebar-section">
            <h3 className="sidebar-title">My Profile</h3>
            <div 
              className={`sidebar-item clickable ${activeSection === 'dashboard' ? 'active' : ''}`}
              onClick={() => setActiveSection('dashboard')}
            >
              Account Dashboard
            </div>
            <div 
              className={`sidebar-item clickable ${activeSection === 'account-info' ? 'active' : ''}`}
              onClick={() => setActiveSection('account-info')}
            >
              Account Information
            </div>
            <div 
              className={`sidebar-item clickable ${activeSection === 'subscription' ? 'active' : ''}`}
              onClick={() => setActiveSection('subscription')}
            >
              Subscription
            </div>
            <div 
              className={`sidebar-item clickable ${activeSection === 'stories' ? 'active' : ''}`}
              onClick={() => setActiveSection('stories')}
            >
              Stories
            </div>
            <div 
              className={`sidebar-item clickable ${activeSection === 'privacy' ? 'active' : ''}`}
              onClick={() => setActiveSection('privacy')}
            >
              Privacy
            </div>
            <div 
              className={`sidebar-item clickable ${activeSection === 'link-institutions' ? 'active' : ''}`}
              onClick={() => setActiveSection('link-institutions')}
            >
              Link Institutions
            </div>
          </div>
        </div>

        {/* Right Content */}
        <div className="account-content">
          {renderContent()}
        </div>
      </div>
    </div>
  );
};

export default AccountPage;