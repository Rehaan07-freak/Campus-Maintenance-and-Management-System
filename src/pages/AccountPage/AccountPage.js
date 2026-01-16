import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { usePosts, useUpdatePost, useDeletePost } from '../../hooks/usePosts';
import UserProfile from '../../components/UserProfile/UserProfile';
import PostCard from '../../components/PostCard/PostCard';
import './AccountPage.css';

const AccountPage = () => {
  const navigate = useNavigate();
  const { currentUser, userDetails, updateUserProfile, changePassword, logout } = useAuth();
  const { posts, loading } = usePosts(100, currentUser?.uid); // Get user's posts
  const { updatePost } = useUpdatePost();
  const { deletePost } = useDeletePost();
  const [activeTab, setActiveTab] = useState('profile');
  const idleTimerRef = useRef(null);

  useEffect(() => {
    const homeLinkClass = 'nav-item-home';
    const pulseClass = 'nav-item-home-pulse';

    const addPulse = () => {
      const homeLink = document.querySelector(`.${homeLinkClass}`);
      if (homeLink) {
        homeLink.classList.add(pulseClass);
      }
    };

    const removePulse = () => {
      const homeLink = document.querySelector(`.${homeLinkClass}`);
      if (homeLink) {
        homeLink.classList.remove(pulseClass);
      }
    };

    const restartTimer = () => {
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
      }
      idleTimerRef.current = setTimeout(() => {
        addPulse();
      }, 12000);
    };

    const handleUserInteraction = () => {
      removePulse();
      restartTimer();
    };

    restartTimer();

    window.addEventListener('mousemove', handleUserInteraction);
    window.addEventListener('keydown', handleUserInteraction);
    window.addEventListener('click', handleUserInteraction);
    window.addEventListener('scroll', handleUserInteraction, { passive: true });

    return () => {
      removePulse();
      if (idleTimerRef.current) {
        clearTimeout(idleTimerRef.current);
      }
      window.removeEventListener('mousemove', handleUserInteraction);
      window.removeEventListener('keydown', handleUserInteraction);
      window.removeEventListener('click', handleUserInteraction);
      window.removeEventListener('scroll', handleUserInteraction);
    };
  }, []);

  const handleLogout = async () => {
    // Show confirmation dialog
    const confirmLogout = window.confirm('Are you sure you want to logout from your account?');
    
    if (!confirmLogout) {
      return; // User cancelled, don't logout
    }
    
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Failed to logout:', error);
      alert('Failed to logout. Please try again.');
    }
  };

  const handleStatusChange = async (postId, newStatus) => {
    const result = await updatePost(postId, { status: newStatus });
    if (!result.success) {
      alert(`Failed to update status: ${result.error}`);
    }
  };

  const handleDeletePost = async (postId) => {
    const result = await deletePost(postId);
    if (!result.success) {
      alert(`Failed to delete post: ${result.error}`);
    }
  };

  return (
    <div className="account-page">
      <div className="account-container">
        {/* Tab Navigation */}
        <div className="account-tabs">
          <button
            className={`tab-button ${activeTab === 'profile' ? 'active' : ''}`}
            onClick={() => setActiveTab('profile')}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
              <circle cx="12" cy="7" r="4"></circle>
            </svg>
            Profile
          </button>
          
          <button
            className={`tab-button ${activeTab === 'posts' ? 'active' : ''}`}
            onClick={() => setActiveTab('posts')}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <rect x="3" y="3" width="7" height="7"></rect>
              <rect x="14" y="3" width="7" height="7"></rect>
              <rect x="14" y="14" width="7" height="7"></rect>
              <rect x="3" y="14" width="7" height="7"></rect>
            </svg>
            Your Posts
          </button>
          
          <button
            className={`tab-button ${activeTab === 'settings' ? 'active' : ''}`}
            onClick={() => setActiveTab('settings')}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M12 1v6m0 6v6m4.22-13.22l4.24 4.24M1.54 1.54l4.24 4.24M20.46 20.46l-4.24-4.24M1.54 20.46l4.24-4.24M22 12h-6m-6 0H1"></path>
            </svg>
            Settings
          </button>
        </div>

        {/* Tab Content */}
        <div className="account-content">
          {activeTab === 'profile' && (
            <UserProfile
              user={currentUser}
              userDetails={userDetails}
              onUpdateProfile={updateUserProfile}
              onPasswordChange={changePassword}
            />
          )}

          {activeTab === 'posts' && (
            <div className="user-posts-section">
              <h2 className="section-title">Your Issue Reports</h2>
              
              {loading ? (
                <div className="posts-loading">
                  <div className="loading-spinner"></div>
                  <p>Loading your posts...</p>
                </div>
              ) : posts.length === 0 ? (
                <div className="no-user-posts">
                  <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                    <line x1="9" y1="9" x2="15" y2="15"></line>
                    <line x1="15" y1="9" x2="9" y2="15"></line>
                  </svg>
                  <h3>No Posts Yet</h3>
                  <p>You haven't reported any issues yet.</p>
                  <a href="/post" className="create-first-post-btn">
                    Report Your First Issue
                  </a>
                </div>
              ) : (
                <>
                  <div className="posts-stats">
                    <div className="stat-card">
                      <span className="stat-value">{posts.length}</span>
                      <span className="stat-label">Total Reports</span>
                    </div>
                    <div className="stat-card">
                      <span className="stat-value">
                        {posts.filter(p => p.status === 'resolved').length}
                      </span>
                      <span className="stat-label">Resolved</span>
                    </div>
                    <div className="stat-card">
                      <span className="stat-value">
                        {posts.filter(p => p.status === 'in-progress').length}
                      </span>
                      <span className="stat-label">In Progress</span>
                    </div>
                    <div className="stat-card">
                      <span className="stat-value">
                        {posts.filter(p => p.status === 'pending').length}
                      </span>
                      <span className="stat-label">Pending</span>
                    </div>
                  </div>
                  
                  <div className="user-posts-grid">
                    {posts.map((post) => (
                      <PostCard
                        key={post.id}
                        post={post}
                        onStatusChange={handleStatusChange}
                        currentUserId={currentUser?.uid}
                        onDelete={handleDeletePost}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="settings-section">
              <h2 className="section-title">Settings</h2>
              
              <div className="settings-group">
                <h3>Account Information</h3>
                <div className="settings-item">
                  <label>Email</label>
                  <span className="settings-value">{currentUser?.email}</span>
                </div>
                <div className="settings-item">
                  <label>User ID</label>
                  <span className="settings-value">{currentUser?.uid}</span>
                </div>
                <div className="settings-item">
                  <label>Member Since</label>
                  <span className="settings-value">
                    {userDetails?.createdAt ? 
                      new Date(userDetails.createdAt).toLocaleDateString() 
                      : 'N/A'}
                  </span>
                </div>
              </div>

              <div className="settings-group">
                <h3>Preferences</h3>
                <div className="settings-item">
                  <label>
                    <input type="checkbox" defaultChecked />
                    Email notifications for status updates
                  </label>
                </div>
                <div className="settings-item">
                  <label>
                    <input type="checkbox" defaultChecked />
                    Show my posts publicly
                  </label>
                </div>
              </div>

              <div className="settings-group danger-zone">
                <h3>Danger Zone</h3>
                <button 
                  className="logout-button"
                  onClick={handleLogout}
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                    <polyline points="16 17 21 12 16 7"></polyline>
                    <line x1="21" y1="12" x2="9" y2="12"></line>
                  </svg>
                  Logout from Account
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AccountPage;
