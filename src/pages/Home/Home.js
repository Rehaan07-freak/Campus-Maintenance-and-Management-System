import React, { useEffect, useState } from 'react';
import { usePosts, useUpdatePost, useDeletePost } from '../../hooks/usePosts';
import { useAuth } from '../../hooks/useAuth';
import PostCard from '../../components/PostCard/PostCard';
import './Home.css';

const Home = () => {
  const { posts, loading, error } = usePosts(50); // Load 50 posts initially
  const { currentUser } = useAuth();
  const { updatePost } = useUpdatePost();
  const { deletePost } = useDeletePost();
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showProgress, setShowProgress] = useState(false);

  const handleStatusChange = async (postId, newStatus) => {
    const result = await updatePost(postId, { status: newStatus });
    if (!result.success) {
      alert(`Failed to update status: ${result.error}`);
    }
  };

  const handleDelete = async (postId) => {
    const result = await deletePost(postId);
    if (result.success) {
      // Post will be automatically removed from the list due to real-time listener
    } else {
      alert(`Failed to delete post: ${result.error}`);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      const doc = document.documentElement;
      const scrollTop = doc.scrollTop || document.body.scrollTop;
      const scrollHeight = doc.scrollHeight - doc.clientHeight;
      if (scrollHeight <= 0) {
        setScrollProgress(0);
        return;
      }
      const progress = Math.min(100, Math.round((scrollTop / scrollHeight) * 100));
      setScrollProgress(progress);
      setShowProgress(scrollTop > 64);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  if (loading) {
    return (
      <div className="home-container">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading posts...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="home-container">
        <div className="error-container">
          <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
          </svg>
          <h2>Error Loading Posts</h2>
          <p>{error}</p>
          <button onClick={() => window.location.reload()} className="retry-btn">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="home-container">
      <div className={`reading-progress ${showProgress ? 'reading-progress-visible' : ''}`} style={{ width: `${scrollProgress}%` }} />
      <div className="home-header">
        <h1>Campus Issue Reports</h1>
        <p>Latest reports from our campus community</p>
      </div>

      <div className="posts-feed">
        {posts.length === 0 ? (
          <div className="no-posts">
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
              <circle cx="8.5" cy="8.5" r="1.5"></circle>
              <polyline points="21 15 16 10 5 21"></polyline>
            </svg>
            <h2>No Posts Yet</h2>
            <p>Be the first to report an issue on campus!</p>
            {currentUser ? (
              <a href="/post" className="create-post-btn">
                Create First Post
              </a>
            ) : (
              <a href="/login" className="login-prompt-btn">
                Login to Report Issues
              </a>
            )}
          </div>
        ) : (
          <div className="posts-grid">
            {posts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onStatusChange={handleStatusChange}
                currentUserId={currentUser?.uid}
                onDelete={handleDelete}
              />
            ))}
          </div>
        )}
      </div>

      {posts.length > 0 && (
        <div className="feed-footer">
          <p>Showing {posts.length} most recent posts</p>
        </div>
      )}
    </div>
  );
};

export default Home;
