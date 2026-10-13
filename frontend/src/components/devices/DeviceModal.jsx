import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const DEVICE_TYPES = [
  { value: 'light', label: 'Smart Light (Actuator)' },
  { value: 'fan', label: 'Smart Ceiling Fan (Actuator)' },
  { value: 'plug', label: 'Smart Plug / Outlet (Actuator)' },
  { value: 'thermostat', label: 'Smart Thermostat (Climate)' },
  { value: 'motion_sensor', label: 'Motion Detector (Sensor)' },
  { value: 'temp_sensor', label: 'Temperature Sensor (Sensor)' },
  { value: 'humidity_sensor', label: 'Humidity Sensor (Sensor)' },
  { value: 'door_sensor', label: 'Door / Window Sensor (Security)' }
];

export default function DeviceModal({ isOpen, onClose, onSave, deviceToEdit, rooms }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('light');
  const [roomId, setRoomId] = useState('');
  const [powerRating, setPowerRating] = useState('40');
  const [error, setError] = useState('');

  useEffect(() => {
    if (deviceToEdit) {
      setName(deviceToEdit.name || '');
      setType(deviceToEdit.type || 'light');
      setRoomId(deviceToEdit.room_id ? String(deviceToEdit.room_id) : '');
      setPowerRating(deviceToEdit.power_rating ? String(deviceToEdit.power_rating) : '40');
    } else {
      setName('');
      setType('light');
      setRoomId(rooms && rooms.length > 0 ? String(rooms[0].id) : '');
      setPowerRating('40');
    }
    setError('');
  }, [deviceToEdit, isOpen, rooms]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Device name is required');
      return;
    }

    onSave({
      name: name.trim(),
      type,
      room_id: roomId ? Number(roomId) : null,
      power_rating: Number(powerRating) || 0
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h3 className="modal-title">{deviceToEdit ? 'Edit Device' : 'Add New Smart Device'}</h3>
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
            <label className="form-label">Device Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Living Room Chandelier, Balcony Sensor"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          {!deviceToEdit && (
            <div className="form-group">
              <label className="form-label">Device Type</label>
              <select className="form-control" value={type} onChange={(e) => setType(e.target.value)}>
                {DEVICE_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Assigned Room</label>
            <select className="form-control" value={roomId} onChange={(e) => setRoomId(e.target.value)}>
              <option value="">(None / General)</option>
              {rooms &&
                rooms.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.floor})
                  </option>
                ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Rated Power Draw (Watts)</label>
            <input
              type="number"
              step="0.5"
              min="0"
              className="form-control"
              value={powerRating}
              onChange={(e) => setPowerRating(e.target.value)}
              required
            />
            <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
              Used by simulator for real-time energy calculation (e.g. 15W LED, 60W fan, 1200W heater).
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {deviceToEdit ? 'Save Changes' : 'Register Device'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
