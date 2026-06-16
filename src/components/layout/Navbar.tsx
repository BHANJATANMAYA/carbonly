import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { Logo } from './Logo';
import { Sun, Moon, MessageSquare, Award, LogOut } from 'lucide-react';
import { firebaseAuth } from '@/lib/firebase';

interface NavbarProps {
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const user = useAppStore((state) => state.user);
  const theme = useAppStore((state) => state.theme);
  const toggleTheme = useAppStore((state) => state.toggleTheme);
  
  const [visible, setVisible] = useState(true);
  const lastScrollY = useRef(0);

  useEffect(() => {
    const mainContent = document.getElementById('main-content');

    const getScrollY = () => {
      if (mainContent && mainContent.scrollHeight > mainContent.clientHeight) {
        return mainContent.scrollTop;
      }
      return window.scrollY;
    };

    const handleScroll = () => {
      const currentScrollY = getScrollY();

      if (currentScrollY < 0) {
        setVisible(true);
        return;
      }

      if (currentScrollY > lastScrollY.current && currentScrollY > 50) {
        setVisible(false);
      } else {
        setVisible(true);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    if (mainContent) {
      mainContent.addEventListener('scroll', handleScroll, { passive: true });
    }
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (mainContent) {
        mainContent.removeEventListener('scroll', handleScroll);
      }
    };
  }, []);
  
  const handleLogout = async () => {
    try {
      await firebaseAuth.signOut();
    } catch (err) {
      console.error('Logout failed:', err);
      useAppStore.setState({ user: null });
    }
  };

  return (
    <nav className={`sticky top-0 z-40 w-full backdrop-blur-md border-b border-border px-3 sm:px-6 py-4 flex items-center justify-between transition-all duration-300 bg-background/80 transform ${
      visible ? 'translate-y-0' : '-translate-y-full'
    }`}>
      {/* Brand Logo - Styled with leaf logo and text */}
      <Link to="/" className="flex items-center gap-2.5 select-none">
        <Logo className="w-7 h-7" />
        <span className="text-xl sm:text-2xl font-black tracking-tighter font-heading lowercase leading-none transition-colors duration-300 text-heading">
          carbonly.
        </span>
      </Link>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* GP Points (Only if logged in) */}
        {user && (
          <div className="hidden md:flex items-center gap-2 border border-border rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-300 bg-surface text-text">
            <Award size={14} className="text-yellow-400" />
            <span>{user.greenPoints} GP</span>
          </div>
        )}

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="navbar-theme-toggle"
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
        >
          {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
        </button>

        {/* Chat Button (Styled like SOHub light capsule button) */}
        <Link
          to={user ? '/coach' : '/login'}
          className="hidden sm:flex navbar-chat-btn"
        >
          <span className="text-[9px] font-extrabold uppercase tracking-widest transition-colors">
            Chat with Coach
          </span>
          <span className="navbar-chat-btn-icon">
            <MessageSquare size={13} fill="currentColor" />
          </span>
        </Link>

        {/* Auth / Menu Actions */}
        {user ? (
          <div className="flex items-center gap-3">
            {onToggleSidebar && (
              <button
                onClick={onToggleSidebar}
                className="group navbar-menu-btn"
                aria-label="Toggle navigation menu"
              >
                <span className="text-[9px] font-extrabold tracking-widest uppercase transition-colors">Menu</span>
                <span className="navbar-menu-btn-dots">
                  <span className="navbar-menu-btn-dot" />
                  <span className="navbar-menu-btn-dot" />
                </span>
              </button>
            )}
            
            <button
              onClick={handleLogout}
              className="navbar-logout-btn"
              title="Logout"
              aria-label="Log out of Carbonly"
            >
              <LogOut size={16} />
            </button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              to="/login"
              className="text-[10px] font-bold uppercase tracking-widest px-4 py-2 transition-all text-text hover:text-heading"
            >
              Log In
            </Link>
            <Link
              to="/signup"
              className="navbar-signup-btn"
            >
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};
