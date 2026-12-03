import React from 'react';
import { Compass, MapPin, BookOpen } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export const BottomNav: React.FC = () => {
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/' && location.pathname === '/') return true;
    if (path !== '/' && location.pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white dark:bg-gray-900 border-t border-gray-200 dark:border-gray-800 pb-safe z-[2000] lg:hidden shadow-[0_-2px_10px_rgba(0,0,0,0.05)]">
      <div className="flex justify-around items-center h-16">
        <Link 
          to="/" 
          className={`flex flex-col items-center gap-1 transition-colors ${
            (location.pathname === '/' || location.pathname === '/restaurants') && !location.search.includes('view=poll') ? 'text-blue-600 dark:text-orange-500' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
          }`}
        >
          <MapPin className="w-5 h-5" />
          <span className="text-[10px] font-medium uppercase tracking-wider">Map</span>
        </Link>
        <Link 
          to="/?view=poll" 
          className={`flex flex-col items-center gap-1 transition-colors relative ${
            location.search.includes('view=poll') || location.pathname.startsWith('/match') || location.pathname.startsWith('/poll') ? 'text-blue-600 dark:text-orange-500 font-bold' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
          }`}
        >
          <div className="relative">
            <span className="text-lg leading-none">🔥</span>
            <span className="absolute -top-1 -right-2 px-1 py-0.2 bg-gradient-to-r from-amber-500 to-rose-500 text-white text-[8px] font-black rounded-full uppercase tracking-wider shadow-sm animate-pulse">
              HOT
            </span>
          </div>
          <span className="text-[10px] font-medium uppercase tracking-wider">Match</span>
        </Link>
        <Link 
          to="/guide" 
          aria-current={location.pathname.startsWith('/guide') ? 'page' : undefined}
          className={`flex flex-col items-center gap-1 transition-colors ${
            location.pathname.startsWith('/guide') ? 'text-blue-600 dark:text-orange-500' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
          }`}
        >
          <Compass className="w-5 h-5" />
          <span className="text-[10px] font-medium uppercase tracking-wider">Guides</span>
        </Link>
        <Link 
          to="/blog" 
          className={`flex flex-col items-center gap-1 transition-colors ${
            isActive('/blog') ? 'text-blue-600 dark:text-orange-500' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
          }`}
        >
          <BookOpen className="w-5 h-5" />
          <span className="text-[10px] font-medium uppercase tracking-wider">Blog</span>
        </Link>
      </div>
    </nav>
  );
};
