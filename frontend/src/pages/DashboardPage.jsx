import React, { useState, useEffect } from 'react';
import { useOutletContext, useNavigate } from 'react-router-dom';
import {
  Cpu,
  Wifi,
  Lightbulb,
  Zap,
  Power,
  Shield,
  ShieldAlert,
  ArrowRight,
  Plus,
  Play,
  RotateCcw,
  Sparkles,
  Layers
} from 'lucide-react';
import StatCard from '../components/common/StatCard';
import RoomCard from '../components/rooms/RoomCard';
import DeviceCard from '../components/devices/DeviceCard';
import LoadingState from '../components/common/LoadingState';
import DeviceModal from '../components/devices/DeviceModal';
import SensorSimulateModal from '../components/devices/SensorSimulateModal';
import ConfirmModal from '../components/common/ConfirmModal';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function DashboardPage() {
  const { dashboardSummary, refreshSummary } = useOutletContext();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [rooms, setRooms] = useState([]);
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isDeviceModalOpen, setIsDeviceModalOpen] = useState(false);
  const [deviceToEdit, setDeviceToEdit] = useState(null);
  const [simulateDevice, setSimulateDevice] = useState(null);
  const [deviceToDelete, setDeviceToDelete] = useState(null);

  const loadData = async () => {
    try {
      const [roomsData, devicesData] = await Promise.all([
        api.getRooms(),
        api.getDevices()
      ]);
      setRooms(roomsData || []);
      setDevices(devicesData || []);
    } catch (err) {
      console.error(err);
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleTogglePower = async (deviceId, turnOn) => {
    try {
      if (turnOn) await api.turnOnDevice(deviceId);
      else await api.turnOffDevice(deviceId);
      loadData();
      refreshSummary();
      showToast(`Device turned ${turnOn ? 'ON' : 'OFF'}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleBrightnessChange = async (deviceId, brightness) => {
    try {
      await api.setBrightness(deviceId, brightness);
      loadData();
      refreshSummary();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleThermostatChange = async (deviceId, targetTemp) => {
    try {
      await api.setThermostat(deviceId, targetTemp);
      loadData();
      refreshSummary();
      showToast(`Thermostat set to ${targetTemp}°C`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSimulate = async (deviceId, payload) => {
    try {
      await api.simulateSensor(deviceId, payload);
      loadData();
      refreshSummary();
      showToast('Simulated event triggered successfully', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteDevice = async () => {
    if (!deviceToDelete) return;
    try {
      await api.deleteDevice(deviceToDelete.id);
      showToast(`Deleted ${deviceToDelete.name}`, 'info');
      setDeviceToDelete(null);
      loadData();
      refreshSummary();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Quick batch actions
  const handleQuickAllLights = async (turnOn) => {
    try {
      const lights = devices.filter((d) => d.type === 'light' && d.is_online);
      await Promise.all(
        lights.map((l) => (turnOn ? api.turnOnDevice(l.id) : api.turnOffDevice(l.id)))
      );
      loadData();
      refreshSummary();
      showToast(`Turned ${turnOn ? 'ON' : 'OFF'} all online lights`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading && !dashboardSummary) return <LoadingState message="Loading dashboard..." />;

  const summary = dashboardSummary || {};
  const energy = summary.energy || {};
  const security = summary.security || {};

  return (
    <div>
      {/* Welcome Banner */}
      <div
        style={{
          background: 'linear-gradient(135deg, #252820 0%, #353A2E 100%)',
          borderRadius: 'var(--radius-lg)',
          padding: '28px 32px',
          color: '#FFFFFF',
          marginBottom: 32,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 20,
          boxShadow: 'var(--shadow-md)'
        }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
            <span
              style={{
                fontSize: '0.78rem',
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                fontWeight: 700,
                color: 'var(--accent-amber)'
              }}
            >
              Unified Smart Controller
            </span>
            <span className="badge badge-green" style={{ background: 'rgba(255,255,255,0.15)', color: '#FFFFFF', border: 'none' }}>
              System Online
            </span>
          </div>
          <h1 style={{ color: '#FFFFFF', fontSize: '1.9rem', fontWeight: 700, letterSpacing: '-0.02em' }}>
            {summary.home_name || 'HomeNova Sanctuary'}
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.94rem', marginTop: 4 }}>
            All systems running. {summary.online_devices || 0} smart devices operational across {rooms.length} zones.
          </p>
        </div>

        {/* Quick Batch Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button
            className="btn btn-secondary"
            style={{ background: 'rgba(255,255,255,0.12)', color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.2)' }}
            onClick={() => handleQuickAllLights(false)}
          >
            <Lightbulb size={16} /> All Lights Off
          </button>
          <button
            className="btn btn-secondary"
            style={{ background: 'rgba(255,255,255,0.12)', color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.2)' }}
            onClick={() => handleQuickAllLights(true)}
          >
            <Lightbulb size={16} /> All Lights On
          </button>
          <button
            className="btn btn-accent"
            onClick={() => {
              setDeviceToEdit(null);
              setIsDeviceModalOpen(true);
            }}
          >
            <Plus size={16} /> Add Device
          </button>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid-summary">
        <StatCard
          title="Total Devices"
          value={summary.total_devices || 0}
          subtext={`${summary.online_devices || 0} devices online`}
          icon={Cpu}
          theme="dark"
        />
        <StatCard
          title="Lights Active"
          value={summary.lights_on || 0}
          subtext="Currently illuminating"
          icon={Lightbulb}
          theme="green"
        />
        <StatCard
          title="Automations"
          value={summary.active_automations || 0}
          subtext="Rules active & scheduled"
          icon={Zap}
          theme="green"
        />
        <StatCard
          title="Today's Energy"
          value={`${energy.today_kwh || 0} kWh`}
          subtext={`Est. $${energy.today_cost || '0.00'} (${energy.current_power_draw_watts || 0}W draw)`}
          icon={Power}
          theme="amber"
        />
        <StatCard
          title="Security Mode"
          value={(security.mode || 'disarmed').toUpperCase()}
          subtext={security.door_sensors_open > 0 ? `${security.door_sensors_open} door(s) open` : 'All perimeter secure'}
          icon={security.mode === 'disarmed' ? Shield : ShieldAlert}
          theme={security.mode === 'disarmed' ? 'dark' : 'amber'}
        />
      </div>

      {/* Rooms Overview Section */}
      <section style={{ marginBottom: 38 }}>
        <div className="page-header" style={{ marginBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: '1.35rem', color: 'var(--primary-dark)' }}>Rooms & Zones</h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              Explore individual spaces and control room-level climate & comfort
            </p>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/rooms')}>
            Manage Rooms <ArrowRight size={14} />
          </button>
        </div>

        <div className="grid-cards">
          {rooms.slice(0, 5).map((room) => (
            <RoomCard key={room.id} room={room} />
          ))}
        </div>
      </section>

      {/* Featured Devices Section */}
      <section style={{ marginBottom: 38 }}>
        <div className="page-header" style={{ marginBottom: 16 }}>
          <div>
            <h2 style={{ fontSize: '1.35rem', color: 'var(--primary-dark)' }}>Active & Featured Devices</h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>
              Instant control switches, brightness dials, and sensor monitors
            </p>
          </div>
          <button className="btn btn-secondary btn-sm" onClick={() => navigate('/devices')}>
            All Devices ({devices.length}) <ArrowRight size={14} />
          </button>
        </div>

        <div className="grid-cards">
          {devices.slice(0, 6).map((device) => (
            <DeviceCard
              key={device.id}
              device={device}
              onTogglePower={handleTogglePower}
              onBrightnessChange={handleBrightnessChange}
              onThermostatChange={handleThermostatChange}
              onEdit={(d) => {
                setDeviceToEdit(d);
                setIsDeviceModalOpen(true);
              }}
              onDelete={(d) => setDeviceToDelete(d)}
              onOpenSimulate={(d) => setSimulateDevice(d)}
            />
          ))}
        </div>
      </section>

      {/* Device Modal */}
      <DeviceModal
        isOpen={isDeviceModalOpen}
        onClose={() => setIsDeviceModalOpen(false)}
        onSave={async (deviceData) => {
          try {
            if (deviceToEdit) {
              await api.updateDevice(deviceToEdit.id, deviceData);
              showToast('Device updated successfully', 'success');
            } else {
              await api.createDevice(deviceData);
              showToast('New device added', 'success');
            }
            setIsDeviceModalOpen(false);
            loadData();
            refreshSummary();
          } catch (err) {
            showToast(err.message, 'error');
          }
        }}
        deviceToEdit={deviceToEdit}
        rooms={rooms}
      />

      {/* Sensor Simulation Modal */}
      <SensorSimulateModal
        isOpen={!!simulateDevice}
        device={simulateDevice}
        onClose={() => setSimulateDevice(null)}
        onSimulate={handleSimulate}
      />

      {/* Confirm Delete Device */}
      <ConfirmModal
        isOpen={!!deviceToDelete}
        title="Delete Device"
        message={`Are you sure you want to remove "${deviceToDelete?.name}"? Its simulated hardware readings and controls will be deleted.`}
        confirmText="Delete Device"
        onConfirm={handleDeleteDevice}
        onCancel={() => setDeviceToDelete(null)}
      />
    </div>
  );
}
