import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth, RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);

// Set up reCAPTCHA verifier
const setupRecaptcha = (elementId: string) => {
  if (typeof window !== 'undefined') {
    window.recaptchaVerifier = new RecaptchaVerifier(
      elementId,
      {
        size: 'invisible',
        // You can add more options here if needed
      },
      auth
    );
  }
};

// Send OTP to phone number
export const sendOTP = async (phoneNumber: string, elementId: string = 'recaptcha-container') => {
  try {
    setupRecaptcha(elementId);
    const appVerifier = window.recaptchaVerifier;
    const confirmationResult = await signInWithPhoneNumber(auth, phoneNumber, appVerifier);
    window.confirmationResult = confirmationResult;
    return { success: true };
  } catch (error) {
    console.error('Error sending OTP:', error);
    return { success: false, error };
  }
};

// Verify OTP
export const verifyOTP = async (code: string) => {
  try {
    const confirmationResult = window.confirmationResult;
    const result = await confirmationResult.confirm(code);
    const user = result.user;
    return { success: true, user };
  } catch (error) {
    console.error('Error verifying OTP:', error);
    return { success: false, error };
  }
};

export { auth };
