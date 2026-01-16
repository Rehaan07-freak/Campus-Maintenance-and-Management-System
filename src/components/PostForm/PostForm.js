import React, { useState } from 'react';
import { compressImage } from '../../utils/helpers';
import './PostForm.css';

const requiredSteps = ['title', 'description', 'issueType', 'image'];

const PostForm = ({ onSubmit, loading, progress }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    issueType: 'classroom',
    locationDetails: '',
    urgency: 'normal'
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [errors, setErrors] = useState({});
  const [isCompressing, setIsCompressing] = useState(false);
  const [touched, setTouched] = useState({});
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const markTouched = (name) => {
    setTouched(prev => ({
      ...prev,
      [name]: true
    }));
  };

  const validateField = (name, value) => {
    switch (name) {
      case 'title':
        if (!value.trim()) return 'Title is required';
        if (value.length > 100) return 'Keep the title under 100 characters';
        return '';
      case 'description':
        if (!value.trim()) return 'Description is required';
        if (value.length > 1000) return 'Keep the description under 1000 characters';
        return '';
      case 'image':
        if (!imageFile) return 'Add at least one supporting photo';
        return '';
      default:
        return '';
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    markTouched(name);
    const message = validateField(name, value);
    if (message !== errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: message
      }));
    }
  };

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setErrors(prev => ({
          ...prev,
          image: 'Please select a valid image file'
        }));
        markTouched('image');
        return;
      }

      // Validate file size (max 10MB before compression)
      if (file.size > 10 * 1024 * 1024) {
        setErrors(prev => ({
          ...prev,
          image: 'Image size should be less than 10MB'
        }));
        markTouched('image');
        return;
      }

      setIsCompressing(true);
      setErrors(prev => ({ ...prev, image: '' }));

      try {
        // Compress the image
        const compressedFile = await compressImage(file);
        setImageFile(compressedFile);

        // Create preview
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result);
        };
        reader.readAsDataURL(compressedFile);
      } catch (error) {
        console.error('Error compressing image:', error);
        setErrors(prev => ({
          ...prev,
          image: 'Error processing image. Please try another one.'
        }));
      } finally {
        markTouched('image');
        setIsCompressing(false);
      }
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    } else if (formData.title.length > 100) {
      newErrors.title = 'Title must be less than 100 characters';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    } else if (formData.description.length > 1000) {
      newErrors.description = 'Description must be less than 1000 characters';
    }

    if (!imageFile) {
      newErrors.image = 'Image is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (validateForm()) {
      requiredSteps.forEach(step => markTouched(step));
      const success = await onSubmit(formData, imageFile);
      
      if (success) {
        // Reset form
        setFormData({
          title: '',
          description: '',
          issueType: 'classroom',
          locationDetails: '',
          urgency: 'normal'
        });
        setImageFile(null);
        setImagePreview(null);
        setErrors({});
        setTouched({});
        setShowAdvanced(false);
      }
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setErrors(prev => ({
      ...prev,
      image: 'Add at least one supporting photo'
    }));
    markTouched('image');
    
    // Reset file input
    const fileInput = document.getElementById('image-upload');
    if (fileInput) {
      fileInput.value = '';
    }
  };

  const completionState = {
    title: formData.title.trim().length >= 3,
    description: formData.description.trim().length >= 10,
    issueType: Boolean(formData.issueType),
    image: Boolean(imageFile)
  };

  const completedSteps = Object.values(completionState).filter(Boolean).length;
  const completion = Math.round((completedSteps / requiredSteps.length) * 100);

  const nextStep = requiredSteps.find(step => !completionState[step]);
  const nextStepCopy = {
    title: 'Add a clear headline to start',
    description: 'Describe what needs attention',
    issueType: 'Choose the closest issue type',
    image: 'Attach one quick photo of the problem'
  }[nextStep] || 'All steps complete';

  const getFieldClasses = (name) => {
    const baseError = errors[name] ? 'error' : '';
    const isValid = touched[name] && !errors[name] && (name !== 'image');
    return [
      baseError,
      isValid ? 'valid' : ''
    ].join(' ').trim();
  };

  const advancedToggleLabel = showAdvanced ? 'Hide optional details' : 'Add optional details';

  return (
    <form className="post-form" onSubmit={handleSubmit}>
      <div className="form-progress" role="status" aria-live="polite">
        <div className="form-progress-track">
          <div className="form-progress-fill" style={{ width: `${completion}%` }} />
        </div>
        <span className="form-progress-label">
          {completion === 100 ? 'All set — ready to submit' : `${completion}% ready — ${nextStepCopy}`}
        </span>
      </div>

      <div className="form-header">
        <h2>Report an Issue</h2>
        <p>Help us maintain our campus facilities by reporting issues</p>
      </div>

      {/* Title Input */}
      <div className="form-group">
        <label htmlFor="title" className="form-label">
          Title <span className="required">*</span>
        </label>
        <input
          type="text"
          id="title"
          name="title"
          value={formData.title}
          onChange={handleInputChange}
          onBlur={handleBlur}
          className={`form-input ${getFieldClasses('title')}`}
          placeholder="Brief title of the issue"
          disabled={loading}
        />
        <span className="field-hint">Summarise the issue in a short phrase.</span>
        {errors.title && <span className="error-message">{errors.title}</span>}
        <span className="char-count">{formData.title.length}/100</span>
      </div>

      {/* Description Input */}
      <div className="form-group">
        <label htmlFor="description" className="form-label">
          Description <span className="required">*</span>
        </label>
        <textarea
          id="description"
          name="description"
          value={formData.description}
          onChange={handleInputChange}
          onBlur={handleBlur}
          className={`form-textarea ${getFieldClasses('description')}`}
          placeholder="Detailed description of the issue"
          rows="5"
          disabled={loading}
        />
        <span className="field-hint">Mention what you noticed, when, and who it affects.</span>
        {errors.description && <span className="error-message">{errors.description}</span>}
        <span className="char-count">{formData.description.length}/1000</span>
      </div>

      {/* Issue Type Select */}
      <div className="form-group">
        <label htmlFor="issueType" className="form-label">
          Issue Type <span className="required">*</span>
        </label>
        <select
          id="issueType"
          name="issueType"
          value={formData.issueType}
          onChange={handleInputChange}
          className="form-select"
          disabled={loading}
        >
          <option value="classroom">Classroom</option>
          <option value="washroom">Washroom</option>
          <option value="equipment">Equipment</option>
          <option value="safety">Safety hazard</option>
        </select>
        <span className="field-hint">Choosing the closest category helps route the report.</span>
      </div>

      {/* Image Upload */}
      <div className="form-group">
        <label htmlFor="image-upload" className="form-label">
          Image <span className="required">*</span>
        </label>
        
        {!imagePreview ? (
          <div className="image-upload-area">
            <input
              type="file"
              id="image-upload"
              accept="image/*"
              onChange={handleImageChange}
              className="image-input"
              disabled={loading || isCompressing}
            />
            <label htmlFor="image-upload" className="image-upload-label">
              {isCompressing ? (
                <div className="upload-compressing">
                  <div className="spinner"></div>
                  <span>Compressing image...</span>
                </div>
              ) : (
                <>
                  <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                    <circle cx="8.5" cy="8.5" r="1.5"></circle>
                    <polyline points="21 15 16 10 5 21"></polyline>
                  </svg>
                  <span>Click to upload image</span>
                  <span className="upload-hint">Maximum file size: 10MB</span>
                </>
              )}
            </label>
          </div>
        ) : (
          <div className="image-preview-container">
            <img src={imagePreview} alt="Preview" className="image-preview" />
            <button 
              type="button" 
              className="remove-image-btn"
              onClick={removeImage}
              disabled={loading}
              aria-label="Remove image"
            >
              ×
            </button>
          </div>
        )}
        
        {errors.image && <span className="error-message">{errors.image}</span>}
        <span className="field-hint">A quick snapshot often speeds up fixes.</span>
      </div>

      <button
        type="button"
        className="advanced-toggle"
        onClick={() => setShowAdvanced(prev => !prev)}
        aria-expanded={showAdvanced}
      >
        {advancedToggleLabel}
      </button>

      {showAdvanced && (
        <div className="advanced-section">
          <div className="form-group">
            <label htmlFor="locationDetails" className="form-label">
              Location details <span className="optional">Optional</span>
            </label>
            <input
              type="text"
              id="locationDetails"
              name="locationDetails"
              value={formData.locationDetails}
              onChange={handleInputChange}
              placeholder="e.g. Engineering Block, Level 2, Room 204"
              className="form-input"
              disabled={loading}
            />
            <span className="field-hint">Helps the maintenance team reach the exact spot.</span>
          </div>

          <div className="form-group">
            <label htmlFor="urgency" className="form-label">
              Urgency <span className="optional">Optional</span>
            </label>
            <select
              id="urgency"
              name="urgency"
              value={formData.urgency}
              onChange={handleInputChange}
              className="form-select"
              disabled={loading}
            >
              <option value="normal">Normal</option>
              <option value="soon">Needs attention soon</option>
              <option value="immediate">Immediate safety risk</option>
            </select>
            <span className="field-hint">Flag urgent items so we can escalate faster.</span>
          </div>
        </div>
      )}

      {/* Progress Bar */}
      {loading && progress > 0 && (
        <div className="progress-bar-container">
          <div className="progress-bar" style={{ width: `${progress}%` }}></div>
          <span className="progress-text">{progress}%</span>
        </div>
      )}

      {/* Submit Button */}
      <button 
        type="submit" 
        className="submit-btn" 
        disabled={loading || isCompressing}
      >
        {loading ? (
          <>
            <div className="btn-spinner"></div>
            Posting...
          </>
        ) : (
          'Post Issue'
        )}
      </button>
    </form>
  );
};

export default PostForm;
