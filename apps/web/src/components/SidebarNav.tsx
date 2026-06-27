// ===========================================
// Sidebar Navigation Component
// ===========================================

import { NavLink, useLocation } from 'react-router-dom';
import { useAuthStore } from '../stores/authStore';
import { SIDEBAR_NAV_ITEMS } from '@voice-screening/shared';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '../lib/utils';

interface SidebarNavProps {
  onClose?: () => void;
}

function SidebarNav({ onClose }: SidebarNavProps) {
  const { user } = useAuthStore();
  const location = useLocation();

  // Get user role for permission-based navigation
  const userRole = user?.role || 'operator';

  // Filter navigation items based on user role
  const getFilteredNavItems = () => {
    // For now, show all items to all users
    // In a real implementation, this would filter based on permissions
    return SIDEBAR_NAV_ITEMS;
  };

  const navItems = getFilteredNavItems();

  return (
    <div className="flex flex-col h-full">
      {/* Logo and Close Button */}
      <div className="flex items-center justify-between p-4 border-b border-card-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-lg">V</span>
          </div>
          <div className="hidden md:block">
            <div className="font-semibold text-heading-text">Voice AI</div>
            <div className="text-xs text-muted-text">Screening Platform</div>
          </div>
        </div>
        
        {/* Close button for mobile */}
        <button
          onClick={onClose}
          className="p-2 rounded-lg hover:bg-gray-100 transition-colors md:hidden"
        >
          <X className="w-5 h-5 text-muted-text" />
        </button>
      </div>

      {/* Navigation Groups */}
      <nav className="flex-1 p-4 space-y-6">
        {navItems.map((group) => (
          <div key={group.group} className="space-y-2">
            <h3 className="px-3 text-xs font-semibold text-muted-text uppercase tracking-wider">
              {group.group}
            </h3>
            <ul className="space-y-1">
              {group.items.map((item) => {
                const isActive = location.pathname.startsWith(item.path);
                
                return (
                  <li key={item.id}>
                    <NavLink
                      to={item.path}
                      onClick={onClose}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                        isActive
                          ? 'bg-selected-tab-bg text-primary font-semibold'
                          : 'text-body-text hover:bg-gray-50 hover:text-primary'
                      )}
                    >
                      {/* Icon placeholder - in real implementation, use proper icons */}
                      <div className="w-5 h-5 flex items-center justify-center">
                        <span className="text-lg">📋</span>
                      </div>
                      <span>{item.label}</span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* User Profile Section */}
      <div className="p-4 border-t border-card-border">
        {user && (
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
              <span className="text-white font-semibold text-sm">
                {user.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium text-body-text truncate">{user.name}</div>
              <div className="text-xs text-muted-text truncate">{user.email}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default SidebarNav;
