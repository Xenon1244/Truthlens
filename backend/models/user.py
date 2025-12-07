from datetime import datetime, timedelta
import random
import string
from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(120), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)
    uid = db.Column(db.String(20), unique=True)
    profile_picture = db.Column(db.String(500), nullable=True)
    country = db.Column(db.String(50), default='Canada')
    region = db.Column(db.String(50), default='North America')
    language = db.Column(db.String(50), default='English')
    timezone = db.Column(db.String(50), default='UTC-5')
    
    # JSON fields for complex data
    connected_accounts = db.Column(db.JSON, default={
        'google': False,
        'apple': False,
        'facebook': False
    })
    
    subscription = db.Column(db.JSON, default={
        'plan': 'free',
        'status': 'active',
        'renewal_date': None
    })
    
    reading_stats = db.Column(db.JSON, default={
        'stories_this_week': 0,
        'stories_this_month': 0,
        'total_stories': 0,
        'bias_breakdown': {
            'center': 0,
            'left': 0,
            'right': 0
        }
    })
    
    saved_stories = db.Column(db.JSON, default=[])
    topics = db.Column(db.JSON, default=[])
    privacy_settings = db.Column(db.JSON, default={
        'reading_activity_private': False,
        'allow_data_personalization': True
    })
    
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def __init__(self, **kwargs):
        super(User, self).__init__(**kwargs)
        if not self.uid:
            self.uid = self.generate_uid()
    
    def generate_uid(self):
        return 'TL' + ''.join(random.choices(string.ascii_uppercase + string.digits, k=9))
    
    def to_dict(self):
        return {
            'id': self.id,
            'uid': self.uid,
            'name': self.name,
            'email': self.email,
            'profile_picture': self.profile_picture,
            'country': self.country,
            'region': self.region,
            'language': self.language,
            'timezone': self.timezone,
            'connected_accounts': self.connected_accounts,
            'subscription': self.subscription,
            'reading_stats': self.reading_stats,
            'saved_stories': self.saved_stories,
            'topics': self.topics,
            'privacy_settings': self.privacy_settings,
            'created_at': self.created_at.isoformat()
        }

class ReadingActivity(db.Model):
    __tablename__ = 'reading_activities'
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    story_title = db.Column(db.String(500), nullable=False)
    story_url = db.Column(db.String(1000), nullable=False)
    source = db.Column(db.String(100), nullable=False)
    bias_rating = db.Column(db.String(20), nullable=False)  # 'left', 'center', 'right'
    read_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    user = db.relationship('User', backref=db.backref('reading_activities', lazy=True))