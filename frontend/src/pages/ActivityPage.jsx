import React, { useState, useEffect } from 'react';
import {
  Activity,
  Cpu,
  Zap,
  Shield,
  LayoutGrid,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Info,
  Filter
} from 'lucide-react';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

const EVENT_TYPE_OPTIONS = [
  { value: '', label: 'All Event Types' },
  { value: 'device_control', label: 'Device Controls' },
  { value: 'device_lifecycle', label: 'Device Lifecycle (Add/Delete)' },
  { value: 'automation_run', label: 'Automation Rules' },
  { value: 'security_alert', label: 'Security Alerts' },
  { value: 'security_change', label: 'Security Mode Changes' },
  { value: 'room_change', label: 'Room Changes' },
  { value: 'system', label: 'System & Configuration' }
];

export default function ActivityPage() {
  const { showToast } = useToast();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [eventTypeFilter, setEventTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const loadLogs = async () => {
    try {
      const data = await api.getActivityLogs({
        event_type: eventTypeFilter || undefined,
        status: statusFilter || undefined
      });
      setLogs(data || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
    const interval = setInterval(loadLogs, 8000);
    return () => clearInterval(interval);
  }, [eventTypeFilter, statusFilter]);

  if (loading && logs.length === 0) return <LoadingState message="Loading activity audit trail..." />;

  const getEventIcon = (type) => {
    if (type.includes('device')) return Cpu;
    if (type.includes('automation')) return Zap;
    if (type.includes('security')) return Shield;
    if (type.includes('room')) return LayoutGrid;
    return Activity;
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">System Activity Log</h1>
          <p className="page-subtitle">
            Auditable timeline of physical state mutations, sensor changes, and automated triggers
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <Filter size={15} color="var(--text-secondary)" />
            <select
              className="form-control"
              style={{ width: 'auto', padding: '6px 12px', fontSize: '0.84rem' }}
              value={eventTypeFilter}
              onChange={(e) => setEventTypeFilter(e.target.value)}
            >
              {EVENT_TYPE_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <select
            className="form-control"
            style={{ width: 'auto', padding: '6px 12px', fontSize: '0.84rem' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="success">Success</option>
            <option value="warning">Warning</option>
            <option value="error">Error</option>
            <option value="info">Info</option>
          </select>
        </div>
      </div>

      {logs.length === 0 ? (
        <EmptyState
          title="No activity events found"
          description="Try removing filters or interacting with your smart home devices to generate events."
        />
      ) : (
        <div className="card">
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            {logs.map((log, index) => {
              const Icon = getEventIcon(log.event_type);
              const isLast = index === logs.length - 1;

              let badgeStyle = { background: 'var(--accent-green-light)', color: 'var(--accent-green)' };
              if (log.status === 'warning') badgeStyle = { background: 'var(--status-warning-bg)', color: 'var(--status-warning)' };
              if (log.status === 'error') badgeStyle = { background: 'var(--status-error-bg)', color: 'var(--status-error)' };

              return (
                <div
                  key={log.id}
                  style={{
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 16,
                    padding: '16px 0',
                    borderBottom: isLast ? 'none' : '1px solid var(--border-light)'
                  }}
                >
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 'var(--radius-md)',
                      background: 'var(--surface-alt)',
                      color: 'var(--primary-dark)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                      marginTop: 2
                    }}
                  >
                    <Icon size={18} />
                  </div>

                  <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--primary-dark)' }}>
                          {log.description}
                        </span>
                        <span className="badge" style={{ ...badgeStyle, fontSize: '0.72rem' }}>
                          {log.status.toUpperCase()}
                        </span>
                      </div>

                      <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        {new Date(log.timestamp).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          second: '2-digit'
                        })}
                      </span>
                    </div>

                    <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)', marginTop: 4 }}>
                      Event Category: <code style={{ background: 'var(--surface-alt)', padding: '2px 6px', borderRadius: 4 }}>{log.event_type}</code>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
