import { useState, useEffect } from 'react';

// Helper function to get posts from localStorage
const getPostsFromStorage = () => {
  try {
    const posts = localStorage.getItem('campus_posts');
    return posts ? JSON.parse(posts) : [];
  } catch (error) {
    console.error('Error reading posts from localStorage:', error);
    return [];
  }
};

// Helper function to save posts to localStorage
const savePostsToStorage = (posts) => {
  try {
    localStorage.setItem('campus_posts', JSON.stringify(posts));
  } catch (error) {
    console.error('Error saving posts to localStorage:', error);
  }
};

export function usePosts(limitCount = 20, userId = null) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    try {
      let allPosts = getPostsFromStorage();
      
      // Filter by userId if provided
      if (userId) {
        allPosts = allPosts.filter(post => post.userId === userId);
      }
      
      // Sort by timestamp (newest first)
      allPosts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      
      // Limit results
      const limitedPosts = allPosts.slice(0, limitCount);
      
      setPosts(limitedPosts);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching posts:', err);
      setError(err.message);
      setLoading(false);
    }

    // Set up a listener for storage changes
    const handleStorageChange = () => {
      let allPosts = getPostsFromStorage();
      
      if (userId) {
        allPosts = allPosts.filter(post => post.userId === userId);
      }
      
      allPosts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
      const limitedPosts = allPosts.slice(0, limitCount);
      setPosts(limitedPosts);
    };

    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [limitCount, userId]);

  return { posts, loading, error };
}

export function useCreatePost() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState(0);

  const createPost = async (postData, imageFile, user) => {
    setLoading(true);
    setError(null);
    setProgress(0);

    try {
      let imageUrl = '';

      // Convert image to base64 for localStorage (since we don't have Storage)
      if (imageFile) {
        setProgress(30);
        imageUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(imageFile);
        });
        setProgress(60);
      }

      // Get existing posts
      const existingPosts = getPostsFromStorage();

      // Create new post
      const newPost = {
        id: `post_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        title: postData.title,
        description: postData.description,
        imageUrl,
        issueType: postData.issueType,
        userId: user.uid,
        userDisplayName: user.displayName || 'Anonymous',
        userPhotoURL: user.photoURL || '',
        timestamp: new Date().toISOString(),
        status: 'pending'
      };

      // Add to array and save
      existingPosts.unshift(newPost);
      savePostsToStorage(existingPosts);
      
      setProgress(100);
      setLoading(false);
      
      // Trigger storage event for same-window updates
      window.dispatchEvent(new Event('storage'));
      
      return { success: true, postId: newPost.id };
    } catch (err) {
      console.error('Error creating post:', err);
      setError(err.message);
      setLoading(false);
      return { success: false, error: err.message };
    }
  };

  return { createPost, loading, error, progress };
}

export function useUpdatePost() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const updatePost = async (postId, updates) => {
    setLoading(true);
    setError(null);

    try {
      const posts = getPostsFromStorage();
      const postIndex = posts.findIndex(post => post.id === postId);
      
      if (postIndex !== -1) {
        posts[postIndex] = { ...posts[postIndex], ...updates };
        savePostsToStorage(posts);
        
        // Trigger storage event
        window.dispatchEvent(new Event('storage'));
      }
      
      setLoading(false);
      return { success: true };
    } catch (err) {
      console.error('Error updating post:', err);
      setError(err.message);
      setLoading(false);
      return { success: false, error: err.message };
    }
  };

  return { updatePost, loading, error };
}

export function useDeletePost() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const deletePost = async (postId) => {
    setLoading(true);
    setError(null);

    try {
      const posts = getPostsFromStorage();
      const filteredPosts = posts.filter(post => post.id !== postId);
      savePostsToStorage(filteredPosts);
      
      // Trigger storage event
      window.dispatchEvent(new Event('storage'));
      
      setLoading(false);
      return { success: true };
    } catch (err) {
      console.error('Error deleting post:', err);
      setError(err.message);
      setLoading(false);
      return { success: false, error: err.message };
    }
  };

  return { deletePost, loading, error };
}