import React, { useState } from 'react';
import { formatDate, getStatusColor, getIssueTypeColor } from '../../utils/helpers';
import './PostCard.css';

const PostCard = ({ post, onStatusChange, currentUserId, onDelete }) => {
  const [imageLoading, setImageLoading] = useState(true);
  const [showMenu, setShowMenu] = useState(false);

  const handleImageLoad = () => {
    setImageLoading(false);
  };

  const handleStatusChange = (newStatus) => {
    if (onStatusChange) {
      onStatusChange(post.id, newStatus);
    }
    setShowMenu(false);
  };

  const handleDelete = () => {
    if (onDelete && window.confirm('Are you sure you want to delete this post?')) {
      onDelete(post.id);
    }
    setShowMenu(false);
  };

  const isOwner = currentUserId === post.userId;

  return (
    <article className="post-card">
      {/* Post Header */}
      <header className="post-header">
        <div className="post-user-info">
          {post.userPhotoURL ? (
            <img 
              src={post.userPhotoURL} 
              alt={post.userDisplayName} 
              className="post-user-avatar"
            />
          ) : (
            <div className="post-user-avatar-placeholder">
              {post.userDisplayName.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="post-user-details">
            <h3 className="post-username">{post.userDisplayName}</h3>
            <time className="post-time">{formatDate(post.timestamp)}</time>
          </div>
        </div>
        
        {isOwner && (
          <div className="post-menu-wrapper">
            <button 
              className="post-menu-btn"
              onClick={() => setShowMenu(!showMenu)}
              aria-label="Post options"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="5" r="2"></circle>
                <circle cx="12" cy="12" r="2"></circle>
                <circle cx="12" cy="19" r="2"></circle>
              </svg>
            </button>
            
            {showMenu && (
              <div className="post-menu-dropdown">
                <button 
                  className="menu-item delete"
                  onClick={handleDelete}
                >
                  Delete Post
                </button>
              </div>
            )}
          </div>
        )}
      </header>

      {/* Post Image */}
      <div className="post-image-container">
        {imageLoading && (
          <div className="post-image-loading">
            <div className="spinner"></div>
          </div>
        )}
        <img 
          src={post.imageUrl} 
          alt={post.title}
          className="post-image"
          onLoad={handleImageLoad}
          style={{ display: imageLoading ? 'none' : 'block' }}
        />
      </div>

      {/* Post Content */}
      <div className="post-content">
        {/* Post Actions Bar */}
        <div className="post-actions">
          <div className="post-badges">
            <span 
              className="issue-type-badge"
              style={{ backgroundColor: getIssueTypeColor(post.issueType) }}
            >
              {post.issueType}
            </span>
            <span 
              className="status-badge"
              style={{ backgroundColor: getStatusColor(post.status) }}
            >
              {post.status}
            </span>
          </div>
          
          {isOwner && (
            <div className="status-actions">
              <select 
                className="status-select"
                value={post.status}
                onChange={(e) => handleStatusChange(e.target.value)}
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
          )}
        </div>

        {/* Post Details */}
        <div className="post-details">
          <h2 className="post-title">{post.title}</h2>
          <p className="post-description">{post.description}</p>
        </div>
      </div>
    </article>
  );
};

export default PostCard;
