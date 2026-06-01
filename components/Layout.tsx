import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { UserRole } from '../types';
import { Home, PlusCircle, MessageSquare, User, Briefcase, Leaf, Bell, X, Radio } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, notifications, markNotificationsAsRead } = useAppContext();
  const location = useLocation();
  const [showNotifications, setShowNotifications] = useState(false);

  if (!user) {
    return <div className="h-full bg-white overflow-y-auto">{children}</div>;
  }

  const isFarmer = user.role === UserRole.FARMER;
  const isActive = (path: string) => location.pathname === path;
  
  const unreadCount = notifications.filter(n => !n.isRead).length;

  const toggleNotifications = () => {
    if (!showNotifications) {
      setShowNotifications(true);
      markNotificationsAsRead();
    } else {
      setShowNotifications(false);
    }
  };

  const NavItem = ({ to, icon: Icon, label }: { to: string, icon: any, label: string }) => (
    <Link 
      to={to} 
      className={`flex flex-col items-center justify-center w-full py-2 transition-colors ${
        isActive(to) ? 'text-agri-600' : 'text-gray-400 hover:text-agri-500'
      }`}
    >
      <Icon className={`w-6 h-6 mb-1 ${isActive(to) ? 'fill-current' : ''}`} />
      <span className="text-[10px] font-medium">{label}</span>
    </Link>
  );

  return (
    <div className="h-[100dvh] bg-gray-50 flex flex-col font-sans overflow-hidden w-full relative">
      {/* Top Bar */}
      <nav className="bg-agri-700 text-white shadow-lg z-40 h-14 flex-shrink-0 w-full">
        <div className="max-w-md mx-auto px-4 h-full">
          <div className="flex items-center justify-between h-full">
            <div className="flex items-center">
              <Leaf className="h-5 w-5 text-white mr-2" />
              <span className="font-bold text-lg tracking-tight">AgriX</span>
            </div>
            
            <div className="flex items-center gap-3">
               <div className="relative cursor-pointer" onClick={toggleNotifications}>
                  <Bell className="h-6 w-6 text-agri-100 hover:text-white transition" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full font-bold">
                      {unreadCount}
                    </span>
                  )}
               </div>
               <div className="text-sm bg-agri-800 px-3 py-1 rounded-full border border-agri-600">
                  {user.role}
               </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Notifications Dropdown */}
      {showNotifications && (
        <div className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm" onClick={() => setShowNotifications(false)}>
           <div 
             className="absolute top-16 right-4 max-w-xs w-full bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden animate-in fade-in slide-in-from-top-4"
             onClick={e => e.stopPropagation()}
           >
             <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50">
               <h3 className="font-bold text-gray-800">Notifications</h3>
               <button onClick={() => setShowNotifications(false)}><X className="w-4 h-4 text-gray-500"/></button>
             </div>
             <div className="max-h-[300px] overflow-y-auto">
               {notifications.length === 0 ? (
                 <p className="p-4 text-center text-sm text-gray-500">No new notifications</p>
               ) : (
                 notifications.map(n => (
                   <div key={n.id} className="p-4 border-b border-gray-50 hover:bg-gray-50 transition relative">
                     {!n.isRead && <span className="absolute top-4 right-4 w-2 h-2 bg-agri-500 rounded-full"></span>}
                     <p className="text-sm text-gray-800 font-medium">{n.text}</p>
                     <span className="text-[10px] text-gray-400 mt-1 block">
                       {new Date(n.timestamp).toLocaleTimeString()}
                     </span>
                   </div>
                 ))
               )}
             </div>
           </div>
        </div>
      )}

      {/* Main Content - Independent Scroll */}
      <main className="flex-1 w-full max-w-md mx-auto overflow-y-auto scrollbar-hide relative bg-gray-50">
        <div className="pb-20 min-h-full">
          {children}
        </div>
      </main>

      {/* Bottom Navigation */}
      <div className="bg-white border-t border-gray-200 z-40 h-16 flex-shrink-0 w-full">
        <div className="max-w-md mx-auto h-full">
          <div className="flex justify-between items-center h-full px-2">
            <NavItem to="/home" icon={Home} label="Home" />
            <NavItem to="/live" icon={Radio} label="Live" />
            {isFarmer ? (
              <NavItem to="/post" icon={PlusCircle} label="Post" />
            ) : (
               <NavItem to="/market" icon={Briefcase} label="Bids" />
            )}
            <NavItem to="/inbox" icon={MessageSquare} label="Inbox" />
            <NavItem to="/profile" icon={User} label="Profile" />
          </div>
        </div>
      </div>
    </div>
  );
};