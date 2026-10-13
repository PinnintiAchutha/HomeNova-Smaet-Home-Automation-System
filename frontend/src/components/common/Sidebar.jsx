import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  Home,
  LayoutGrid,
  Cpu,
  Zap,
  Shield,
  Activity,
  Sliders,
  ChevronLeft,
  ChevronRight,
  Radio,
  Power
} from 'lucide-react';

const NAV_ITEMS = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/rooms', label: 'Rooms', icon: LayoutGrid },
  { path: '/devices', label: 'Devices', icon: Cpu },
  { path: '/automations', label: 'Automations', icon: Zap },
  { path: '/energy', label: 'Energy', icon: Power },
  { path: '/security', label: 'Security', icon: Shield },
  { path: '/activity', label: 'Activity', icon: Activity },
  { path: '/settings', label: 'Settings', icon: Sliders }
];

export default function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  return (
    <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
      <div className="sidebar-brand">
        <NavLink to="/" className="brand-link" onClick={() => setMobileOpen(false)}>
          <div className="brand-logo-icon">
            <Radio size={20} />
          </div>
          {!collapsed && (
            <div>
              <span className="brand-name">HomeNova</span>
              <span className="brand-badge">PRO</span>
            </div>
          )}
        </NavLink>

        <button
          className="sidebar-collapse-btn desktop-only"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/'}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setMobileOpen(false)}
              title={collapsed ? item.label : undefined}
            >
              <Icon size={20} style={{ flexShrink: 0 }} />
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        {!collapsed ? (
          <div className="status-pill-sidebar">
            <div className="pulse-dot" />
            <div>
              <div style={{ fontWeight: 600, color: 'var(--primary-dark)', fontSize: '0.8rem' }}>Simulation Engine</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.72rem' }}>Tick: Active (5s)</div>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <div className="pulse-dot" title="Simulation Engine Active" />
          </div>
        )}
      </div>
    </aside>
  );
}
