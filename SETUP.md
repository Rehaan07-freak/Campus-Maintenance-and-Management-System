# Setup Guide - Authentication Only Mode

## Current Configuration

This application is currently running in **Authentication Only** mode, using:
- ✅ **Firebase Authentication** (Email/Password)
- 📦 **localStorage** for data storage (posts and user profiles)
- 🖼️ **Base64 encoding** for image storage (no Firebase Storage needed)

## Why localStorage?

Since you currently only have access to Firebase Authentication (not Firestore Database or Storage), the application uses browser localStorage as a temporary solution:

- **Posts**: Stored in `localStorage` under key `campus_posts`
- **User Profiles**: Stored in `localStorage` under key `user_{userId}`
- **Images**: Converted to base64 and embedded in the data

## Quick Start

1. **Navigate to the project directory**
   ```bash
   cd college-issue-reporter
   ```

2. **Start the development server**
   ```bash
   npm start
   ```

3. **Access the application**
   - Open http://localhost:3000 in your browser
   - Create an account (this uses Firebase Authentication)
   - Start reporting issues!

## Important Notes

### Data Persistence
- Data is stored in your browser's localStorage
- **Data will be lost if you clear browser cache/data**
- Each browser/device has its own separate data
- Posts are NOT shared between different users or devices

### Limitations
- No real-time sync across devices
- Images stored as base64 increase storage size
- Limited to browser storage quota (~5-10MB typically)
- Data only visible on the device where it was created

## When You Get Database & Storage Access

Once you enable Firestore and Storage in Firebase Console:

1. **Enable Firestore Database**
   - Go to Firebase Console → Firestore Database
   - Click "Create Database"
   - Start in test mode or production mode

2. **Enable Firebase Storage**
   - Go to Firebase Console → Storage
   - Click "Get Started"
   - Accept default security rules

3. **Update the Code**
   Replace the modified files with the original versions that use Firestore and Storage:
   - `src/services/firebase.js` - Re-add Firestore and Storage imports
   - `src/hooks/usePosts.js` - Use Firestore operations
   - `src/contexts/AuthContext.js` - Store user profiles in Firestore
   - `src/components/UserProfile/UserProfile.js` - Upload photos to Storage

4. **Deploy Security Rules**
   ```bash
   firebase deploy --only firestore:rules,storage:rules
   ```

## Features Working in Current Mode

✅ **Fully Functional:**
- User registration and login
- Email/password authentication
- Create issue reports with images
- View all posts in Instagram-style feed
- Update post status
- Delete posts
- User profile management
- Change password
- Profile picture upload (base64)
- Filter posts by user

❌ **Limitations:**
- No data sharing between users
- No real-time updates across devices
- Browser-specific data storage
- Limited storage capacity

## Testing the Application

1. **Register a new account**
2. **Create a post** with an image
3. **View your posts** in the home feed
4. **Update status** on your posts
5. **Edit profile** and upload a profile picture
6. **Test on different browsers** - you'll see they have separate data

## Data Storage Structure

### Posts (localStorage key: `campus_posts`)
```json
[
  {
    "id": "post_1234567890_abc123",
    "title": "Broken AC in Room 101",
    "description": "AC not working since morning",
    "imageUrl": "data:image/jpeg;base64,...",
    "issueType": "classroom",
    "userId": "firebase-user-uid",
    "userDisplayName": "John Doe",
    "userPhotoURL": "data:image/jpeg;base64,...",
    "timestamp": "2025-10-12T10:30:00.000Z",
    "status": "pending"
  }
]
```

### User Profile (localStorage key: `user_{uid}`)
```json
{
  "uid": "firebase-user-uid",
  "displayName": "John Doe",
  "email": "john@example.com",
  "photoURL": "data:image/jpeg;base64,...",
  "bio": "Student at VNR",
  "createdAt": "2025-10-12T10:00:00.000Z"
}
```

## Troubleshooting

### Posts not appearing?
- Check browser console for errors
- Verify localStorage is enabled in your browser
- Try clearing localStorage and creating a new post

### Can't upload images?
- Images are compressed to 1200x1200px
- Very large images might fail due to localStorage limits
- Try a smaller image file

### Data disappeared?
- Did you clear browser data/cache?
- Are you using a different browser?
- localStorage data is per-browser/per-domain

### Authentication errors?
- Check your internet connection
- Verify Firebase config in `src/services/firebase.js`
- Check Firebase Console for auth errors

## Migration Path

When ready to migrate to full Firebase:

1. **Backup Current Data** (optional)
   - Open browser console
   - Run: `console.log(localStorage.getItem('campus_posts'))`
   - Copy and save the output

2. **Enable Firebase Services** in Console

3. **Restore Original Code** with Firestore/Storage

4. **Deploy Security Rules**

5. **Test Everything**

6. **(Optional) Migrate Old Data** manually by creating posts through the UI

---

**Current Status**: ✅ Working with Authentication + localStorage  
**Next Step**: Enable Firestore Database and Firebase Storage when ready
