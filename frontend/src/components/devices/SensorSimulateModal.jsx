import React, { useState, useEffect } from 'react';
import { X, Sparkles, AlertCircle } from 'lucide-react';

export default function SensorSimulateModal({ isOpen, onClose, device, onSimulate }) {
  const [motion, setMotion] = useState(false);
  const [isOpenDoor, setIsOpenDoor] = useState(false);
  const [temp, setTemp] = useState('22');
  const [humidity, setHumidity] = useState('45');
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    if (device) {
      setMotion(!!device.motion_detected);
      setIsOpenDoor(!!device.is_open);
      setTemp(String(device.current_temperature ?? 22));
      setHumidity(String(device.current_humidity ?? 45));
      setIsOnline(device.is_online ?? true);
    }
  }, [device, isOpen]);

  if (!isOpen || !device) return null;

  const handleApply = () => {
    const payload = {};
    if (device.type === 'motion_sensor') payload.motion_detected = motion;
    if (device.type === 'door_sensor') payload.is_open = isOpenDoor;
    if (device.type === 'temp_sensor' || device.type === 'thermostat') payload.current_temperature = parseFloat(temp);
    if (device.type === 'humidity_sensor') payload.current_humidity = parseFloat(humidity);
    payload.is_online = isOnline;

    onSimulate(device.id, payload);
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Sparkles size={20} color="var(--accent-green)" />
            <h3 className="modal-title">Simulate Device Event</h3>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            padding: '10px 14px',
            background: 'var(--accent-amber-light)',
            color: '#8A5D13',
            borderRadius: 'var(--radius-md)',
            marginBottom: 20,
            fontSize: '0.82rem',
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}
        >
          <AlertCircle size={18} style={{ flexShrink: 0 }} />
          <span>
            Simulated test events trigger live automations, security rules, and timeline logs instantly without IoT hardware.
          </span>
        </div>

        <div style={{ marginBottom: 16 }}>
          <div style={{ fontWeight: 600, fontSize: '0.92rem', color: 'var(--primary-dark)' }}>
            Target: {device.name} ({device.type})
          </div>
        </div>

        {/* Online/Offline toggle */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '12px 14px',
            background: 'var(--surface-alt)',
            borderRadius: 'var(--radius-md)',
            marginBottom: 16
          }}
        >
          <div>
            <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>Online Connectivity Status</div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
              Simulates device dropping off the wireless network
            </div>
          </div>
          <label className="toggle-switch">
            <input type="checkbox" checked={isOnline} onChange={(e) => setIsOnline(e.target.checked)} />
            <span className="toggle-slider" />
          </label>
        </div>

        {/* Motion sensor toggle */}
        {device.type === 'motion_sensor' && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 14px',
              background: 'var(--surface-alt)',
              borderRadius: 'var(--radius-md)',
              marginBottom: 16
            }}
          >
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>Motion Presence</div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                Toggle simulated PIR sensor movement
              </div>
            </div>
            <label className="toggle-switch">
              <input type="checkbox" checked={motion} onChange={(e) => setMotion(e.target.checked)} />
              <span className="toggle-slider" />
            </label>
          </div>
        )}

        {/* Door sensor toggle */}
        {device.type === 'door_sensor' && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '12px 14px',
              background: 'var(--surface-alt)',
              borderRadius: 'var(--radius-md)',
              marginBottom: 16
            }}
          >
            <div>
              <div style={{ fontWeight: 600, fontSize: '0.86rem' }}>Contact Status (Door/Window)</div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                Simulate contact magnet opening
              </div>
            </div>
            <label className="toggle-switch">
              <input type="checkbox" checked={isOpenDoor} onChange={(e) => setIsOpenDoor(e.target.checked)} />
              <span className="toggle-slider" />
            </label>
          </div>
        )}

        {/* Temperature slider */}
        {(device.type === 'temp_sensor' || device.type === 'thermostat') && (
          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <label className="form-label">Simulated Temperature</label>
              <span style={{ fontWeight: 700, color: 'var(--primary-dark)' }}>{temp}°C</span>
            </div>
            <input
              type="range"
              min="10"
              max="40"
              step="0.5"
              className="range-input"
              value={temp}
              onChange={(e) => setTemp(e.target.value)}
            />
          </div>
        )}

        {/* Humidity slider */}
        {device.type === 'humidity_sensor' && (
          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
              <label className="form-label">Simulated Relative Humidity</label>
              <span style={{ fontWeight: 700, color: 'var(--primary-dark)' }}>{humidity}%</span>
            </div>
            <input
              type="range"
              min="10"
              max="95"
              step="1"
              className="range-input"
              value={humidity}
              onChange={(e) => setHumidity(e.target.value)}
            />
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="btn btn-primary" onClick={handleApply}>
            Dispatch Event
          </button>
        </div>
      </div>
    </div>
  );
}
