
import React, { useState, useEffect } from 'react';
import { User } from '../types';

interface HeaderProps {
  user: User;
  onLogout: () => void;
  onProfileClick: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, onLogout, onProfileClick }) => {
  const [isAvatarVisible, setIsAvatarVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsAvatarVisible(true);
    }, 100); 

    return () => clearTimeout(timer);
  }, []);

  return (
    <header className="bg-white shadow-md p-4 sticky top-0 z-40">
      <div className="container mx-auto flex justify-between items-center">
        <div className="flex items-center gap-4">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-indigo-600" viewBox="0 0 20 20" fill="currentColor">
            <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
          </svg>
          <h1 className="text-xl font-bold text-gray-800">سیستم رزرو ناهار</h1>
        </div>
        <div className="flex items-center gap-4">
           <button onClick={onProfileClick} className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-100 transition-colors group">
            <div className="text-right">
              <div className="text-sm font-semibold text-gray-700">{user.name}</div>
              <div className="text-xs text-gray-500">{user.role}</div>
            </div>
             <div className={`relative w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center font-bold text-lg flex-shrink-0 transition-all duration-300 ease-out ${isAvatarVisible ? 'opacity-100' : 'opacity-0'} group-hover:ring-2 group-hover:ring-indigo-400 group-hover:ring-offset-2`}>
                {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.name} className="w-full h-full rounded-full object-cover" />
                ) : (
                    user.name.charAt(0)
                )}
            </div>
          </button>
          <button
            onClick={onLogout}
            className="p-2 border border-red-500 text-red-500 rounded-md bg-white hover:bg-red-50 text-sm font-semibold transition-colors"
          >
            خروج
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
