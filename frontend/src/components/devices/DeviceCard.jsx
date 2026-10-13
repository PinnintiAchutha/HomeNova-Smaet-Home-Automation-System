import React, { useState } from 'react';
import {
  Lightbulb,
  Fan,
  Plug,
  Thermometer,
  Activity,
  Droplets,
  DoorOpen,
  Wifi,
  WifiOff,
  MoreVertical,
  SlidersHorizontal,
  Trash2,
  Edit,
  Zap,
  Plus,
  Minus,
  Sparkles
} from 'lucide-react';

const DEVICE_ICONS = {
  light: Lightbulb,
  fan: Fan,
  plug: Plug,
  thermostat: Thermometer,
  motion_sensor: Activity,
  temp_sensor: Thermometer,
  humidity_sensor: Droplets,
  door_sensor: DoorOpen
};

export default function DeviceCard({
  device,
  onTogglePower,
  onBrightnessChange,
  onThermostatChange,
  onEdit,
  onDelete,
  onOpenSimulate
}) {
  const [showMenu, setShowMenu] = useState(false);
  const IconComponent = DEVICE_ICONS[device.type] || Zap;

  const isSensor = device.category === 'sensor';
  const isActive = device.is_online && (device.is_on || device.motion_detected || device.is_open);

  return (
    <div className={`device-card ${isActive ? 'is-active' : ''}`}>
      <div>
        {/* Top Header */}
        <div className="device-card-top">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="device-icon-box">
              <IconComponent size={22} />
            </div>
            <div className="device-header-meta">
              <span className="device-name">{device.name}</span>
              <span className="device-room-tag">{device.room_name || 'Unassigned'}</span>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6, position: 'relative' }}>
            {device.is_online ? (
              <span title="Device Online" style={{ color: 'var(--status-success)', display: 'flex' }}>
                <Wifi size={15} />
              </span>
            ) : (
              <span title="Device Offline" style={{ color: 'var(--text-muted)', display: 'flex' }}>
                <WifiOff size={15} />
              </span>
            )}

            <button
              onClick={() => setShowMenu(!showMenu)}
              style={{ color: 'var(--text-secondary)', padding: 4, borderRadius: 'var(--radius-sm)' }}
              title="Device options"
            >
              <MoreVertical size={16} />
            </button>

            {showMenu && (
              <div
                style={{
                  position: 'absolute',
                  top: 28,
                  right: 0,
                  background: 'var(--surface)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-md)',
                  boxShadow: 'var(--shadow-md)',
                  zIndex: 20,
                  width: 150,
                  overflow: 'hidden'
                }}
                onMouseLeave={() => setShowMenu(false)}
              >
                <button
                  onClick={() => {
                    setShowMenu(false);
                    onOpenSimulate(device);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    width: '100%',
                    padding: '9px 12px',
                    fontSize: '0.8rem',
                    color: 'var(--accent-green)',
                    fontWeight: 600
                  }}
                >
                  <Sparkles size={14} /> Test Event
                </button>
                <button
                  onClick={() => {
                    setShowMenu(false);
                    onEdit(device);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    width: '100%',
                    padding: '9px 12px',
                    fontSize: '0.8rem',
                    color: 'var(--text-primary)'
                  }}
                >
                  <Edit size={14} /> Edit Device
                </button>
                <button
                  onClick={() => {
                    setShowMenu(false);
                    onDelete(device);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    width: '100%',
                    padding: '9px 12px',
                    fontSize: '0.8rem',
                    color: 'var(--status-error)'
                  }}
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            )}
          </div>
        </div>

        {/* State and metrics */}
        <div style={{ margin: '14px 0 10px 0' }}>
          {/* Actuators: Light, Fan, Plug */}
          {!isSensor && device.type !== 'thermostat' && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <span
                  style={{
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    color: !device.is_online
                      ? 'var(--text-muted)'
                      : device.is_on
                      ? 'var(--status-success)'
                      : 'var(--text-secondary)'
                  }}
                >
                  {!device.is_online ? 'OFFLINE' : device.is_on ? 'STATE: ON' : 'STATE: OFF'}
                </span>
                {device.is_online && device.current_power > 0 && (
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                    Drawing {device.current_power}W
                  </div>
                )}
              </div>

              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={device.is_on}
                  disabled={!device.is_online}
                  onChange={(e) => onTogglePower(device.id, e.target.checked)}
                />
                <span className="toggle-slider" />
              </label>
            </div>
          )}

          {/* Light Brightness Slider */}
          {device.type === 'light' && device.is_online && device.is_on && (
            <div className="slider-container">
              <div className="slider-label-row">
                <span>Brightness</span>
                <span>{device.brightness}%</span>
              </div>
              <input
                type="range"
                min="1"
                max="100"
                value={device.brightness}
                className="range-input"
                onChange={(e) => onBrightnessChange(device.id, Number(e.target.value))}
              />
            </div>
          )}

          {/* Thermostat Controls */}
          {device.type === 'thermostat' && (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <div>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>Current Room Temp</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--primary-dark)' }}>
                    {device.current_temperature}°C
                  </div>
                </div>

                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>Target Setting</div>
                  <div style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--accent-amber)' }}>
                    {device.target_temperature}°C
                  </div>
                </div>
              </div>

              {device.is_online && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'flex-end' }}>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => onThermostatChange(device.id, Number((device.target_temperature - 0.5).toFixed(1)))}
                    title="Lower temperature"
                  >
                    <Minus size={14} />
                  </button>
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => onThermostatChange(device.id, Number((device.target_temperature + 0.5).toFixed(1)))}
                    title="Raise temperature"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Motion Sensor */}
          {device.type === 'motion_sensor' && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Motion Sensor Status</div>
                <div
                  style={{
                    fontSize: '1rem',
                    fontWeight: 700,
                    color: device.motion_detected ? 'var(--status-error)' : 'var(--status-success)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6
                  }}
                >
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: device.motion_detected ? 'var(--status-error)' : 'var(--status-success)'
                    }}
                  />
                  {device.motion_detected ? 'MOTION DETECTED' : 'CLEAR / NO MOTION'}
                </div>
              </div>
            </div>
          )}

          {/* Door / Window Sensor */}
          {device.type === 'door_sensor' && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Contact Sensor State</div>
                <div
                  style={{
                    fontSize: '1rem',
                    fontWeight: 700,
                    color: device.is_open ? 'var(--status-warning)' : 'var(--status-success)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6
                  }}
                >
                  <span
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: '50%',
                      background: device.is_open ? 'var(--status-warning)' : 'var(--status-success)'
                    }}
                  />
                  {device.is_open ? 'OPEN' : 'SECURE / CLOSED'}
                </div>
              </div>
            </div>
          )}

          {/* Temperature Sensor */}
          {device.type === 'temp_sensor' && (
            <div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Live Temperature</div>
              <div style={{ fontSize: '1.45rem', fontWeight: 700, color: 'var(--primary-dark)' }}>
                {device.current_temperature}°C
              </div>
            </div>
          )}

          {/* Humidity Sensor */}
          {device.type === 'humidity_sensor' && (
            <div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>Relative Humidity</div>
              <div style={{ fontSize: '1.45rem', fontWeight: 700, color: 'var(--primary-dark)' }}>
                {device.current_humidity}%
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer Meta */}
      <div
        style={{
          borderTop: '1px solid var(--border-light)',
          paddingTop: 10,
          marginTop: 6,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: '0.72rem',
          color: 'var(--text-muted)'
        }}
      >
        <span>Rated: {device.power_rating}W</span>
        <button
          onClick={() => onOpenSimulate(device)}
          style={{
            color: 'var(--accent-green)',
            fontWeight: 600,
            fontSize: '0.74rem',
            display: 'flex',
            alignItems: 'center',
            gap: 4
          }}
        >
          <Sparkles size={12} /> Test
        </button>
      </div>
    </div>
  );
}
