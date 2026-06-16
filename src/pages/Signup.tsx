import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { firebaseAuth, GoogleAuthProvider } from '@/lib/firebase';
import { useAppStore } from '@/store/useAppStore';
import { logCustomEvent } from '@/services/analyticsGa';
import { UserPlus, User, Mail, Lock, ShieldAlert } from 'lucide-react';
import { Logo } from '@/components/layout/Logo';

export const Signup: React.FC = () => {
  const navigate = useNavigate();
  const setUser = useAppStore((state) => state.setUser);
  
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const lang = 'en';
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

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError('');
    try {
      const provider = new GoogleAuthProvider();
      const result = await firebaseAuth.signInWithPopup(provider);
      if (result && result.user) {
        // Initialize user profile in Zustand with default points and seedling badge
        setUser({
          uid: result.user.uid,
          email: result.user.email,
          displayName: result.user.displayName || 'Google Eco Hero',
          language: lang,
          greenPoints: 50, // Starter bonus points
          level: 1,
          streak: 0,
          unlockedBadges: ['badge-seedling'] // Initial badge
        });
        
        logCustomEvent('signup_success', { language: lang, method: 'google' });
        navigate('/dashboard');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Google Auth failed.');
      logCustomEvent('signup_failed', { method: 'google', error: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[85vh] flex justify-center items-center py-12 px-4 overflow-hidden">
      {/* ── LAYER 2: Giant dark brand word ── */}
      <div className="absolute inset-x-0 top-[12%] flex items-start justify-center pointer-events-none select-none overflow-hidden z-0">
        <span
          className="font-heading font-black lowercase leading-none whitespace-nowrap text-heading opacity-[0.06]"
          style={{ fontSize: 'clamp(120px, 22vw, 360px)', letterSpacing: '-0.05em' }}
        >
          carbonly
        </span>
      </div>

      {/* ── LAYER 1: Logo — floating background ── */}
      <div className="absolute right-[5%] md:right-[15%] top-[8%] pointer-events-none z-0">
        <div className="float-anim pointer-events-auto transition-transform duration-500 hover:scale-105">
          <Logo
            className="w-[120px] h-[120px] sm:w-[280px] sm:h-[280px] md:w-[450px] md:h-[450px] drop-shadow-[0_20px_50px_rgba(126,217,87,0.18)] opacity-15 sm:opacity-40 md:opacity-75"
          />
        </div>
      </div>

      {/* Floating background graphics */}
      <div className="absolute left-[5%] top-[20%] w-[250px] h-[250px] rounded-full bg-primary/10 blur-3xl pointer-events-none float-anim" style={{ animationDelay: '-1s' }} />
      <div className="absolute right-[5%] bottom-[10%] w-[300px] h-[300px] rounded-full bg-accent/10 blur-3xl pointer-events-none float-anim" style={{ animationDelay: '-4s' }} />

      <div className="w-full max-w-md glass-panel rounded-[2.5rem] p-5 sm:p-8 md:p-10 shadow-glass space-y-8 relative z-10 hover:border-primary/20 transition-all duration-500">
        <div className="space-y-3">
          <span className="text-[10px] font-bold uppercase tracking-widest text-primary block">
            🌱 Join the Movement
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tighter leading-[0.9] font-heading text-heading">
            JOIN <br />
            <span className="text-stroke-dark">CARBONLY.</span>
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
                className="w-full bg-surface border border-border focus:border-primary/50 focus:ring-primary/20 rounded-2xl pl-11 pr-4 py-3 text-sm placeholder-muted-foreground focus:outline-none focus:ring-2 text-heading transition-all shadow-inner"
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
                className="w-full bg-surface border border-border focus:border-primary/50 focus:ring-primary/20 rounded-2xl pl-11 pr-4 py-3 text-sm placeholder-muted-foreground focus:outline-none focus:ring-2 text-heading transition-all shadow-inner"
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
                className="w-full bg-surface border border-border focus:border-primary/50 focus:ring-primary/20 rounded-2xl pl-11 pr-4 py-3 text-sm placeholder-muted-foreground focus:outline-none focus:ring-2 text-heading transition-all shadow-inner"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="sohub-pill-btn w-full text-white flex justify-between items-center group py-1.5 pr-1.5 pl-6"
              disabled={loading}
            >
              <span className="font-bold text-xs uppercase tracking-wider">{loading ? 'Creating...' : 'Create Account'}</span>
              <span className="sohub-pill-btn-icon text-white bg-white/20">
                <UserPlus size={16} />
              </span>
            </button>
          </div>
        </form>

        <div className="relative flex items-center justify-center my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-border"></div>
          </div>
          <span className="relative bg-card px-3 text-[10px] font-bold text-muted-foreground uppercase tracking-widest">
            Or continue with
          </span>
        </div>

        <button
          onClick={handleGoogleLogin}
          type="button"
          className="w-full bg-surface hover:bg-surface/80 text-heading border border-border hover:border-border font-semibold py-3 rounded-2xl transition-all flex items-center justify-center gap-2 text-xs uppercase tracking-wider"
          disabled={loading}
        >
          <svg className="w-4 h-4 mr-1" viewBox="0 0 24 24" fill="currentColor">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Google Account
        </button>

        <p className="text-center text-xs text-muted-foreground pt-4">
          Already have an account?{' '}
          <Link to="/login" className="text-primary hover:underline font-semibold transition-all">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

