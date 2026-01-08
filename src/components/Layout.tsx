import React, { useState, useEffect } from 'react';
import { useAuth } from '@neximine/shared';
import { 
  MonitorPlay, 
  Users, 
  LogOut, 
  Moon, 
  Sun,
  Clock,
  PenTool
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  currentPage: string;
  onNavigate: (page: string) => void;
}

export const Layout: React.FC<LayoutProps> = ({ children, currentPage, onNavigate }) => {
  const { logout, userConfig, updateUserConfig, expirationDate } = useAuth();
  const [timeLeft, setTimeLeft] = useState<{days: number, hours: number, minutes: number} | null>(null);

  const toggleTheme = () => {
    updateUserConfig({ theme: userConfig.theme === 'dark' ? 'light' : 'dark' });
  };

  useEffect(() => {
    if (!expirationDate) return;

    const calculateTimeLeft = () => {
      const now = new Date();
      const expiry = new Date(expirationDate);
      const diff = expiry.getTime() - now.getTime();

      if (diff <= 0) {
        setTimeLeft(null); 
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

      setTimeLeft({ days, hours, minutes });
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 60000);
    return () => clearInterval(timer);
  }, [expirationDate]);

  const NavItem = ({ id, label, icon: Icon, activeClass, inactiveClass }: any) => (
    <button
      onClick={() => onNavigate(id)}
      className={`w-full group flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
        currentPage === id 
          ? activeClass 
          : inactiveClass
      }`}
    >
      <Icon size={20} className={currentPage === id ? 'animate-pulse' : 'group-hover:scale-110 transition-transform'} />
      <span className="font-medium">{label}</span>
      {currentPage === id && (
        <div className="ml-auto w-1.5 h-1.5 rounded-full bg-current"></div>
      )}
    </button>
  );

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-slate-950 text-gray-900 dark:text-slate-100 overflow-hidden font-sans">
      <aside className="w-72 bg-white dark:bg-slate-900 border-r border-gray-200 dark:border-slate-800 flex flex-col shadow-xl z-20 transition-colors duration-200">
        <div className="p-8 pb-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-brand-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/30">
             <span className="text-white font-bold text-xl">N</span>
          </div>
          <div>
            <h1 className="font-bold text-xl tracking-tight leading-none text-slate-900 dark:text-white">Neximine</h1>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium tracking-wide">AI STUDIO</p>
          </div>
        </div>

        <nav className="flex-1 px-4 space-y-1 mt-4">
          <div className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider px-4 mb-3 mt-2">Menu</div>
          
          <NavItem 
            id="studio" 
            label="Studio Workspace" 
            icon={MonitorPlay}
            activeClass="bg-brand-50 dark:bg-brand-500/10 text-brand-600 dark:text-brand-400 border border-brand-100 dark:border-brand-500/20"
            inactiveClass="text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200"
          />
          
          <NavItem 
            id="creator" 
            label="Content Creator" 
            icon={PenTool}
            activeClass="bg-pink-50 dark:bg-pink-500/10 text-pink-600 dark:text-pink-400 border border-pink-100 dark:border-pink-500/20"
            inactiveClass="text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200"
          />
          
          <NavItem 
            id="social" 
            label="Support Hub" 
            icon={Users}
            activeClass="bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-100 dark:border-blue-500/20"
            inactiveClass="text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:text-slate-900 dark:hover:text-slate-200"
          />
        </nav>

        <div className="p-4 space-y-2">
           {timeLeft && (
             <div className="mb-2 px-4 py-3 bg-brand-50 dark:bg-brand-900/10 rounded-xl border border-brand-100 dark:border-brand-500/20">
               <div className="flex items-center gap-2 text-brand-700 dark:text-brand-300 mb-1">
                 <Clock size={16} />
                 <span className="text-xs font-bold uppercase tracking-wider">Time Remaining</span>
               </div>
               <div className="flex items-baseline gap-1">
                 <span className="font-bold text-lg text-brand-600 dark:text-brand-400">{timeLeft.days}</span>
                 <span className="text-xs text-slate-500 dark:text-slate-400">d</span>
                 
                 <span className="font-bold text-lg text-brand-600 dark:text-brand-400 ml-1">{timeLeft.hours}</span>
                 <span className="text-xs text-slate-500 dark:text-slate-400">h</span>
                 
                 <span className="font-bold text-lg text-brand-600 dark:text-brand-400 ml-1">{timeLeft.minutes}</span>
                 <span className="text-xs text-slate-500 dark:text-slate-400">m</span>
               </div>
               <p className="text-[10px] text-slate-400 mt-1">
                 Expires: {new Date(expirationDate!).toLocaleDateString()}
               </p>
             </div>
           )}

           <div className="border-t border-gray-100 dark:border-slate-800 pt-2 space-y-2">
            <button
              onClick={toggleTheme}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-400 transition-all border border-transparent hover:border-slate-200 dark:hover:border-slate-700"
            >
              {userConfig.theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
              <span className="font-medium text-sm">{userConfig.theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            </button>

            <button
              onClick={logout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-50 dark:hover:bg-red-900/10 text-slate-600 dark:text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-all border border-transparent hover:border-red-100 dark:hover:border-red-900/20"
            >
              <LogOut size={18} />
              <span className="font-medium text-sm">Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-auto bg-gray-50 dark:bg-slate-950 p-6 lg:p-10 transition-colors duration-200 relative">
        <div className="max-w-7xl mx-auto h-full flex flex-col relative z-10">
          {children}
        </div>
        <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-brand-500/5 to-transparent pointer-events-none dark:from-brand-500/10"></div>
      </main>
    </div>
  );
};