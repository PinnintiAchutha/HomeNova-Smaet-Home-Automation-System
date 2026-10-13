import React from 'react';
import {
  Zap,
  Play,
  Clock,
  History,
  Edit,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Sliders
} from 'lucide-react';

export default function AutomationCard({
  automation,
  onToggleEnabled,
  onExecute,
  onViewHistory,
  onEdit,
  onDelete
}) {
  const formatTrigger = () => {
    const t = automation.trigger_type;
    const cfg = automation.trigger_config || {};
    if (t === 'schedule') return `Every day at ${cfg.time || '00:00'}`;
    if (t === 'motion_detected') return `When motion is detected`;
    if (t === 'door_opened') return `When door or window opens`;
    if (t === 'temperature_threshold') return `When temperature ${cfg.operator || '>'} ${cfg.value || 25}°C`;
    if (t === 'device_state') return `When device turns ${cfg.state || 'on'}`;
    return 'Manual Trigger';
  };

  const formatAction = () => {
    const a = automation.action_type;
    const cfg = automation.action_config || {};
    if (a === 'turn_on') return 'Turn ON target device(s)';
    if (a === 'turn_off') return 'Turn OFF target device(s)';
    if (a === 'set_brightness') return `Set brightness to ${cfg.brightness || 100}%`;
    if (a === 'set_temperature') return `Set thermostat to ${cfg.temperature || 21}°C`;
    if (a === 'security_alert') return `Raise security alert`;
    if (a === 'notify') return `Send notification`;
    return a;
  };

  return (
    <div
      className="card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        opacity: automation.is_enabled ? 1 : 0.75,
        borderColor: automation.is_enabled ? 'var(--border)' : 'var(--border-light)'
      }}
    >
      <div>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 42,
                height: 42,
                borderRadius: 'var(--radius-md)',
                background: automation.is_enabled ? 'var(--accent-green-light)' : 'var(--surface-alt)',
                color: automation.is_enabled ? 'var(--accent-green)' : 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <Zap size={22} />
            </div>

            <div>
              <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--primary-dark)' }}>
                {automation.name}
              </h3>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                {automation.description || 'Custom Automation Rule'}
              </div>
            </div>
          </div>

          <label className="toggle-switch">
            <input
              type="checkbox"
              checked={automation.is_enabled}
              onChange={(e) => onToggleEnabled(automation.id, e.target.checked)}
            />
            <span className="toggle-slider" />
          </label>
        </div>

        {/* Trigger & Action Details */}
        <div
          style={{
            background: 'var(--surface-alt)',
            borderRadius: 'var(--radius-md)',
            padding: '12px 14px',
            margin: '12px 0',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            fontSize: '0.82rem'
          }}
        >
          <div>
            <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Trigger: </span>
            <span style={{ color: 'var(--primary-dark)', fontWeight: 500 }}>{formatTrigger()}</span>
          </div>
          <div>
            <span style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>Action: </span>
            <span style={{ color: 'var(--accent-green)', fontWeight: 600 }}>{formatAction()}</span>
          </div>
        </div>

        {/* Last execution info */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          <Clock size={13} />
          <span>
            {automation.last_triggered_at
              ? `Last executed ${new Date(automation.last_triggered_at).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`
              : 'Never executed'}
          </span>
        </div>
      </div>

      {/* Footer Actions */}
      <div
        style={{
          borderTop: '1px solid var(--border-light)',
          paddingTop: 14,
          marginTop: 16,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => onViewHistory(automation)}
            title="View Execution History"
          >
            <History size={14} /> History
          </button>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => onEdit(automation)}
            title="Edit rule"
          >
            <Edit size={14} />
          </button>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => onDelete(automation)}
            title="Delete rule"
            style={{ color: 'var(--status-error)' }}
          >
            <Trash2 size={14} />
          </button>
        </div>

        <button
          className="btn btn-primary btn-sm"
          onClick={() => onExecute(automation.id)}
          title="Execute this automation rule now"
        >
          <Play size={13} /> Run Now
        </button>
      </div>
    </div>
  );
}
