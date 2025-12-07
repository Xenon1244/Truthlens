import React, { useState } from 'react';

const NotificationsSection = ({ user }) => {
  const [notificationSettings, setNotificationSettings] = useState({
    breakingNews: true,
    personalized: true,
    factCheckAlerts: true,
    biasAlerts: false,
    regionalStories: true,
    frequency: 'realtime'
  });

  const handleSettingChange = (setting, value) => {
    setNotificationSettings(prev => ({
      ...prev,
      [setting]: value
    }));
  };

  return (
    <div className="section-content">
      <div className="section-header">
        <h1 className="main-title">Notifications</h1>
        <p className="description">Stay informed with personalized alerts and updates</p>
      </div>

      <div className="notifications-dashboard">
        {/* Notification Feed */}
        <div className="notifications-feed">
          <h3>Recent Notifications</h3>
          <div className="notifications-list">
            <div className="notification-item urgent">
              <div className="notification-icon">🚨</div>
              <div className="notification-content">
                <span className="notification-title">Breaking: Major Climate Agreement Reached</span>
                <span className="notification-time">2 minutes ago</span>
                <span className="notification-source">From 15+ sources</span>
              </div>
            </div>
            <div className="notification-item personalized">
              <div className="notification-icon">🎯</div>
              <div className="notification-content">
                <span className="notification-title">New AI regulation updates in your followed topics</span>
                <span className="notification-time">1 hour ago</span>
                <span className="notification-source">Personalized for you</span>
              </div>
            </div>
            <div className="notification-item fact-check">
              <div className="notification-icon">✅</div>
              <div className="notification-content">
                <span className="notification-title">Fact Check: Viral claim about election results</span>
                <span className="notification-time">3 hours ago</span>
                <span className="notification-source">Verified by 8 fact-checkers</span>
              </div>
            </div>
            <div className="notification-item bias-alert">
              <div className="notification-icon">⚖️</div>
              <div className="notification-content">
                <span className="notification-title">Bias Alert: Coverage split on Ukraine funding</span>
                <span className="notification-time">5 hours ago</span>
                <span className="notification-source">65% left, 25% right leaning</span>
              </div>
            </div>
            <div className="notification-item regional">
              <div className="notification-icon">📍</div>
              <div className="notification-content">
                <span className="notification-title">Local: Toronto tech sector growth report</span>
                <span className="notification-time">1 day ago</span>
                <span className="notification-source">Regional news</span>
              </div>
            </div>
          </div>
        </div>

        {/* Notification Settings */}
        <div className="notification-settings">
          <h3>Notification Preferences</h3>
          <div className="settings-grid">
            <div className="setting-item">
              <div className="setting-info">
                <span className="setting-label">Breaking News</span>
                <span className="setting-description">Urgent and important news alerts</span>
              </div>
              <label className="toggle-switch">
                <input 
                  type="checkbox" 
                  checked={notificationSettings.breakingNews}
                  onChange={(e) => handleSettingChange('breakingNews', e.target.checked)}
                />
                <span className="slider"></span>
              </label>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <span className="setting-label">Personalized Updates</span>
                <span className="setting-description">News based on your interests and reading history</span>
              </div>
              <label className="toggle-switch">
                <input 
                  type="checkbox" 
                  checked={notificationSettings.personalized}
                  onChange={(e) => handleSettingChange('personalized', e.target.checked)}
                />
                <span className="slider"></span>
              </label>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <span className="setting-label">Fact-Check Alerts</span>
                <span className="setting-description">When viral claims are fact-checked</span>
              </div>
              <label className="toggle-switch">
                <input 
                  type="checkbox" 
                  checked={notificationSettings.factCheckAlerts}
                  onChange={(e) => handleSettingChange('factCheckAlerts', e.target.checked)}
                />
                <span className="slider"></span>
              </label>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <span className="setting-label">Bias Alerts</span>
                <span className="setting-description">When coverage shows significant political bias splits</span>
              </div>
              <label className="toggle-switch">
                <input 
                  type="checkbox" 
                  checked={notificationSettings.biasAlerts}
                  onChange={(e) => handleSettingChange('biasAlerts', e.target.checked)}
                />
                <span className="slider"></span>
              </label>
            </div>

            <div className="setting-item">
              <div className="setting-info">
                <span className="setting-label">Regional Stories</span>
                <span className="setting-description">News from your selected regions</span>
              </div>
              <label className="toggle-switch">
                <input 
                  type="checkbox" 
                  checked={notificationSettings.regionalStories}
                  onChange={(e) => handleSettingChange('regionalStories', e.target.checked)}
                />
                <span className="slider"></span>
              </label>
            </div>
          </div>

          {/* Frequency Settings */}
          <div className="frequency-settings">
            <h4>Notification Frequency</h4>
            <div className="frequency-options">
              <label className="frequency-option">
                <input 
                  type="radio" 
                  name="frequency" 
                  value="realtime" 
                  checked={notificationSettings.frequency === 'realtime'}
                  onChange={(e) => handleSettingChange('frequency', e.target.value)}
                />
                <span className="radio-label">Real-time</span>
              </label>
              <label className="frequency-option">
                <input 
                  type="radio" 
                  name="frequency" 
                  value="digest" 
                  checked={notificationSettings.frequency === 'digest'}
                  onChange={(e) => handleSettingChange('frequency', e.target.value)}
                />
                <span className="radio-label">Daily Digest</span>
              </label>
              <label className="frequency-option">
                <input 
                  type="radio" 
                  name="frequency" 
                  value="weekly" 
                  checked={notificationSettings.frequency === 'weekly'}
                  onChange={(e) => handleSettingChange('frequency', e.target.value)}
                />
                <span className="radio-label">Weekly Summary</span>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationsSection;