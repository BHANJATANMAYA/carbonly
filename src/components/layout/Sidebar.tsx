import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Calculator, MessageSquare, Target, User } from 'lucide-react';

interface SidebarProps {
  isOpen: boolean;
  onClose?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  const links = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/calculator', label: 'Carbon Calculator', icon: Calculator },
    { to: '/coach', label: 'AI Carbon Coach', icon: MessageSquare },
    { to: '/goals', label: 'Goals & Challenges', icon: Target },
    { to: '/profile', label: 'Profile & Badges', icon: User },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-30 bg-black/60 md:hidden backdrop-blur-sm"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-35 w-64 bg-slate-950/80 md:bg-transparent border-r border-white/5 md:border-r-0 transform transition-transform duration-300 ease-in-out md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
        aria-label="Sidebar navigation"
      >
        <div className="h-full flex flex-col justify-between p-4 pt-20 md:pt-6">
          <nav className="space-y-1">
            {links.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 text-sm font-medium ${
                      isActive
                        ? 'bg-primary text-primary-foreground shadow-neon-green'
                        : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'
                    }`
                  }
                >
                  <Icon size={18} />
                  <span>{link.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Environmental quote at the bottom */}
          <div className="bg-white/5 border border-white/5 rounded-2xl p-4 text-xs text-muted-foreground text-center">
            <span className="block font-semibold text-primary mb-1">🌱 Daily Green Tip</span>
            "The greatest threat to our planet is the belief that someone else will save it."
          </div>
        </div>
      </aside>
    </>
  );
};
