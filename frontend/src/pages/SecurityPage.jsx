import React, { useState, useEffect } from 'react';
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  DoorOpen,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Lock,
  Unlock,
  Radio,
  Filter,
  Info
} from 'lucide-react';
import StatCard from '../components/common/StatCard';
import LoadingState from '../components/common/LoadingState';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function SecurityPage() {
  const { showToast } = useToast();
  const [securityStatus, setSecurityStatus] = useState(null);
  const [events, setEvents] = useState([]);
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [severityFilter, setSeverityFilter] = useState('');

  const loadData = async () => {
    try {
      const [secStatus, secEvents, devList] = await Promise.all([
        api.getSecurityStatus(),
        api.getSecurityEvents(severityFilter || undefined),
        api.getDevices()
      ]);
      setSecurityStatus(secStatus);
      setEvents(secEvents || []);
      setDevices(devList || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 6000);
    return () => clearInterval(interval);
  }, [severityFilter]);

  const handleSetMode = async (mode) => {
    try {
      if (mode === 'disarmed') {
        await api.disarmSecurity();
        showToast('Security system DISARMED', 'info');
      } else {
        await api.armSecurity(mode);
        showToast(`Security system armed to ${mode.replace('_', ' ').toUpperCase()}`, 'warning');
      }
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading && !securityStatus) return <LoadingState message="Connecting to security panel..." />;

  const currentMode = securityStatus?.mode || 'disarmed';
  const doorSensors = devices.filter((d) => d.type === 'door_sensor');
  const motionSensors = devices.filter((d) => d.type === 'motion_sensor');

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Home Security & Perimeter</h1>
          <p className="page-subtitle">
            Local simulated alarm partition, door/window contact supervision, and breach logs
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className={`btn ${currentMode === 'disarmed' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => handleSetMode('disarmed')}
          >
            <Unlock size={16} /> Disarm
          </button>
          <button
            className={`btn ${currentMode === 'armed_stay' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => handleSetMode('armed_stay')}
          >
            <Shield size={16} /> Arm Stay
          </button>
          <button
            className={`btn ${currentMode === 'armed_away' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => handleSetMode('armed_away')}
          >
            <Lock size={16} /> Arm Away
          </button>
        </div>
      </div>

      {/* Safety Notice */}
      <div
        style={{
          padding: '12px 18px',
          background: 'var(--accent-amber-light)',
          border: '1px solid rgba(213, 163, 74, 0.3)',
          borderRadius: 'var(--radius-md)',
          marginBottom: 24,
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          fontSize: '0.84rem',
          color: '#8A5D13'
        }}
      >
        <Info size={20} style={{ flexShrink: 0 }} />
        <span>
          <strong>Simulated Security Controller:</strong> Evaluates simulated contact and motion sensor triggers locally.
          Does not connect to external alarm monitoring or dispatch emergency first responders.
        </span>
      </div>

      {/* Security Status KPIs */}
      <div className="grid-summary" style={{ marginBottom: 28 }}>
        <StatCard
          title="Security State"
          value={currentMode.replace('_', ' ').toUpperCase()}
          subtext={currentMode === 'disarmed' ? 'Perimeter unmonitored' : 'Sensors active & armed'}
          icon={currentMode === 'disarmed' ? Shield : ShieldAlert}
          theme={currentMode === 'disarmed' ? 'dark' : 'amber'}
        />
        <StatCard
          title="Open Contacts"
          value={securityStatus.door_sensors_open || 0}
          subtext={`Out of ${securityStatus.total_door_sensors || 0} door/window sensors`}
          icon={DoorOpen}
          theme={securityStatus.door_sensors_open > 0 ? 'amber' : 'green'}
        />
        <StatCard
          title="Active Motion Zones"
          value={securityStatus.motion_sensors_active || 0}
          subtext={`Out of ${securityStatus.total_motion_sensors || 0} motion detectors`}
          icon={Activity}
          theme="dark"
        />
        <StatCard
          title="Recent Security Alerts"
          value={securityStatus.recent_alerts_count || 0}
          subtext="Recorded within past 24h"
          icon={AlertTriangle}
          theme={securityStatus.recent_alerts_count > 0 ? 'amber' : 'green'}
        />
      </div>

      {/* Sensor Matrices Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 24, marginBottom: 32 }}>
        {/* Contact Sensors */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <DoorOpen size={18} color="var(--accent-green)" /> Perimeter Contact Sensors
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {doorSensors.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No door sensors registered</div>
            ) : (
              doorSensors.map((d) => (
                <div
                  key={d.id}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--surface-alt)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--primary-dark)' }}>
                      {d.name}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      {d.room_name || 'General Zone'}
                    </div>
                  </div>

                  <span
                    className={`badge ${d.is_open ? 'badge-amber' : 'badge-green'}`}
                    style={{ fontSize: '0.76rem' }}
                  >
                    {d.is_open ? 'OPEN' : 'SECURE / CLOSED'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Motion Detectors */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Activity size={18} color="var(--accent-green)" /> Motion Detection Sensors
            </h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {motionSensors.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No motion sensors registered</div>
            ) : (
              motionSensors.map((d) => (
                <div
                  key={d.id}
                  style={{
                    padding: '12px 14px',
                    borderRadius: 'var(--radius-md)',
                    background: 'var(--surface-alt)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.9rem', color: 'var(--primary-dark)' }}>
                      {d.name}
                    </div>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
                      {d.room_name || 'General Zone'}
                    </div>
                  </div>

                  <span
                    className={`badge ${d.motion_detected ? 'badge-amber' : 'badge-gray'}`}
                    style={{ fontSize: '0.76rem' }}
                  >
                    {d.motion_detected ? 'MOTION DETECTED' : 'CLEAR'}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Security Incident History */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Security Incident History</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Filtered audit logs of arming transitions, sensor trips, and perimeter breaches
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Filter size={15} color="var(--text-secondary)" />
            <select
              className="form-control"
              style={{ width: 'auto', padding: '5px 10px', fontSize: '0.82rem' }}
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
            >
              <option value="">All Severities</option>
              <option value="critical">Critical Only</option>
              <option value="warning">Warning Only</option>
              <option value="info">Info Only</option>
            </select>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border-light)', textAlign: 'left', color: 'var(--text-secondary)' }}>
                <th style={{ padding: '8px 10px' }}>Timestamp</th>
                <th style={{ padding: '8px 10px' }}>Severity</th>
                <th style={{ padding: '8px 10px' }}>Security Mode</th>
                <th style={{ padding: '8px 10px' }}>Event Message</th>
              </tr>
            </thead>
            <tbody>
              {events.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ padding: '24px 10px', textAlign: 'center', color: 'var(--text-muted)' }}>
                    No security events recorded matching criteria
                  </td>
                </tr>
              ) : (
                events.map((e) => (
                  <tr key={e.id} style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 10px', color: 'var(--text-secondary)' }}>
                      {new Date(e.timestamp).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit'
                      })}
                    </td>
                    <td style={{ padding: '10px 10px' }}>
                      <span
                        className={`badge ${
                          e.severity === 'critical'
                            ? 'badge-amber'
                            : e.severity === 'warning'
                            ? 'badge-amber'
                            : 'badge-gray'
                        }`}
                        style={{
                          background:
                            e.severity === 'critical'
                              ? 'var(--status-error-bg)'
                              : e.severity === 'warning'
                              ? 'var(--status-warning-bg)'
                              : 'var(--surface-alt)',
                          color:
                            e.severity === 'critical'
                              ? 'var(--status-error)'
                              : e.severity === 'warning'
                              ? 'var(--status-warning)'
                              : 'var(--text-secondary)'
                        }}
                      >
                        {e.severity.toUpperCase()}
                      </span>
                    </td>
                    <td style={{ padding: '10px 10px', fontWeight: 600 }}>
                      {e.security_mode_at_time.toUpperCase()}
                    </td>
                    <td style={{ padding: '10px 10px', color: 'var(--primary-dark)', fontWeight: 500 }}>
                      {e.message}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
