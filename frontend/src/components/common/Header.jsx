import React, { useState, useEffect, useRef } from 'react';
import { Bell, Menu, Shield, ShieldAlert, Check, Trash2, ExternalLink } from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';

export default function Header({ onToggleMobileNav, dashboardSummary, onRefreshData }) {
  const { showToast } = useToast();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const notifRef = useRef(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const loadNotifications = async () => {
    try {
      const data = await api.getNotifications();
      setNotifications(data || []);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, [dashboardSummary]);

  // Click outside to close notification menu
  useEffect(() => {
    const handleOutside = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  const handleMarkAllRead = async () => {
    try {
      await api.markAllNotificationsRead();
      loadNotifications();
      showToast('All notifications marked as read', 'success');
      if (onRefreshData) onRefreshData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleClearAll = async () => {
    try {
      await api.clearAllNotifications();
      setNotifications([]);
      showToast('Cleared notifications', 'info');
      if (onRefreshData) onRefreshData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleMarkSingleRead = async (id) => {
    try {
      await api.markNotificationRead(id);
      loadNotifications();
      if (onRefreshData) onRefreshData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const secMode = dashboardSummary?.security?.mode || 'disarmed';

  return (
    <header className="top-header">
      <div className="header-left">
        <button
          className="icon-btn mobile-nav-toggle"
          onClick={onToggleMobileNav}
          aria-label="Toggle navigation menu"
        >
          <Menu size={20} />
        </button>

        <div className="time-display">
          <div className="time-clock">
            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
          <div className="time-date">
            {currentTime.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
          </div>
        </div>

        <div className="header-badges">
          <span className={`badge ${secMode === 'disarmed' ? 'badge-gray' : 'badge-amber'}`}>
            {secMode === 'disarmed' ? <Shield size={14} /> : <ShieldAlert size={14} />}
            Security: {secMode.replace('_', ' ').toUpperCase()}
          </span>

          <span className="badge badge-green">
            <span className="pulse-dot" style={{ width: 6, height: 6 }} />
            Simulated IoT
          </span>
        </div>
      </div>

      <div className="header-right">
        {/* Notification Bell & Dropdown */}
        <div style={{ position: 'relative' }} ref={notifRef}>
          <button
            className="icon-btn"
            onClick={() => setShowNotifications(!showNotifications)}
            aria-label="View notifications"
          >
            <Bell size={19} />
            {unreadCount > 0 && (
              <span className="notification-badge">{unreadCount > 9 ? '9+' : unreadCount}</span>
            )}
          </button>

          {showNotifications && (
            <div
              style={{
                position: 'absolute',
                top: 48,
                right: 0,
                width: 360,
                background: 'var(--surface)',
                borderRadius: 'var(--radius-lg)',
                border: '1px solid var(--border)',
                boxShadow: 'var(--shadow-lg)',
                zIndex: 150,
                overflow: 'hidden'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '14px 18px',
                  borderBottom: '1px solid var(--border-light)',
                  background: 'var(--surface-alt)'
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--primary-dark)' }}>
                  Notifications ({unreadCount} unread)
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    onClick={handleMarkAllRead}
                    title="Mark all as read"
                    style={{ fontSize: '0.75rem', color: 'var(--accent-green)', fontWeight: 600 }}
                  >
                    Mark read
                  </button>
                  <button
                    onClick={handleClearAll}
                    title="Clear all"
                    style={{ fontSize: '0.75rem', color: 'var(--status-error)', fontWeight: 600 }}
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div style={{ maxHeight: 340, overflowY: 'auto' }}>
                {notifications.length === 0 ? (
                  <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    No notifications
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      style={{
                        padding: '12px 16px',
                        borderBottom: '1px solid var(--border-light)',
                        background: n.is_read ? 'transparent' : 'var(--accent-green-light)',
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 10,
                        transition: 'background var(--transition-fast)'
                      }}
                    >
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 600, fontSize: '0.86rem', color: 'var(--primary-dark)' }}>
                          {n.title}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginTop: 2 }}>
                          {n.message}
                        </div>
                        <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 4 }}>
                          {new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                      {!n.is_read && (
                        <button
                          onClick={() => handleMarkSingleRead(n.id)}
                          style={{
                            padding: 4,
                            borderRadius: 'var(--radius-sm)',
                            color: 'var(--accent-green)'
                          }}
                          title="Mark as read"
                        >
                          <Check size={16} />
                        </button>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Pill */}
        <div className="user-profile-pill">
          <div className="user-avatar">HN</div>
          <div className="user-name-text">Resident</div>
        </div>
      </div>
    </header>
  );
}
