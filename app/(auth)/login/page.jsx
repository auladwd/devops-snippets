'use client';
// app/(auth)/login/page.jsx
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase';
import { FiTerminal } from 'react-icons/fi';
import { FcGoogle } from 'react-icons/fc';
import toast from 'react-hot-toast';
import styles from './login.module.css';

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      router.replace('/');
      toast.success('Welcome! 🎉');
    } catch (error) {
      if (error.code !== 'auth/popup-closed-by-user') {
        toast.error('Sign-in failed. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.page}>
      {/* Animated Background */}
      <div className={styles.bgGrid} />
      <div className={styles.bgGlow} />

      <div className={styles.card}>
        {/* Logo */}
        <div className={styles.logo}>
          <div className={styles.logoIcon}>
            <FiTerminal size={28} />
          </div>
          <div>
            <h1 className={styles.logoText}>DevOps Snippets</h1>
            <p className={styles.logoSub}>Code & Command Library</p>
          </div>
        </div>

        {/* Divider */}
        <div className={styles.divider} />

        {/* Welcome */}
        <div className={styles.welcome}>
          <h2>Welcome back! 👋</h2>
          <p>Sign in to access your DevOps code & command collection</p>
        </div>

        {/* Features */}
        <ul className={styles.features}>
          {[
            '⚡ Syntax highlighted code blocks',
            '📋 One-click copy to clipboard',
            '🔍 Fast full-text search',
            '🏷️ Organize with topics & tags',
          ].map(f => (
            <li key={f}>{f}</li>
          ))}
        </ul>

        {/* Login Button */}
        <button
          className={styles.googleBtn}
          onClick={handleGoogleLogin}
          disabled={loading}
          id="google-login-btn"
        >
          {loading ? (
            <span className={styles.spinner} />
          ) : (
            <FcGoogle size={22} />
          )}
          <span>{loading ? 'Signing in...' : 'Continue with Google'}</span>
        </button>

        <p className={styles.note}>
          Your data is linked only to your Google account and stays private.
        </p>
      </div>
    </div>
  );
}
