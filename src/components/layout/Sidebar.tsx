import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { LayoutDashboard, Calculator, MessageSquare, Target, User, X } from 'lucide-react';
import { motion } from 'framer-motion';
import { Logo } from './Logo';

interface SidebarProps {
  isOpen: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const location = useLocation();
  const links = [
    { to: '/dashboard', label: 'dashboard', icon: LayoutDashboard },
    { to: '/calculator', label: 'carbon calculator', icon: Calculator },
    { to: '/coach', label: 'ai carbon coach', icon: MessageSquare },
    { to: '/goals', label: 'goals & challenges', icon: Target },
    { to: '/profile', label: 'profile & badges', icon: User },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-[45] bg-black/60 md:hidden backdrop-blur-sm"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 bg-card md:bg-transparent border-r border-border md:border-r-0 backdrop-blur-md md:backdrop-blur-none transform transition-all duration-300 ease-in-out ${
          isOpen ? 'translate-x-0 w-64 opacity-100' : '-translate-x-full w-64 md:w-0 md:opacity-0 md:pointer-events-none md:overflow-hidden'
        }`}
        aria-label="Sidebar navigation"
      >
        <div className="h-full w-64 flex flex-col justify-between p-4 pt-6 md:pt-6">
          <div>
            {/* Mobile Sidebar Header */}
            <div className="flex items-center justify-between mb-6 pb-4 border-b border-border md:hidden">
              <div className="flex items-center gap-2.5">
                <Logo className="w-6 h-6" />
                <span className="text-xl font-black tracking-tighter font-heading lowercase text-heading">
                  carbonly.
                </span>
              </div>
              {onClose && (
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-full hover:bg-surface text-muted-foreground hover:text-heading transition-colors"
                  aria-label="Close menu"
                >
                  <X size={18} />
                </button>
              )}
            </div>

            <nav className="space-y-1.5">
              {links.map((link) => {
                const Icon = link.icon;
                const isActive = location.pathname.startsWith(link.to);
                
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    onClick={onClose}
                    className={`group relative flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 text-xs font-heading font-bold lowercase tracking-wide focus:outline-none select-none ${
                      isActive ? 'sidebar-link-active' : 'text-text hover:bg-surface/50'
                    }`}
                  >
                    {/* Floating active background capsule */}
                    {isActive && (
                      <motion.span
                        layoutId="sidebar-active-bg"
                        className="absolute inset-0 rounded-xl shadow-glass -z-10 border border-border sidebar-active-bg-capsule"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                    
                    {/* Icon with active highlight */}
                    <Icon 
                      size={16} 
                      className={`sidebar-icon transition-all duration-300 ${
                        isActive 
                          ? '' 
                          : 'text-muted-foreground group-hover:text-heading group-hover:scale-110 group-hover:rotate-3'
                      }`} 
                    />
                    
                    {/* Text label with hover translation */}
                    <span className={`relative transition-all duration-300 ${
                      isActive 
                        ? 'text-card' 
                        : 'text-text group-hover:text-heading group-hover:translate-x-1'
                    }`}>
                      {link.label}
                    </span>

                    {/* Active dot indicator */}
                    {isActive && (
                      <span className="absolute right-4 w-1.5 h-1.5 rounded-full bg-primary animate-pulse shadow-[0_0_8px_var(--primary)]" />
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Environmental quote at the bottom */}
          <div className="relative overflow-hidden bg-surface/50 border border-border rounded-2xl p-4 text-xs text-text text-center select-none">
            <span className="block font-heading font-black text-primary uppercase tracking-widest text-[9px] mb-1.5">
              🌱 daily tip
            </span>
            <p className="font-medium italic leading-relaxed text-muted-foreground">
              "The greatest threat to our planet is the belief that someone else will save it."
            </p>
          </div>
        </div>
      </aside>
    </>
  );
};
