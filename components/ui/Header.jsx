'use client';
// components/ui/Header.jsx
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signOut } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { useAuth } from '@/components/providers/AuthProvider';
import { useTheme } from '@/components/providers/ThemeProvider';
import {
  FiSun,
  FiMoon,
  FiPlus,
  FiLogOut,
  FiSearch,
  FiX,
  FiMenu,
} from 'react-icons/fi';
import Image from 'next/image';
import toast from 'react-hot-toast';
import styles from '@/styles/header.module.css';

export default function Header({
  onAddSnippet,
  searchQuery,
  onSearchChange,
  onMenuToggle,
}) {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      router.replace('/login');
      toast.success('Signed out successfully');
    } catch {
      toast.error('Sign-out failed. Please try again.');
    }
  };

  const toggleSearch = () => {
    setSearchOpen(v => {
      if (v && searchQuery) onSearchChange('');
      return !v;
    });
  };

  return (
    <>
      <header className={styles.header}>
        {/* Left: Hamburger (mobile only) */}
        <button
          className={`${styles.iconBtn} ${styles.hamburger}`}
          onClick={onMenuToggle}
          aria-label="Open menu"
        >
          <FiMenu size={19} />
        </button>

        {/* Center: Search bar (desktop) */}
        <div className={styles.searchWrapper}>
          <FiSearch size={14} className={styles.searchIcon} />
          <input
            type="search"
            className={styles.searchInput}
            placeholder="Search snippets..."
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            aria-label="Search snippets"
          />
          {searchQuery && (
            <button
              className={styles.clearBtn}
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <FiX size={14} />
            </button>
          )}
        </div>

        {/* Right: Actions */}
        <div className={styles.actions}>
          {/* Search toggle — mobile only */}
          <button
            className={`${styles.iconBtn} ${styles.searchToggle}`}
            onClick={toggleSearch}
            aria-label="Search"
          >
            {searchOpen ? <FiX size={17} /> : <FiSearch size={17} />}
          </button>

          {/* Add Snippet */}
          <button
            className={`btn btn-primary ${styles.addBtn}`}
            onClick={onAddSnippet}
            aria-label="Add new snippet"
          >
            <FiPlus size={15} />
            <span className={styles.btnLabel}>New Snippet</span>
          </button>

          {/* Theme */}
          <button
            className={`${styles.iconBtn} ${styles.themeBtn}`}
            onClick={toggleTheme}
            title={
              theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'
            }
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <FiSun size={17} /> : <FiMoon size={17} />}
          </button>

          {/* Avatar + Logout */}
          {user && (
            <div className={styles.userMenu}>
              {user.photoURL ? (
                <Image
                  src={user.photoURL}
                  alt={user.displayName || 'User'}
                  width={32}
                  height={32}
                  className={styles.avatar}
                  title={user.displayName || user.email}
                />
              ) : (
                <div
                  className={styles.avatarFallback}
                  title={user.displayName || user.email}
                >
                  {(user.displayName || user.email || 'U')[0].toUpperCase()}
                </div>
              )}
              <button
                className={`${styles.iconBtn} ${styles.logoutBtn}`}
                onClick={handleLogout}
                title="Sign out"
                aria-label="Sign out"
              >
                <FiLogOut size={15} />
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Mobile search bar — drops below header when open */}
      {searchOpen && (
        <div className={styles.mobileSearch}>
          <FiSearch size={15} className={styles.mobileSearchIcon} />
          <input
            type="search"
            className={styles.mobileSearchInput}
            placeholder="Search snippets by title, code, or tags..."
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            autoFocus
            aria-label="Search snippets"
          />
          {searchQuery && (
            <button
              className={styles.clearBtn}
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
            >
              <FiX size={14} />
            </button>
          )}
        </div>
      )}
    </>
  );
}
