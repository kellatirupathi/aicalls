// ===========================================
// App Shell Component
// ===========================================

import { Outlet } from 'react-router-dom';
import { useUiStore } from '../stores/uiStore';
import SidebarNav from './SidebarNav';
import TopUtilityBar from './TopUtilityBar';

function AppShell() {
  const { sidebarOpen, toggleSidebar } = useUiStore();

  return (
    <div className="min-h-screen bg-app-bg">
      {/* Sidebar */}
      <div className={`fixed left-0 top-0 z-50 h-full bg-sidebar-bg border-r border-card-border transition-transform duration-300 ease-in-out md:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <SidebarNav onClose={toggleSidebar} />
      </div>

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-50 md:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Main Content Area */}
      <div className="md:pl-60">
        {/* Top Utility Bar */}
        <TopUtilityBar onMenuClick={toggleSidebar} />

        {/* Page Content */}
        <main className="p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AppShell;
