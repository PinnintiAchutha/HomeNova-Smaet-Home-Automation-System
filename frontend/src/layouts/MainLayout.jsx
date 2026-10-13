import React, { useState, useEffect, useCallback } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/common/Sidebar';
import Header from '../components/common/Header';
import { api } from '../services/api';

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dashboardSummary, setDashboardSummary] = useState(null);

  const fetchSummary = useCallback(async () => {
    try {
      const data = await api.getDashboardSummary();
      setDashboardSummary(data);
    } catch (e) {
      console.error('Error fetching dashboard summary:', e);
    }
  }, []);

  useEffect(() => {
    fetchSummary();
    const interval = setInterval(fetchSummary, 8000); // 8s polling for simulator updates
    return () => clearInterval(interval);
  }, [fetchSummary]);

  return (
    <div className="app-layout">
      <Sidebar
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className={`main-wrapper ${collapsed ? 'expanded' : ''}`}>
        <Header
          onToggleMobileNav={() => setMobileOpen(!mobileOpen)}
          dashboardSummary={dashboardSummary}
          onRefreshData={fetchSummary}
        />

        <main className="page-container">
          <Outlet context={{ dashboardSummary, refreshSummary: fetchSummary }} />
        </main>
      </div>
    </div>
  );
}
