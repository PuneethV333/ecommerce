import React, { createContext, useState, useEffect } from "react";
import { Auth } from "../config/firebase";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithPopup,
  GoogleAuthProvider,
  reload,
} from "firebase/auth";
import axios from "axios";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";


export const AuthContext = createContext();


export const getFriendlyError = (err) => {
  if (err.code) {
    const firebaseErrors = {
      "auth/user-not-found": "No account found with this email",
      "auth/wrong-password": "Incorrect password",
      "auth/invalid-email": "Invalid email address",
      "auth/email-already-in-use": "Email already in use",
      "auth/weak-password": "Password should be at least 6 characters",
      "auth/popup-closed-by-user": "Popup closed before completing sign-in",
      "auth/cancelled-popup-request": "Popup cancelled, try again",
      "auth/too-many-requests": "Too many attempts, try again later",
      "auth/invalid-continue-uri": "Invalid verification URL configured",
    };
    return firebaseErrors[err.code] || "Something went wrong, please try again";
  } else if (err.response) {
    return err.response.data?.message || "Server error, please try again";
  } else {
    return err.message || "Something went wrong";
  }
};


export const saveGoogleUser = async (user, token) => {
  try {
    const { email, displayName, uid } = user;
    const res = await axios.post(
      `${import.meta.env.VITE_BACKEND_URL}/api/user/add`,
      {
        email,
        fullname: displayName,
        firebaseUid: uid,
        isGoogle: true,
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    return res.data.user;
  } catch (err) {
    console.error("❌ Error saving Google user:", err.response?.data || err.message);
    toast.error("⚠ Failed to save Google user to backend");
    return null;
  }
};


const AuthProvider = ({ children }) => {
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [products, setProducts] = useState([]);
  const [allUser, setAllUser] = useState(null);
  const navigate = useNavigate();

  
  const fetchUserData = async (firebaseUser) => {
    if (!firebaseUser) return setUserData(null);

    try {
      const token = await firebaseUser.getIdToken(true);
      const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/user`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setUserData(res.data.user);
      if (!res.data.user.isVerified && !res.data.user.isGoogle) {
        toast.info("📧 Please verify your email to activate your account");
      }
    } catch (err) {
      console.warn("⚠ Backend user not found:", err.response?.data?.message);
      setUserData(null);
      throw err;
    }
  };

  
  useEffect(() => {
    const fetchAllUsers = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/user/all-users`);
        setAllUser(res.data.users);
      } catch (err) {
        console.warn("⚠ Could not fetch all users:", err.response?.data?.message);
      }
    };
    fetchAllUsers();
  }, []);

  
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/prod`);
        setProducts(res.data);
      } catch (err) {
        console.error("Error fetching products:", err.message);
      }
    };
    fetchProducts();
  }, []);

  
  useEffect(() => {
    const unsubscribe = Auth.onAuthStateChanged(async (firebaseUser) => {
      setLoading(true);
      try {
        if (firebaseUser) {
          await reload(firebaseUser);

          try {
            await fetchUserData(firebaseUser);
            setIsLoggedIn(true);
          } catch (err) {
            
            if (firebaseUser.providerData[0]?.providerId === "google.com") {
              const token = await firebaseUser.getIdToken(true);
              await saveGoogleUser(firebaseUser, token);
              await fetchUserData(firebaseUser);
              setIsLoggedIn(true);
            } else {
              setUserData(null);
              setIsLoggedIn(false);
            }
          }
        } else {
          setUserData(null);
          setIsLoggedIn(false);
        }
      } catch (outerErr) {
        console.error("Auth state change error:", outerErr);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const signUpViaEmail = async (email, password, fullname) => {
    try {
      const userCred = await createUserWithEmailAndPassword(
        Auth,
        email,
        password
      );
      await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/user/signup`, {
        email,
        firebaseUid: userCred.user.uid,
        displayName: fullname,
      });
      toast.success("🎉 User registered successfully!");
      return userCred.user;
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Signup failed");
    }
  };

  const signInViaEmail = async (email, password) => {
    try {
      const userCred = await signInWithEmailAndPassword(Auth, email, password);
      await reload(userCred.user);
      await fetchUserData(userCred.user);
      toast.success("✅ Logged in successfully!");
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Signin failed");
    }
  };


  const viaGoogle = async () => {
    try {
      const res = await signInWithPopup(Auth, googleProvider);
      await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/user/google`, {
        email: res.user.email,
        displayName: res.user.displayName,
        firebaseUid: res.user.uid,
      });
      await fetchUserData(res.user);
      toast.success("🎉 Logged in with Google!");
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Google login failed");
    }
  };



  
  const signout = async () => {
    try {
      await Auth.signOut();
      setIsLoggedIn(false);
      setUserData(null);
      toast.success("👋 Logged out successfully");
      navigate("/");
    } catch (err) {
      toast.error("Error logging out");
    }
  };

  
  return (
    <AuthContext.Provider
      value={{
        userData,
        isLoggedIn,
        loading,
        products,
        allUser,

        signUpViaEmail,
        signInViaEmail,
        viaGoogle,
        setUserData,
        signout,
        fetchUserData,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
