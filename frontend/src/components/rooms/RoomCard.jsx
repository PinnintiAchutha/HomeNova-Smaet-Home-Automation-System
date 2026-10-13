import React from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sofa,
  Bed,
  Utensils,
  Bath,
  Trees,
  Briefcase,
  Home,
  Thermometer,
  Cpu,
  ChevronRight
} from 'lucide-react';

const ICON_MAP = {
  Sofa,
  Bed,
  Utensils,
  Bath,
  Trees,
  Briefcase,
  Home
};

export default function RoomCard({ room }) {
  const navigate = useNavigate();
  const IconComponent = ICON_MAP[room.icon] || Home;

  return (
    <div
      className="card"
      style={{ cursor: 'pointer', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}
      onClick={() => navigate(`/rooms/${room.id}`)}
    >
      <div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: 'var(--radius-md)',
              background: 'var(--accent-green-light)',
              color: 'var(--accent-green)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <IconComponent size={24} />
          </div>

          {room.temperature !== null && room.temperature !== undefined && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 4,
                padding: '4px 10px',
                borderRadius: 'var(--radius-full)',
                background: 'var(--surface-alt)',
                fontSize: '0.82rem',
                fontWeight: 600,
                color: 'var(--primary-dark)'
              }}
            >
              <Thermometer size={14} color="var(--accent-amber)" />
              {room.temperature}°C
            </div>
          )}
        </div>

        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--primary-dark)', marginBottom: 4 }}>
          {room.name}
        </h3>
        <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{room.floor}</div>
      </div>

      <div
        style={{
          marginTop: 20,
          paddingTop: 14,
          borderTop: '1px solid var(--border-light)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          <Cpu size={15} />
          <span>
            {room.device_count} device{room.device_count !== 1 ? 's' : ''} ({room.active_device_count} active)
          </span>
        </div>

        <div style={{ color: 'var(--accent-green)', display: 'flex', alignItems: 'center' }}>
          <ChevronRight size={18} />
        </div>
      </div>
    </div>
  );
}
