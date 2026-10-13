import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Cpu, SlidersHorizontal } from 'lucide-react';
import DeviceCard from '../components/devices/DeviceCard';
import DeviceModal from '../components/devices/DeviceModal';
import SensorSimulateModal from '../components/devices/SensorSimulateModal';
import ConfirmModal from '../components/common/ConfirmModal';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function DevicesPage() {
  const { showToast } = useToast();
  const [devices, setDevices] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedRoom, setSelectedRoom] = useState('all');
  const [sortBy, setSortBy] = useState('name');

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [deviceToEdit, setDeviceToEdit] = useState(null);
  const [simulateDevice, setSimulateDevice] = useState(null);
  const [deviceToDelete, setDeviceToDelete] = useState(null);

  const loadData = async () => {
    try {
      const [devData, roomData] = await Promise.all([
        api.getDevices(),
        api.getRooms()
      ]);
      setDevices(devData || []);
      setRooms(roomData || []);
    } catch (err) {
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
      showToast(`Device turned ${turnOn ? 'ON' : 'OFF'}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleBrightnessChange = async (deviceId, brightness) => {
    try {
      await api.setBrightness(deviceId, brightness);
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleThermostatChange = async (deviceId, targetTemp) => {
    try {
      await api.setThermostat(deviceId, targetTemp);
      loadData();
      showToast(`Thermostat adjusted to ${targetTemp}°C`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSimulate = async (deviceId, payload) => {
    try {
      await api.simulateSensor(deviceId, payload);
      loadData();
      showToast('Simulated event triggered', 'success');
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
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Filter & Sort logic
  const filteredDevices = devices
    .filter((d) => {
      const matchesSearch =
        d.name.toLowerCase().includes(search.toLowerCase()) ||
        (d.room_name && d.room_name.toLowerCase().includes(search.toLowerCase())) ||
        d.type.toLowerCase().includes(search.toLowerCase());

      const matchesCat =
        selectedCategory === 'all' || d.category === selectedCategory;

      const matchesRoom =
        selectedRoom === 'all' || String(d.room_id) === selectedRoom;

      return matchesSearch && matchesCat && matchesRoom;
    })
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'power') return b.current_power - a.current_power;
      if (sortBy === 'status') return (b.is_on ? 1 : 0) - (a.is_on ? 1 : 0);
      return 0;
    });

  if (loading) return <LoadingState message="Loading devices..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Device Fleet</h1>
          <p className="page-subtitle">
            Manage actuators, dimmers, thermostats, and sensors with real-time controls
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => {
            setDeviceToEdit(null);
            setIsModalOpen(true);
          }}
        >
          <Plus size={16} /> Register Device
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="filter-bar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div className="search-input-box">
            <Search size={16} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Search devices, room, or type..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-pills">
            <button
              className={`filter-pill ${selectedCategory === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('all')}
            >
              All Types
            </button>
            <button
              className={`filter-pill ${selectedCategory === 'actuator' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('actuator')}
            >
              Controllable (Actuators)
            </button>
            <button
              className={`filter-pill ${selectedCategory === 'sensor' ? 'active' : ''}`}
              onClick={() => setSelectedCategory('sensor')}
            >
              Sensors
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {/* Room filter */}
          <select
            className="form-control"
            style={{ width: 'auto', padding: '6px 12px', fontSize: '0.84rem' }}
            value={selectedRoom}
            onChange={(e) => setSelectedRoom(e.target.value)}
          >
            <option value="all">All Rooms</option>
            {rooms.map((r) => (
              <option key={r.id} value={String(r.id)}>
                {r.name}
              </option>
            ))}
          </select>

          {/* Sort by */}
          <select
            className="form-control"
            style={{ width: 'auto', padding: '6px 12px', fontSize: '0.84rem' }}
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="name">Sort by Name</option>
            <option value="status">Sort by Active State</option>
            <option value="power">Sort by Watt Draw</option>
          </select>
        </div>
      </div>

      {filteredDevices.length === 0 ? (
        <EmptyState
          title="No devices match your criteria"
          description="Try clearing your search query or registering a new smart device."
          actionText="Add Device"
          onAction={() => {
            setDeviceToEdit(null);
            setIsModalOpen(true);
          }}
        />
      ) : (
        <div className="grid-cards">
          {filteredDevices.map((device) => (
            <DeviceCard
              key={device.id}
              device={device}
              onTogglePower={handleTogglePower}
              onBrightnessChange={handleBrightnessChange}
              onThermostatChange={handleThermostatChange}
              onEdit={(d) => {
                setDeviceToEdit(d);
                setIsModalOpen(true);
              }}
              onDelete={(d) => setDeviceToDelete(d)}
              onOpenSimulate={(d) => setSimulateDevice(d)}
            />
          ))}
        </div>
      )}

      {/* Device Modal */}
      <DeviceModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={async (deviceData) => {
          try {
            if (deviceToEdit) {
              await api.updateDevice(deviceToEdit.id, deviceData);
              showToast('Device updated', 'success');
            } else {
              await api.createDevice(deviceData);
              showToast('New device added', 'success');
            }
            setIsModalOpen(false);
            loadData();
          } catch (err) {
            showToast(err.message, 'error');
          }
        }}
        deviceToEdit={deviceToEdit}
        rooms={rooms}
      />

      {/* Sensor Simulate Modal */}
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
        message={`Are you sure you want to remove "${deviceToDelete?.name}"?`}
        confirmText="Delete Device"
        onConfirm={handleDeleteDevice}
        onCancel={() => setDeviceToDelete(null)}
      />
    </div>
  );
}
