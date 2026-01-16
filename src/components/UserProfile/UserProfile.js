import React, { useState } from 'react';
import { compressImage } from '../../utils/helpers';
import './UserProfile.css';

const UserProfile = ({ user, userDetails, onUpdateProfile, onPasswordChange }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    displayName: userDetails?.displayName || '',
    bio: userDetails?.bio || ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Password change state
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [passwordError, setPasswordError] = useState('');

  const handleEditToggle = () => {
    if (!isEditing) {
      setEditForm({
        displayName: userDetails?.displayName || '',
        bio: userDetails?.bio || ''
      });
    }
    setIsEditing(!isEditing);
    setImageFile(null);
    setImagePreview(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Please select a valid image file');
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB');
        return;
      }

      try {
        const compressedFile = await compressImage(file, 400, 400, 0.9);
        setImageFile(compressedFile);

        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result);
        };
        reader.readAsDataURL(compressedFile);
      } catch (error) {
        console.error('Error compressing image:', error);
        alert('Error processing image. Please try another one.');
      }
    }
  };

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const updates = { ...editForm };

      // Convert profile picture to base64 if changed (since we don't have Storage)
      if (imageFile) {
        setUploadingPhoto(true);
        const photoURL = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(imageFile);
        });
        updates.photoURL = photoURL;
        setUploadingPhoto(false);
      }

      await onUpdateProfile(updates);
      setIsEditing(false);
      setImageFile(null);
      setImagePreview(null);
      alert('Profile updated successfully!');
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPasswordError('');

    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setPasswordError('New passwords do not match');
      return;
    }

    if (passwordForm.newPassword.length < 6) {
      setPasswordError('New password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      await onPasswordChange(passwordForm.currentPassword, passwordForm.newPassword);
      setShowPasswordForm(false);
      setPasswordForm({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      });
      alert('Password changed successfully!');
    } catch (error) {
      console.error('Error changing password:', error);
      if (error.code === 'auth/wrong-password') {
        setPasswordError('Current password is incorrect');
      } else {
        setPasswordError('Failed to change password. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const photoURL = imagePreview || userDetails?.photoURL || '';
  const displayName = userDetails?.displayName || user?.email || 'User';

  return (
    <div className="user-profile">
      <div className="profile-header">
        <div className="profile-avatar-section">
          {photoURL ? (
            <img src={photoURL} alt={displayName} className="profile-avatar" />
          ) : (
            <div className="profile-avatar-placeholder">
              {displayName.charAt(0).toUpperCase()}
            </div>
          )}
          
          {isEditing && (
            <label className="change-photo-btn">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                hidden
              />
              Change Photo
            </label>
          )}
        </div>

        <div className="profile-info">
          {isEditing ? (
            <form onSubmit={handleProfileUpdate}>
              <div className="edit-form-group">
                <label>Display Name</label>
                <input
                  type="text"
                  name="displayName"
                  value={editForm.displayName}
                  onChange={handleInputChange}
                  className="profile-input"
                  placeholder="Enter your name"
                  required
                />
              </div>

              <div className="edit-form-group">
                <label>Bio</label>
                <textarea
                  name="bio"
                  value={editForm.bio}
                  onChange={handleInputChange}
                  className="profile-textarea"
                  placeholder="Tell us about yourself"
                  rows="3"
                />
              </div>

              <div className="profile-actions">
                <button 
                  type="submit" 
                  className="save-btn"
                  disabled={loading}
                >
                  {uploadingPhoto ? 'Uploading Photo...' : loading ? 'Saving...' : 'Save Changes'}
                </button>
                <button 
                  type="button" 
                  className="cancel-btn"
                  onClick={handleEditToggle}
                  disabled={loading}
                >
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <h2 className="profile-name">{displayName}</h2>
              <p className="profile-email">{user?.email}</p>
              {userDetails?.bio && (
                <p className="profile-bio">{userDetails.bio}</p>
              )}
              <p className="profile-joined">
                Joined: {userDetails?.createdAt ? 
                  new Date(userDetails.createdAt).toLocaleDateString() 
                  : 'N/A'}
              </p>
            </>
          )}
        </div>
      </div>

      {!isEditing && (
        <div className="profile-settings">
          <button 
            className="edit-profile-btn"
            onClick={handleEditToggle}
          >
            Edit Profile
          </button>
          
          <button 
            className="change-password-btn"
            onClick={() => setShowPasswordForm(!showPasswordForm)}
          >
            Change Password
          </button>
        </div>
      )}

      {showPasswordForm && !isEditing && (
        <div className="password-form-container">
          <h3>Change Password</h3>
          <form onSubmit={handlePasswordChange}>
            <div className="password-form-group">
              <label>Current Password</label>
              <input
                type="password"
                value={passwordForm.currentPassword}
                onChange={(e) => setPasswordForm(prev => ({
                  ...prev,
                  currentPassword: e.target.value
                }))}
                className="password-input"
                required
              />
            </div>

            <div className="password-form-group">
              <label>New Password</label>
              <input
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) => setPasswordForm(prev => ({
                  ...prev,
                  newPassword: e.target.value
                }))}
                className="password-input"
                required
                minLength="6"
              />
            </div>

            <div className="password-form-group">
              <label>Confirm New Password</label>
              <input
                type="password"
                value={passwordForm.confirmPassword}
                onChange={(e) => setPasswordForm(prev => ({
                  ...prev,
                  confirmPassword: e.target.value
                }))}
                className="password-input"
                required
                minLength="6"
              />
            </div>

            {passwordError && (
              <p className="password-error">{passwordError}</p>
            )}

            <div className="password-actions">
              <button 
                type="submit" 
                className="update-password-btn"
                disabled={loading}
              >
                {loading ? 'Updating...' : 'Update Password'}
              </button>
              <button 
                type="button" 
                className="cancel-password-btn"
                onClick={() => {
                  setShowPasswordForm(false);
                  setPasswordForm({
                    currentPassword: '',
                    newPassword: '',
                    confirmPassword: ''
                  });
                  setPasswordError('');
                }}
                disabled={loading}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default UserProfile;
