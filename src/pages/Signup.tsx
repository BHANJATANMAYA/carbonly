import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { firebaseAuth } from '@/lib/firebase';
import { useAppStore } from '@/store/useAppStore';
import { SUPPORTED_LANGUAGES } from '@/services/translationService';
import { logCustomEvent } from '@/services/analyticsGa';
import { UserPlus, User, Mail, Lock, Globe, ShieldAlert } from 'lucide-react';

export const Signup: React.FC = () => {
  const navigate = useNavigate();
  const setUser = useAppStore((state) => state.setUser);
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [lang, setLang] = useState('en');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email || !password) {
      setError('Please fill in all fields');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const creds = await firebaseAuth.createUserWithEmailAndPassword(email, password);
      if (creds && creds.user) {
        // Initialize user profile in Zustand with default points and seedling badge
        setUser({
          uid: creds.user.uid,
          email: creds.user.email,
          displayName: name,
          language: lang,
          greenPoints: 50, // Starter bonus points
          level: 1,
          streak: 0,
          unlockedBadges: ['badge-seedling'] // Initial badge
        });
        
        logCustomEvent('signup_success', { language: lang });
        navigate('/dashboard');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to sign up.');
      logCustomEvent('signup_failed', { error: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[85vh] flex justify-center items-center py-12 px-4 overflow-hidden">
      {/* Floating background graphics */}
      <div className="absolute right-[8%] top-[10%] w-[250px] h-[250px] rounded-full bg-primary/10 blur-3xl pointer-events-none float-anim" />
      <div className="absolute left-[8%] bottom-[10%] w-[200px] h-[200px] rounded-full bg-emerald-500/5 blur-3xl pointer-events-none float-anim" style={{ animationDelay: '-2s' }} />

      <div className="w-full max-w-md glass-panel rounded-[2.5rem] p-8 md:p-10 border border-white/5 shadow-glass space-y-8 bg-slate-900/40 relative z-10 hover:border-primary/20 transition-all duration-500">
        <div className="space-y-3">
          <span className="text-[10px] font-bold uppercase tracking-widest text-primary block">
            🌱 Join the Movement
          </span>
          <h1 className="text-4xl sm:text-5xl font-black tracking-tighter leading-[0.9] font-heading text-white">
            JOIN <br />
            <span className="text-stroke">CARBONLY.</span>
          </h1>
          <p className="text-xs text-muted-foreground font-medium">Start your carbon reduction journey today</p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-2xl p-4 flex items-center gap-2.5">
            <ShieldAlert size={18} className="flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSignup} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="name" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">
              Full Name
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-muted-foreground">
                <User size={16} />
              </span>
              <input
                id="name"
                type="text"
                required
                className="w-full bg-white/5 border border-white/5 focus:border-primary/50 focus:ring-primary/20 rounded-2xl pl-11 pr-4 py-3 text-sm placeholder-muted-foreground focus:outline-none focus:ring-2 text-foreground transition-all shadow-inner"
                placeholder="John Doe"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="email" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-muted-foreground">
                <Mail size={16} />
              </span>
              <input
                id="email"
                type="email"
                required
                className="w-full bg-white/5 border border-white/5 focus:border-primary/50 focus:ring-primary/20 rounded-2xl pl-11 pr-4 py-3 text-sm placeholder-muted-foreground focus:outline-none focus:ring-2 text-foreground transition-all shadow-inner"
                placeholder="your@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="password" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-muted-foreground">
                <Lock size={16} />
              </span>
              <input
                id="password"
                type="password"
                required
                className="w-full bg-white/5 border border-white/5 focus:border-primary/50 focus:ring-primary/20 rounded-2xl pl-11 pr-4 py-3 text-sm placeholder-muted-foreground focus:outline-none focus:ring-2 text-foreground transition-all shadow-inner"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <div className="space-y-2">
            <label htmlFor="lang" className="text-[10px] font-bold text-muted-foreground uppercase tracking-widest block">
              Preferred Language (for AI Coach)
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-muted-foreground">
                <Globe size={16} />
              </span>
              <select
                id="lang"
                className="w-full bg-slate-900 border border-white/5 focus:border-primary/50 focus:ring-primary/20 rounded-2xl pl-11 pr-10 py-3 text-sm focus:outline-none focus:ring-2 text-foreground transition-all appearance-none cursor-pointer"
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                disabled={loading}
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-muted-foreground">
                <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
                  <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="sohub-pill-btn w-full text-white flex justify-between items-center group py-1.5 pr-1.5 pl-6"
              disabled={loading}
            >
              <span className="font-bold text-xs uppercase tracking-wider">{loading ? 'Creating...' : 'Create Account'}</span>
              <span className="sohub-pill-btn-icon text-white bg-slate-950/40">
                <UserPlus size={16} />
              </span>
            </button>
          </div>
        </form>

        <p className="text-center text-xs text-muted-foreground pt-2">
          Already have an account?{' '}
          <Link to="/login" className="text-primary hover:underline font-semibold transition-all">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

