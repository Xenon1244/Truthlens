from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from models.user import User, db
from datetime import datetime, timedelta

account_bp = Blueprint('account', __name__)

@account_bp.route('/api/account', methods=['GET'])
@jwt_required()
def get_account():
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'message': 'User not found'}), 404
        
        return jsonify(user.to_dict()), 200
        
    except Exception as e:
        return jsonify({'message': 'Server error', 'error': str(e)}), 500

@account_bp.route('/api/account/info', methods=['PUT'])
@jwt_required()
def update_account_info():
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'message': 'User not found'}), 404
        
        data = request.get_json()
        
        # Update fields
        if 'name' in data:
            user.name = data['name']
        if 'country' in data:
            user.country = data['country']
        if 'region' in data:
            user.region = data['region']
        if 'language' in data:
            user.language = data['language']
        if 'timezone' in data:
            user.timezone = data['timezone']
        
        db.session.commit()
        
        return jsonify(user.to_dict()), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Server error', 'error': str(e)}), 500

@account_bp.route('/api/account/connect-account', methods=['POST'])
@jwt_required()
def connect_social_account():
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'message': 'User not found'}), 404
        
        data = request.get_json()
        provider = data.get('provider')
        
        if provider not in ['google', 'apple', 'facebook']:
            return jsonify({'message': 'Invalid provider'}), 400
        
        # Update connected account status
        user.connected_accounts[provider] = True
        db.session.commit()
        
        return jsonify(user.to_dict()), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Server error', 'error': str(e)}), 500

@account_bp.route('/api/account/subscription', methods=['PUT'])
@jwt_required()
def update_subscription():
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'message': 'User not found'}), 404
        
        data = request.get_json()
        plan = data.get('plan')
        
        if plan not in ['free', 'plus', 'pro', 'premium']:
            return jsonify({'message': 'Invalid plan'}), 400
        
        # Set renewal date (1 month from now for paid plans)
        renewal_date = None
        if plan != 'free':
            renewal_date = datetime.utcnow() + timedelta(days=30)
        
        user.subscription = {
            'plan': plan,
            'status': 'active',
            'renewal_date': renewal_date.isoformat() if renewal_date else None
        }
        
        db.session.commit()
        
        return jsonify(user.to_dict()), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Server error', 'error': str(e)}), 500

@account_bp.route('/api/account/privacy', methods=['PUT'])
@jwt_required()
def update_privacy_settings():
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'message': 'User not found'}), 404
        
        data = request.get_json()
        
        user.privacy_settings = {
            'reading_activity_private': data.get('reading_activity_private', False),
            'allow_data_personalization': data.get('allow_data_personalization', True)
        }
        
        db.session.commit()
        
        return jsonify(user.to_dict()), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Server error', 'error': str(e)}), 500

@account_bp.route('/api/account/stories/save', methods=['POST'])
@jwt_required()
def save_story():
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'message': 'User not found'}), 404
        
        data = request.get_json()
        
        new_story = {
            'title': data.get('title'),
            'url': data.get('url'),
            'saved_at': datetime.utcnow().isoformat()
        }
        
        # Add to saved stories
        if not user.saved_stories:
            user.saved_stories = []
        
        user.saved_stories.append(new_story)
        db.session.commit()
        
        return jsonify(user.to_dict()), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Server error', 'error': str(e)}), 500

@account_bp.route('/api/account/topics', methods=['PUT'])
@jwt_required()
def update_topics():
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'message': 'User not found'}), 404
        
        data = request.get_json()
        topics = data.get('topics', [])
        
        user.topics = topics
        db.session.commit()
        
        return jsonify(user.to_dict()), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Server error', 'error': str(e)}), 500

@account_bp.route('/api/account', methods=['DELETE'])
@jwt_required()
def delete_account():
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'message': 'User not found'}), 404
        
        # Delete user and their data
        db.session.delete(user)
        db.session.commit()
        
        return jsonify({'message': 'Account deleted successfully'}), 200
        
    except Exception as e:
        db.session.rollback()
        return jsonify({'message': 'Server error', 'error': str(e)}), 500

@account_bp.route('/api/account/reading-stats', methods=['GET'])
@jwt_required()
def get_reading_stats():
    try:
        user_id = get_jwt_identity()
        user = User.query.get(user_id)
        
        if not user:
            return jsonify({'message': 'User not found'}), 404
        
        # Calculate real reading stats from reading activities
        one_week_ago = datetime.utcnow() - timedelta(days=7)
        one_month_ago = datetime.utcnow() - timedelta(days=30)
        
        # This would query your ReadingActivity table
        # For now, using the stored stats
        stats = user.reading_stats
        
        return jsonify(stats), 200
        
    except Exception as e:
        return jsonify({'message': 'Server error', 'error': str(e)}), 500