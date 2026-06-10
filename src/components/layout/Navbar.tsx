import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';
import { firebaseAuth } from '@/lib/firebase';
import { SUPPORTED_LANGUAGES } from '@/services/translationService';
import { Award, Globe, LogOut, MessageSquare } from 'lucide-react';
import { Logo } from './Logo';

interface NavbarProps {
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const isLanding = location.pathname === '/';
  const { user, setUser } = useAppStore();
  const [langOpen, setLangOpen] = useState(false);

  const handleLogout = async () => {
    try {
      await firebaseAuth.signOut();
      setUser(null);
      navigate('/');
    } catch (error) {
      console.error('Signout failed:', error);
    }
  };

  const changeLanguage = (code: string) => {
    useAppStore.getState().setLanguage(code);
    setLangOpen(false);
  };

  const currentLangName = SUPPORTED_LANGUAGES.find(l => l.code === (user?.language || 'en'))?.name || 'English';

  return (
    <nav className={`sticky top-0 z-40 w-full backdrop-blur-md border-b px-6 py-4 flex items-center justify-between transition-colors duration-300 ${
      isLanding ? 'bg-[#edf2f5]/80 border-slate-900/5' : 'bg-[#090e17]/85 border-white/5'
    }`}>
      {/* Brand Logo - Styled with leaf logo and text */}
      <Link to="/" className="flex items-center gap-2.5 select-none">
        <Logo className="w-7 h-7" />
        <span className={`text-2xl font-black tracking-tighter font-heading lowercase leading-none transition-colors duration-300 ${
          isLanding ? 'text-slate-950' : 'text-white'
        }`}>
          carbonly.
        </span>
      </Link>

      <div className="flex items-center gap-3">
        {/* GP Points (Only if logged in) */}
        {user && (
          <div className={`hidden md:flex items-center gap-2 border rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-300 ${
            isLanding 
              ? 'bg-slate-950/5 border-slate-950/5 text-slate-600' 
              : 'bg-white/2 border border-white/5 text-muted-foreground'
          }`}>
            <Award size={14} className="text-yellow-400" />
            <span>{user.greenPoints} GP</span>
          </div>
        )}

        {/* Language Selector Dropdown */}
        <div className="relative">
          <button
            onClick={() => setLangOpen(!langOpen)}
            className={`flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded-full transition-all focus:outline-none border ${
              isLanding 
                ? 'text-slate-600 bg-slate-950/5 hover:bg-slate-950/10 border-slate-950/5 hover:border-slate-950/10'
                : 'text-muted-foreground bg-white/2 hover:bg-white/5 border-white/5 hover:border-white/10'
            }`}
            aria-haspopup="listbox"
            aria-expanded={langOpen}
            aria-label="Select language"
          >
            <Globe size={13} />
            <span className="max-w-[70px] truncate">{currentLangName.split(' ')[0]}</span>
          </button>
          
          {langOpen && (
            <ul 
              className={`absolute right-0 mt-2 w-48 max-h-60 overflow-y-auto rounded-2xl py-1.5 text-xs font-semibold shadow-lg border focus:outline-none ${
                isLanding 
                  ? 'bg-white border-slate-900/10 text-slate-800' 
                  : 'bg-slate-950 border-white/5 text-foreground'
              }`}
              role="listbox"
            >
              {SUPPORTED_LANGUAGES.map((lang) => (
                <li key={lang.code}>
                  <button
                    onClick={() => changeLanguage(lang.code)}
                    className={`w-full text-left px-4 py-2.5 transition-all ${
                      isLanding 
                        ? (user?.language || 'en') === lang.code ? 'text-slate-950 font-bold bg-slate-100' : 'text-slate-700 hover:bg-slate-50'
                        : (user?.language || 'en') === lang.code ? 'text-primary font-bold bg-primary/10' : 'text-foreground hover:bg-white/5'
                    }`}
                    role="option"
                    aria-selected={(user?.language || 'en') === lang.code}
                  >
                    {lang.name}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Chat Button (Styled like SOHub light capsule button) */}
        <Link
          to={user ? '/coach' : '/login'}
          className={`hidden sm:flex items-center gap-3 px-5 py-1 rounded-full transition-all focus:outline-none border ${
            isLanding
              ? 'bg-slate-950/5 hover:bg-slate-950/10 border-slate-950/5 hover:border-slate-950/10'
              : 'bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/10'
          }`}
        >
          <span className={`text-[9px] font-extrabold uppercase tracking-widest transition-colors ${
            isLanding ? 'text-slate-800' : 'text-muted-foreground'
          }`}>
            Chat with Coach
          </span>
          <span className={`w-7 h-7 rounded-full flex items-center justify-center shadow-sm transition-colors ${
            isLanding ? 'bg-white border border-slate-950/5 text-slate-800' : 'bg-white text-slate-900'
          }`}>
            <MessageSquare size={13} fill="currentColor" className={isLanding ? 'text-slate-800' : 'text-slate-900'} />
          </span>
        </Link>

        {/* Auth / Menu Actions */}
        {user ? (
          <div className="flex items-center gap-3">
            {/* Menu Button (Styled like SOHub MENU button with custom double dots) */}
            {onToggleSidebar && (
              <button
                onClick={onToggleSidebar}
                className={`flex items-center gap-3 border px-5 py-1 rounded-full transition-all focus:outline-none ${
                  isLanding
                    ? 'bg-slate-950 hover:bg-slate-900 border-slate-950 text-white'
                    : 'bg-[#0d131f] hover:bg-[#111a2a] border-white/5 hover:border-white/10 text-white'
                }`}
                aria-label="Toggle navigation menu"
              >
                <span className="text-[9px] font-extrabold tracking-widest uppercase">Menu</span>
                <span className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center gap-0.5">
                  <span className="w-1 h-1 bg-white rounded-full" />
                  <span className="w-1 h-1 bg-white rounded-full" />
                </span>
              </button>
            )}
            
            <button
              onClick={handleLogout}
              className={`p-2 transition-colors focus:ring-2 focus:ring-destructive rounded-full ${
                isLanding 
                  ? 'text-slate-500 hover:text-destructive hover:bg-slate-950/5' 
                  : 'text-muted-foreground hover:text-destructive hover:bg-white/2'
              }`}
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
              className={`text-[10px] font-bold uppercase tracking-widest px-4 py-2 transition-all ${
                isLanding ? 'text-slate-600 hover:text-slate-950' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              Log In
            </Link>
            <Link
              to="/signup"
              className={`text-[10px] font-bold uppercase tracking-widest px-5 py-2.5 rounded-full transition-all ${
                isLanding 
                  ? 'bg-slate-950 hover:bg-slate-900 text-white shadow-sm' 
                  : 'bg-primary hover:bg-primary/80 text-primary-foreground shadow-neon-green'
              }`}
            >
              Sign Up
            </Link>
          </div>
        )}
      </div>
    </nav>
  );
};
