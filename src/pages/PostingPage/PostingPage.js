import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { useCreatePost } from '../../hooks/usePosts';
import calmWaveIllustration from '../../assets/calm-wave.svg';
import PostForm from '../../components/PostForm/PostForm';
import './PostingPage.css';

const PostingPage = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { createPost, loading, error, progress } = useCreatePost();
  const [showSuccess, setShowSuccess] = useState(false);

  const handleSubmit = async (formData, imageFile) => {
    const result = await createPost(formData, imageFile, currentUser);
    
    if (result.success) {
      setShowSuccess(true);

      // Redirect to home after 2 seconds
      setTimeout(() => {
        navigate('/');
      }, 2000);
      
      return true;
    } else {
      alert(`Failed to create post: ${result.error}`);
      return false;
    }
  };

  if (showSuccess) {
    return (
      <div className="posting-page">
        <div className="success-container">
          <img src={calmWaveIllustration} className="success-illustration" alt="" aria-hidden="true" />
          <h2>Post Created Successfully!</h2>
          <p>Redirecting to home page...</p>
          <button
            type="button"
            className="success-next-btn"
            onClick={() => navigate('/')}
          >
            View latest reports
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="posting-page">
      <div className="posting-container">
        <section className="posting-hero" aria-hidden="true">
          <p className="hero-eyebrow">It takes less than a minute</p>
          <h1>Log the issue, we’ll handle the rest.</h1>
          <p className="hero-subtext">Three simple steps and your report is on its way to the campus team.</p>
        </section>

        {error && (
          <div className="error-banner">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
            <span>{error}</span>
          </div>
        )}
        
        <PostForm 
          onSubmit={handleSubmit} 
          loading={loading} 
          progress={progress}
        />
        
        <div className="posting-tips">
          <h3>Tips for Reporting Issues</h3>
          <ul>
            <li>
              <strong>Be Specific:</strong> Include exact location details (room number, floor, building)
            </li>
            <li>
              <strong>Clear Photos:</strong> Take well-lit photos that clearly show the issue
            </li>
            <li>
              <strong>Detailed Description:</strong> Explain the problem and its impact on daily activities
            </li>
            <li>
              <strong>Safety First:</strong> Mark urgent safety hazards clearly in your description
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default PostingPage;
