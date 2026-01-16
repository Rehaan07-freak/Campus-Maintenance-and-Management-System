# College Issue Reporter

A React.js web application with Firebase integration for reporting and tracking campus facility issues. Students and staff can report problems in classrooms and washrooms, upload images, and track the resolution status.

## Features

### Core Functionality
- **Issue Reporting**: Report campus facility issues with images and detailed descriptions
- **Real-time Updates**: Live updates using Firebase Firestore
- **Status Tracking**: Monitor issue status (Pending, In Progress, Resolved)
- **Image Upload**: Compress and upload images to Firebase Storage
- **User Authentication**: Secure login/signup with Firebase Auth

### User Features
- Instagram-style post feed layout
- User profile management with photo upload
- Personal dashboard to track submitted issues
- Password change functionality
- Issue type categorization (Classroom/Washroom)

## Technology Stack

- **Frontend**: React.js with Hooks
- **Backend**: Firebase (Authentication, Firestore, Storage)
- **Routing**: React Router v6
- **Styling**: CSS Modules with Instagram-inspired design
- **State Management**: React Context API

## Installation

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn
- Firebase account

### Setup Steps

1. **Clone the repository**
   ```bash
   cd college-issue-reporter
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Firebase Configuration**
   
   The Firebase configuration is already set up in `src/services/firebase.js`. The current configuration uses the following Firebase project:
   - Project ID: project-vnr-bebc0
   - Auth Domain: project-vnr-bebc0.firebaseapp.com
   - Storage Bucket: project-vnr-bebc0.firebasestorage.app

   If you want to use your own Firebase project:
   - Create a new Firebase project
   - Enable Authentication (Email/Password)
   - Enable Firestore Database
   - Enable Storage
   - Replace the configuration in `src/services/firebase.js`

4. **Deploy Firebase Security Rules**
   
   Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```
   
   Initialize Firebase in the project:
   ```bash
   firebase init
   ```
   
   Select:
   - Firestore
   - Storage
   - Use existing project (project-vnr-bebc0 or your own)
   
   Deploy rules:
   ```bash
   firebase deploy --only firestore:rules,storage:rules
   ```

5. **Run the application**
   ```bash
   npm start
   ```
   
   The app will open at [http://localhost:3000](http://localhost:3000)

## Project Structure

```
src/
├── components/
│   ├── Header/           # Navigation header
│   ├── PostCard/        # Instagram-style post display
│   ├── PostForm/        # Issue submission form
│   ├── UserProfile/     # User profile management
│   └── ProtectedRoute/  # Auth route protection
├── pages/
│   ├── Home/            # Main feed page
│   ├── PostingPage/     # Issue creation page
│   ├── AccountPage/     # User account management
│   └── Login/           # Authentication page
├── hooks/
│   ├── useAuth.js       # Authentication hook
│   └── usePosts.js      # Posts management hooks
├── contexts/
│   └── AuthContext.js   # Authentication context
├── services/
│   └── firebase.js      # Firebase configuration
└── utils/
    └── helpers.js       # Utility functions
```

## Usage Guide

### For New Users
1. Click "Sign Up" on the login page
2. Enter your display name, email, and password
3. After registration, you'll be redirected to the home page

### Reporting an Issue
1. Click "New Post" in the navigation menu
2. Fill in the issue details:
   - Title (required, max 100 characters)
   - Description (required, max 1000 characters)
   - Issue Type (Classroom or Washroom)
   - Upload an image (required, max 10MB)
3. Click "Post Issue" to submit

### Managing Your Profile
1. Navigate to "Account" in the menu
2. In the Profile tab:
   - Edit display name and bio
   - Upload/change profile picture
   - Change password
3. In the Your Posts tab:
   - View all your submitted issues
   - Update issue status
   - Delete posts

### Viewing Issues
- The home page displays all reported issues
- Each post shows:
  - Reporter's name and profile picture
  - Issue image
  - Title and description
  - Issue type and current status
  - Time of submission

## Firebase Security Rules

### Firestore Rules
- **Posts**: Publicly readable, authenticated users can create, owners can edit/delete
- **Users**: Publicly readable profiles, users can only edit their own profile

### Storage Rules
- **Images**: Publicly viewable, authenticated users can upload (max 5MB)
- **Profile Pictures**: Users can only manage their own

## Development

### Available Scripts

- `npm start` - Run development server
- `npm build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App (not recommended)

### Adding New Features

1. Create new components in `src/components/`
2. Add new pages in `src/pages/`
3. Update routing in `src/App.js`
4. Add Firebase operations in appropriate hooks
5. Update security rules if needed

## Best Practices

### Code Organization
- Use functional components with hooks
- Keep components small and focused
- Separate business logic into custom hooks
- Use proper error handling

### Performance
- Images are compressed before upload
- Real-time listeners for instant updates
- Lazy loading for better performance
- Optimized re-renders with React.memo

### Security
- All user inputs are validated
- Firebase security rules enforce access control
- Sensitive operations require authentication
- XSS protection through React's default escaping

## Troubleshooting

### Common Issues

1. **Firebase permissions error**
   - Ensure security rules are deployed
   - Check authentication status
   - Verify Firebase project configuration

2. **Image upload fails**
   - Check file size (max 10MB before compression)
   - Ensure file is an image format
   - Verify Storage rules are deployed

3. **Login/Signup issues**
   - Enable Email/Password auth in Firebase Console
   - Check network connection
   - Verify email format and password strength

4. **Posts not showing**
   - Check Firestore rules
   - Ensure posts collection exists
   - Verify network connectivity

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review Firebase documentation
3. Check browser console for errors
4. Ensure all dependencies are installed

## License

This project is created for educational purposes as part of a college campus management system.

## Acknowledgments

- Built with React.js and Firebase
- Instagram-inspired UI design
- Created for VNR campus facility management