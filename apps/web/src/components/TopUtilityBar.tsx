// ===========================================
// Top Utility Bar Component
// ===========================================

import { useState } from 'react';
import { Menu, Bell, HelpCircle, Plus, Settings, User } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { Button } from './ui/button';

interface TopUtilityBarProps {
  onMenuClick?: () => void;
}

function TopUtilityBar({ onMenuClick }: TopUtilityBarProps) {
  const { user } = useAuthStore();
  const [balance, setBalance] = useState<number>(0);

  // Mock balance for now
  // In real implementation, this would come from API
  
  return (
    <header className="sticky top-0 z-30 bg-app-bg border-b border-card-border">
      <div className="flex items-center justify-between h-16 px-4">
        {/* Left Side */}
        <div className="flex items-center gap-4">
          {/* Mobile Menu Button */}
          <button
            onClick={onMenuClick}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors md:hidden"
          >
            <Menu className="w-5 h-5 text-muted-text" />
          </button>

          {/* Balance Chip */}
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-card-bg rounded-full border border-card-border">
            <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
              <span className="text-white text-xs">$</span>
            </div>
            <span className="text-sm font-medium text-body-text">${balance.toFixed(2)}</span>
          </div>

          {/* Add Funds Button */}
          <Button
            variant="outline"
            size="sm"
            className="hidden sm:flex gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Add Funds</span>
          </Button>
        </div>

        {/* Right Side */}
        <div className="flex items-center gap-2">
          {/* Notification Button */}
          <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors relative">
            <Bell className="w-5 h-5 text-muted-text" />
            <span className="absolute top-1 right-1 w-3 h-3 bg-danger rounded-full" />
          </button>

          {/* Help Button */}
          <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
            <HelpCircle className="w-5 h-5 text-muted-text" />
          </button>

          {/* Settings Button */}
          <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
            <Settings className="w-5 h-5 text-muted-text" />
          </button>

          {/* User Profile Button */}
          {user && (
            <button className="p-2 rounded-lg hover:bg-gray-100 transition-colors">
              <User className="w-5 h-5 text-muted-text" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

export default TopUtilityBar;
