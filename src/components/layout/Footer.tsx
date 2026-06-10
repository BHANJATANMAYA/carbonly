import React from 'react';
import { Mail } from 'lucide-react';
import { Logo } from './Logo';

export const Footer: React.FC = () => {
  const links = [
    {
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/tanmaya-bhanja/',
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
        </svg>
      ),
    },
    {
      label: 'X / Twitter',
      href: 'https://x.com/tanmayabhanja',
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
      ),
    },
    {
      label: 'GitHub',
      href: 'https://github.com/BHANJATANMAYA',
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
          <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
        </svg>
      ),
    },
    {
      label: 'Email',
      href: 'mailto:tanmaybhanja@outlook.com',
      icon: <Mail className="w-4 h-4" />,
    },
  ];

  return (
    <footer className="w-full border-t border-border bg-background/80 backdrop-blur-sm">
      <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-6">
        {/* Brand */}
        <div className="flex items-center gap-2.5 select-none">
          <Logo className="w-5 h-5 opacity-70" />
          <span className="text-sm font-black tracking-tighter font-heading lowercase text-heading">
            carbonly.
          </span>
          <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-widest ml-1">
            by Tanmaya Bhanja
          </span>
        </div>

        {/* Social Links */}
        <div className="flex items-center gap-2">
          {links.map((link) => (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={link.label}
              className="group flex items-center gap-1.5 px-3 py-2 rounded-full border border-border bg-surface/50 text-muted-foreground hover:text-heading hover:bg-surface hover:border-primary/30 transition-all duration-200 hover:scale-105 active:scale-95"
              title={link.label}
            >
              {link.icon}
              <span className="hidden sm:inline text-[9px] font-bold uppercase tracking-widest">
                {link.label}
              </span>
            </a>
          ))}
        </div>

        {/* Copyright */}
        <p className="text-[10px] text-muted-foreground font-medium tracking-wide text-center sm:text-right">
          © {new Date().getFullYear()} carbonly. MIT License.
        </p>
      </div>
    </footer>
  );
};
