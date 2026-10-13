import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

export default function AutomationModal({ isOpen, onClose, onSave, automationToEdit, devices }) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [triggerType, setTriggerType] = useState('schedule');
  const [actionType, setActionType] = useState('turn_on');

  // Trigger configs
  const [scheduleTime, setScheduleTime] = useState('22:00');
  const [triggerDeviceId, setTriggerDeviceId] = useState('');
  const [tempOperator, setTempOperator] = useState('>');
  const [tempValue, setTempValue] = useState('25');

  // Action configs
  const [actionDeviceId, setActionDeviceId] = useState('');
  const [actionBrightness, setActionBrightness] = useState('80');
  const [actionTemp, setActionTemp] = useState('21');
  const [actionMessage, setActionMessage] = useState('Security condition detected by automation');

  const [error, setError] = useState('');

  useEffect(() => {
    if (automationToEdit) {
      setName(automationToEdit.name || '');
      setDescription(automationToEdit.description || '');
      setTriggerType(automationToEdit.trigger_type || 'schedule');
      setActionType(automationToEdit.action_type || 'turn_on');

      const tc = automationToEdit.trigger_config || {};
      if (tc.time) setScheduleTime(tc.time);
      if (tc.device_id) setTriggerDeviceId(String(tc.device_id));
      if (tc.operator) setTempOperator(tc.operator);
      if (tc.value !== undefined) setTempValue(String(tc.value));

      const ac = automationToEdit.action_config || {};
      if (ac.device_id) setActionDeviceId(String(ac.device_id));
      if (ac.device_ids && ac.device_ids.length > 0) setActionDeviceId(String(ac.device_ids[0]));
      if (ac.brightness !== undefined) setActionBrightness(String(ac.brightness));
      if (ac.temperature !== undefined) setActionTemp(String(ac.temperature));
      if (ac.message) setActionMessage(ac.message);
    } else {
      setName('');
      setDescription('');
      setTriggerType('schedule');
      setActionType('turn_on');
      setScheduleTime('22:00');
      if (devices && devices.length > 0) {
        setTriggerDeviceId(String(devices[0].id));
        setActionDeviceId(String(devices[0].id));
      }
      setTempOperator('>');
      setTempValue('25');
      setActionBrightness('80');
      setActionTemp('21');
      setActionMessage('Security condition detected by automation');
    }
    setError('');
  }, [automationToEdit, isOpen, devices]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Automation rule name is required');
      return;
    }

    // Build trigger config
    const triggerConfig = {};
    if (triggerType === 'schedule') {
      triggerConfig.time = scheduleTime;
    } else if (triggerType === 'motion_detected') {
      if (triggerDeviceId) triggerConfig.device_id = Number(triggerDeviceId);
      triggerConfig.motion = true;
    } else if (triggerType === 'door_opened') {
      if (triggerDeviceId) triggerConfig.device_id = Number(triggerDeviceId);
      triggerConfig.is_open = true;
    } else if (triggerType === 'temperature_threshold') {
      if (triggerDeviceId) triggerConfig.device_id = Number(triggerDeviceId);
      triggerConfig.operator = tempOperator;
      triggerConfig.value = Number(tempValue);
    }

    // Build action config
    const actionConfig = {};
    if (actionType === 'turn_on' || actionType === 'turn_off') {
      if (actionDeviceId) actionConfig.device_id = Number(actionDeviceId);
    } else if (actionType === 'set_brightness') {
      if (actionDeviceId) actionConfig.device_id = Number(actionDeviceId);
      actionConfig.brightness = Number(actionBrightness);
    } else if (actionType === 'set_temperature') {
      if (actionDeviceId) actionConfig.device_id = Number(actionDeviceId);
      actionConfig.temperature = Number(actionTemp);
    } else if (actionType === 'security_alert') {
      actionConfig.message = actionMessage;
      actionConfig.severity = 'warning';
    } else if (actionType === 'notify') {
      actionConfig.title = name.trim();
      actionConfig.message = actionMessage;
    }

    onSave({
      name: name.trim(),
      description: description.trim(),
      is_enabled: true,
      trigger_type: triggerType,
      trigger_config: triggerConfig,
      condition_config: {},
      action_type: actionType,
      action_config: actionConfig
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: 540 }}>
        <div className="modal-header">
          <h3 className="modal-title">{automationToEdit ? 'Edit Automation Rule' : 'Create Automation Rule'}</h3>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        {error && (
          <div style={{ padding: '8px 12px', background: 'var(--status-error-bg)', color: 'var(--status-error)', borderRadius: 'var(--radius-sm)', marginBottom: 14, fontSize: '0.84rem' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Rule Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Night Hallway Illumination"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <input
              type="text"
              className="form-control"
              placeholder="What does this rule achieve?"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {/* Trigger section */}
          <div style={{ background: 'var(--surface-alt)', padding: 14, borderRadius: 'var(--radius-md)', marginBottom: 16 }}>
            <label className="form-label" style={{ marginBottom: 8, color: 'var(--accent-green)', fontWeight: 700 }}>
              WHEN (Trigger)
            </label>
            <div className="form-group">
              <select className="form-control" value={triggerType} onChange={(e) => setTriggerType(e.target.value)}>
                <option value="schedule">Scheduled Time of Day</option>
                <option value="motion_detected">Motion Detected by Sensor</option>
                <option value="door_opened">Door or Window Opened</option>
                <option value="temperature_threshold">Temperature Threshold Met</option>
                <option value="manual">Manual Trigger Only</option>
              </select>
            </div>

            {triggerType === 'schedule' && (
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Time (24-Hour UTC / Local)</label>
                <input
                  type="time"
                  className="form-control"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                  required
                />
              </div>
            )}

            {(triggerType === 'motion_detected' || triggerType === 'door_opened') && (
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Triggering Sensor Device</label>
                <select className="form-control" value={triggerDeviceId} onChange={(e) => setTriggerDeviceId(e.target.value)}>
                  <option value="">Any matching sensor</option>
                  {devices &&
                    devices
                      .filter((d) => (triggerType === 'motion_detected' ? d.type === 'motion_sensor' : d.type === 'door_sensor'))
                      .map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.room_name || 'General'})
                        </option>
                      ))}
                </select>
              </div>
            )}

            {triggerType === 'temperature_threshold' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <div>
                  <label className="form-label">Operator</label>
                  <select className="form-control" value={tempOperator} onChange={(e) => setTempOperator(e.target.value)}>
                    <option value=">">Greater than (&gt;)</option>
                    <option value="<">Less than (&lt;)</option>
                    <option value=">=">Greater or equal (&gt;=)</option>
                  </select>
                </div>
                <div>
                  <label className="form-label">Degrees (°C)</label>
                  <input
                    type="number"
                    step="0.5"
                    className="form-control"
                    value={tempValue}
                    onChange={(e) => setTempValue(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}
          </div>

          {/* Action section */}
          <div style={{ background: 'var(--surface-alt)', padding: 14, borderRadius: 'var(--radius-md)', marginBottom: 20 }}>
            <label className="form-label" style={{ marginBottom: 8, color: 'var(--accent-amber)', fontWeight: 700 }}>
              THEN (Action)
            </label>
            <div className="form-group">
              <select className="form-control" value={actionType} onChange={(e) => setActionType(e.target.value)}>
                <option value="turn_on">Turn Device ON</option>
                <option value="turn_off">Turn Device OFF</option>
                <option value="set_brightness">Adjust Light Brightness</option>
                <option value="set_temperature">Regulate Thermostat</option>
                <option value="security_alert">Trigger Security Alert</option>
                <option value="notify">Push User Notification</option>
              </select>
            </div>

            {(actionType === 'turn_on' || actionType === 'turn_off') && (
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Target Controllable Device</label>
                <select className="form-control" value={actionDeviceId} onChange={(e) => setActionDeviceId(e.target.value)}>
                  {devices &&
                    devices
                      .filter((d) => d.category === 'actuator')
                      .map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.name} ({d.type})
                        </option>
                      ))}
                </select>
              </div>
            )}

            {actionType === 'set_brightness' && (
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10 }}>
                <div>
                  <label className="form-label">Target Light</label>
                  <select className="form-control" value={actionDeviceId} onChange={(e) => setActionDeviceId(e.target.value)}>
                    {devices &&
                      devices
                        .filter((d) => d.type === 'light')
                        .map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name}
                          </option>
                        ))}
                  </select>
                </div>
                <div>
                  <label className="form-label">Brightness %</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    className="form-control"
                    value={actionBrightness}
                    onChange={(e) => setActionBrightness(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            {actionType === 'set_temperature' && (
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 10 }}>
                <div>
                  <label className="form-label">Target Thermostat</label>
                  <select className="form-control" value={actionDeviceId} onChange={(e) => setActionDeviceId(e.target.value)}>
                    {devices &&
                      devices
                        .filter((d) => d.type === 'thermostat')
                        .map((d) => (
                          <option key={d.id} value={d.id}>
                            {d.name}
                          </option>
                        ))}
                  </select>
                </div>
                <div>
                  <label className="form-label">Target °C</label>
                  <input
                    type="number"
                    min="16"
                    max="30"
                    step="0.5"
                    className="form-control"
                    value={actionTemp}
                    onChange={(e) => setActionTemp(e.target.value)}
                    required
                  />
                </div>
              </div>
            )}

            {(actionType === 'security_alert' || actionType === 'notify') && (
              <div className="form-group" style={{ marginBottom: 0 }}>
                <label className="form-label">Message Payload</label>
                <input
                  type="text"
                  className="form-control"
                  value={actionMessage}
                  onChange={(e) => setActionMessage(e.target.value)}
                  required
                />
              </div>
            )}
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {automationToEdit ? 'Save Automation' : 'Save & Enable Rule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
