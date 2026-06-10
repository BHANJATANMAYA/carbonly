import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { motion, AnimatePresence } from 'framer-motion';
import { logPageView, initGA } from '@/services/analyticsGa';
import { useAppStore } from '@/store/useAppStore';

interface PageWrapperProps {
  children: React.ReactNode;
}

export const PageWrapper: React.FC<PageWrapperProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const user = useAppStore((state) => state.user);

  // Initialize GA once
  useEffect(() => {
    initGA();
  }, []);

  // Track page views on route changes
  useEffect(() => {
    logPageView(location.pathname);
  }, [location.pathname]);

  const isLanding = location.pathname === '/';

  return (
    <div className={`min-h-screen flex flex-col transition-colors duration-300 ${
      isLanding ? 'bg-[#edf2f5] text-slate-900' : 'bg-background text-foreground'
    }`}>
      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className={`flex-1 flex ${isLanding ? 'max-w-none w-full' : 'max-w-7xl w-full mx-auto'} relative`}>
        {user && <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />}
        
        {/* Main Content Area */}
        <main 
          id="main-content" 
          tabIndex={-1} 
          className="flex-1 p-4 md:p-6 overflow-y-auto focus:outline-none focus:ring-2 focus:ring-primary/20"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25, ease: 'easeInOut' }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};
