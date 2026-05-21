// src/context/AuthContext.jsx

import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp, collection, query, where, getDocs } from 'firebase/firestore';
import { privateAuth, privateDb } from '../config/firebasePrivate';
import { hubAuth } from '../config/firebaseHub';
import { HUB_BANK_EMAIL, HUB_BANK_PASSWORD, BANK_ID } from '../config/constants';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userType, setUserType] = useState(null);
  const [staffData, setStaffData] = useState(null);
  const [customerData, setCustomerData] = useState(null);
  const [loading, setLoading] = useState(true);

  const signInToHub = async () => {
    try {
      await signInWithEmailAndPassword(hubAuth, HUB_BANK_EMAIL, HUB_BANK_PASSWORD);
      console.log('[HUB] Signed in to hub');
    } catch (err) {
      console.warn('[HUB] Hub sign-in failed:', err.message);
    }
  };

  const loadProfile = async (firebaseUser) => {
    const uid = firebaseUser.uid;
    console.log('[AUTH] Loading profile for UID:', uid);

    // Try to find staff by UID first
    const staffRef = doc(privateDb, 'staff', uid);
    let staffSnap = await getDoc(staffRef);
    
    // If not found by UID, try to find by email
    if (!staffSnap.exists()) {
      console.log('[AUTH] Staff not found by UID, trying by email...');
      const staffQuery = query(collection(privateDb, 'staff'), where('email', '==', firebaseUser.email));
      const staffQuerySnap = await getDocs(staffQuery);
      if (!staffQuerySnap.empty) {
        staffSnap = staffQuerySnap.docs[0];
        console.log('[AUTH] Found staff by email, doc ID:', staffSnap.id);
      }
    }
    
    if (staffSnap.exists()) {
      const staff = { uid: staffSnap.id, ...staffSnap.data() };
      console.log('[AUTH] Staff data loaded:', staff);
      if (!staff.isActive) {
        await signOut(privateAuth);
        throw new Error('Your account has been deactivated.');
      }
      setStaffData(staff);
      setCustomerData(null);
      setUserType('staff');
      setUser(firebaseUser);
      return;
    }

    // Check if user is customer
    const customerRef = doc(privateDb, 'customers', uid);
    const customerSnap = await getDoc(customerRef);
    
    if (customerSnap.exists()) {
      console.log('[AUTH] Customer data loaded');
      setCustomerData({ uid, ...customerSnap.data() });
      setStaffData(null);
      setUserType('customer');
      setUser(firebaseUser);
      return;
    }

    console.error('[AUTH] No profile found for UID:', uid);
    await signOut(privateAuth);
    throw new Error('No account record found. Please contact support.');
  };

  const signIn = async (email, password) => {
    console.log('[AUTH] Signing in:', email);
    try {
      const credential = await signInWithEmailAndPassword(privateAuth, email, password);
      console.log('[AUTH] Firebase auth success, UID:', credential.user.uid);
      await loadProfile(credential.user);
      await signInToHub();
      return credential.user;
    } catch (err) {
      console.error('[AUTH] Sign in error:', err.code, err.message);
      throw err;
    }
  };

  const signUp = async ({ fullName, email, password, phone }) => {
    const credential = await createUserWithEmailAndPassword(privateAuth, email, password);
    const uid = credential.user.uid;

    const customerDoc = {
      uid, fullName, email, phone,
      bankId: BANK_ID,
      status: 'active',
      kycStatus: 'not_submitted',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(doc(privateDb, 'customers', uid), customerDoc);

    setCustomerData({ uid, ...customerDoc });
    setStaffData(null);
    setUserType('customer');
    setUser(credential.user);
    await signInToHub();
    return credential.user;
  };

  const logout = async () => {
    await Promise.all([signOut(privateAuth), signOut(hubAuth).catch(() => {})]);
    setUser(null);
    setUserType(null);
    setStaffData(null);
    setCustomerData(null);
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(privateAuth, async (firebaseUser) => {
      console.log('[AUTH] Auth state changed, user:', firebaseUser?.uid);
      if (firebaseUser) {
        try {
          await loadProfile(firebaseUser);
          await signInToHub();
        } catch (err) {
          console.error('Profile load failed:', err.message);
          setUser(null);
          setUserType(null);
          setStaffData(null);
          setCustomerData(null);
        }
      } else {
        setUser(null);
        setUserType(null);
        setStaffData(null);
        setCustomerData(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const value = {
    user, userType, staffData, customerData,
    isStaff: userType === 'staff',
    isCustomer: userType === 'customer',
    role: staffData?.role ?? null,
    isAdmin: staffData?.role === 'admin',
    isManager: ['manager', 'admin'].includes(staffData?.role),
    isTeller: ['teller', 'manager', 'admin'].includes(staffData?.role),
    displayName: staffData?.name ?? customerData?.fullName ?? 'User',
    loading,
    signIn, signUp, logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};