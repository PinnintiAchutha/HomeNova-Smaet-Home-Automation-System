import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';

const AVAILABLE_ICONS = ['Home', 'Sofa', 'Bed', 'Utensils', 'Bath', 'Trees', 'Briefcase'];
const AVAILABLE_FLOORS = ['Ground Floor', 'First Floor', 'Second Floor', 'Basement', 'Attic', 'Outdoor'];

export default function RoomModal({ isOpen, onClose, onSave, roomToEdit }) {
  const [name, setName] = useState('');
  const [floor, setFloor] = useState('Ground Floor');
  const [icon, setIcon] = useState('Home');
  const [error, setError] = useState('');

  useEffect(() => {
    if (roomToEdit) {
      setName(roomToEdit.name || '');
      setFloor(roomToEdit.floor || 'Ground Floor');
      setIcon(roomToEdit.icon || 'Home');
    } else {
      setName('');
      setFloor('Ground Floor');
      setIcon('Home');
    }
    setError('');
  }, [roomToEdit, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Room name is required');
      return;
    }
    onSave({
      name: name.trim(),
      floor,
      icon
    });
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h3 className="modal-title">{roomToEdit ? 'Edit Room' : 'Add New Room'}</h3>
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
            <label className="form-label">Room Name</label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Master Bedroom, Sunroom"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Floor / Level</label>
            <select className="form-control" value={floor} onChange={(e) => setFloor(e.target.value)}>
              {AVAILABLE_FLOORS.map((f) => (
                <option key={f} value={f}>
                  {f}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Icon Style</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
              {AVAILABLE_ICONS.map((ic) => (
                <button
                  type="button"
                  key={ic}
                  onClick={() => setIcon(ic)}
                  style={{
                    padding: '8px 14px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid',
                    borderColor: icon === ic ? 'var(--accent-green)' : 'var(--border)',
                    background: icon === ic ? 'var(--accent-green-light)' : 'var(--surface)',
                    color: icon === ic ? 'var(--accent-green)' : 'var(--text-secondary)',
                    fontWeight: 600,
                    fontSize: '0.82rem'
                  }}
                >
                  {ic}
                </button>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              {roomToEdit ? 'Save Changes' : 'Create Room'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
