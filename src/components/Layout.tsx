import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, CheckCircle2, MessageCircle, BarChart3, UserCircle2 } from 'lucide-react';
import clsx from 'clsx';
import { motion } from 'motion/react';

export default function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();

  const navItems = [
    { path: '/', icon: Home, label: 'Today' },
    { path: '/habits', icon: CheckCircle2, label: 'Habits' },
    { path: '/chat', icon: MessageCircle, label: 'Coach' },
    { path: '/stats', icon: BarChart3, label: 'Stats' },
    { path: '/profile', icon: UserCircle2, label: 'Profile' },
  ];

  return (
    <div className="flex flex-col h-screen bg-[#F2F2F7] max-w-md mx-auto overflow-hidden relative">
      <main className="flex-1 overflow-y-auto pb-24 scrollbar-hide">
        {children}
      </main>
      
      <nav className="fixed bottom-0 w-full max-w-md glass pb-6 pt-3 px-6 flex justify-between items-center z-50">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link 
              key={item.path} 
              to={item.path} 
              className="relative flex flex-col items-center gap-1 min-w-[60px]"
            >
              <div className="relative">
                <motion.div
                  initial={false}
                  animate={{ 
                    scale: isActive ? 1.1 : 1,
                    color: isActive ? '#007AFF' : '#8E8E93'
                  }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                >
                  <item.icon 
                    size={26} 
                    strokeWidth={isActive ? 2.5 : 2}
                    fill={isActive ? "currentColor" : "none"}
                    className={clsx(isActive ? "text-[#007AFF]" : "text-[#8E8E93]")}
                  />
                </motion.div>
              </div>
              <span className={clsx(
                "text-[10px] font-medium tracking-tight",
                isActive ? "text-[#007AFF]" : "text-[#8E8E93]"
              )}>
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
