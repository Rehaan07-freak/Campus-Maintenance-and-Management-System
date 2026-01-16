import React, { createContext, useState, useEffect, useContext } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential
} from 'firebase/auth';
import { auth } from '../services/firebase';

const AuthContext = createContext();

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [userDetails, setUserDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  // Sign up function
  async function signup(email, password, displayName) {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      // Update display name
      await updateProfile(user, { displayName });

      // Store user details in localStorage (since we don't have Firestore)
      const userInfo = {
        uid: user.uid,
        displayName,
        email,
        photoURL: '',
        bio: '',
        createdAt: new Date().toISOString()
      };
      localStorage.setItem(`user_${user.uid}`, JSON.stringify(userInfo));

      return user;
    } catch (error) {
      throw error;
    }
  }

  // Login function
  function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  // Logout function
  function logout() {
    return signOut(auth);
  }

  // Update user profile
  async function updateUserProfile(updates) {
    try {
      const user = auth.currentUser;
      
      // Update Firebase Auth profile if displayName or photoURL changed
      const authUpdates = {};
      if (updates.displayName) authUpdates.displayName = updates.displayName;
      if (updates.photoURL) authUpdates.photoURL = updates.photoURL;
      
      if (Object.keys(authUpdates).length > 0) {
        await updateProfile(user, authUpdates);
      }

      // Update localStorage
      const storedUser = JSON.parse(localStorage.getItem(`user_${user.uid}`) || '{}');
      const updatedUser = { ...storedUser, ...updates };
      localStorage.setItem(`user_${user.uid}`, JSON.stringify(updatedUser));

      // Update local state
      setUserDetails(prev => ({ ...prev, ...updates }));
      
      return true;
    } catch (error) {
      throw error;
    }
  }

  // Change password
  async function changePassword(currentPassword, newPassword) {
    try {
      const user = auth.currentUser;
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      
      // Reauthenticate user
      await reauthenticateWithCredential(user, credential);
      
      // Update password
      await updatePassword(user, newPassword);
      
      return true;
    } catch (error) {
      throw error;
    }
  }

  // Fetch user details from localStorage
  async function fetchUserDetails(uid) {
    try {
      const storedUser = localStorage.getItem(`user_${uid}`);
      if (storedUser) {
        setUserDetails(JSON.parse(storedUser));
      } else {
        // If no stored user, create a basic profile from auth user
        const user = auth.currentUser;
        if (user) {
          const userInfo = {
            uid: user.uid,
            displayName: user.displayName || '',
            email: user.email || '',
            photoURL: user.photoURL || '',
            bio: '',
            createdAt: new Date().toISOString()
          };
          localStorage.setItem(`user_${uid}`, JSON.stringify(userInfo));
          setUserDetails(userInfo);
        }
      }
    } catch (error) {
      console.error('Error fetching user details:', error);
    }
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      
      if (user) {
        await fetchUserDetails(user.uid);
      } else {
        setUserDetails(null);
      }
      
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const value = {
    currentUser,
    userDetails,
    signup,
    login,
    logout,
    updateUserProfile,
    changePassword,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
