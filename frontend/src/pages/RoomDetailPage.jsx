import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Edit,
  Trash2,
  Plus,
  Thermometer,
  Cpu,
  Zap,
  Info
} from 'lucide-react';
import DeviceCard from '../components/devices/DeviceCard';
import DeviceModal from '../components/devices/DeviceModal';
import SensorSimulateModal from '../components/devices/SensorSimulateModal';
import RoomModal from '../components/rooms/RoomModal';
import ConfirmModal from '../components/common/ConfirmModal';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function RoomDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [room, setRoom] = useState(null);
  const [allRooms, setAllRooms] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isEditRoomOpen, setIsEditRoomOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isDeviceModalOpen, setIsDeviceModalOpen] = useState(false);
  const [deviceToEdit, setDeviceToEdit] = useState(null);
  const [simulateDevice, setSimulateDevice] = useState(null);
  const [deviceToDelete, setDeviceToDelete] = useState(null);

  const loadRoom = async () => {
    try {
      const [roomData, roomsList] = await Promise.all([
        api.getRoom(id),
        api.getRooms()
      ]);
      setRoom(roomData);
      setAllRooms(roomsList || []);
    } catch (err) {
      showToast(err.message, 'error');
      navigate('/rooms');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRoom();
  }, [id]);

  const handleTogglePower = async (deviceId, turnOn) => {
    try {
      if (turnOn) await api.turnOnDevice(deviceId);
      else await api.turnOffDevice(deviceId);
      loadRoom();
      showToast(`Device turned ${turnOn ? 'ON' : 'OFF'}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleBrightnessChange = async (deviceId, brightness) => {
    try {
      await api.setBrightness(deviceId, brightness);
      loadRoom();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleThermostatChange = async (deviceId, targetTemp) => {
    try {
      await api.setThermostat(deviceId, targetTemp);
      loadRoom();
      showToast(`Thermostat set to ${targetTemp}°C`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleSimulate = async (deviceId, payload) => {
    try {
      await api.simulateSensor(deviceId, payload);
      loadRoom();
      showToast('Simulated event applied', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteRoom = async () => {
    try {
      await api.deleteRoom(id);
      showToast(`Room deleted successfully`, 'info');
      navigate('/rooms');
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
      loadRoom();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <LoadingState message="Loading room details..." />;
  if (!room) return null;

  const devices = room.devices || [];

  return (
    <div>
      <div style={{ marginBottom: 20 }}>
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => navigate('/rooms')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
        >
          <ArrowLeft size={16} /> Back to Rooms
        </button>
      </div>

      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <h1 className="page-title">{room.name}</h1>
            <span className="badge badge-gray">{room.floor}</span>
            {room.temperature !== null && room.temperature !== undefined && (
              <span className="badge badge-amber" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <Thermometer size={14} /> {room.temperature}°C
              </span>
            )}
          </div>
          <p className="page-subtitle">
            {devices.length} device{devices.length !== 1 ? 's' : ''} assigned ({room.active_device_count} active)
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button className="btn btn-secondary btn-sm" onClick={() => setIsEditRoomOpen(true)}>
            <Edit size={14} /> Edit Room
          </button>
          <button
            className="btn btn-secondary btn-sm"
            onClick={() => setIsDeleteConfirmOpen(true)}
            style={{ color: 'var(--status-error)' }}
          >
            <Trash2 size={14} /> Delete Room
          </button>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => {
              setDeviceToEdit(null);
              setIsDeviceModalOpen(true);
            }}
          >
            <Plus size={14} /> Add Device Here
          </button>
        </div>
      </div>

      {devices.length === 0 ? (
        <EmptyState
          title={`No devices in ${room.name}`}
          description="Add a light, thermostat, or sensor to this room to control it."
          actionText="Add Device"
          onAction={() => {
            setDeviceToEdit(null);
            setIsDeviceModalOpen(true);
          }}
        />
      ) : (
        <div className="grid-cards">
          {devices.map((device) => (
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
      )}

      {/* Edit Room Modal */}
      <RoomModal
        isOpen={isEditRoomOpen}
        onClose={() => setIsEditRoomOpen(false)}
        onSave={async (data) => {
          try {
            await api.updateRoom(id, data);
            showToast('Room updated successfully', 'success');
            setIsEditRoomOpen(false);
            loadRoom();
          } catch (err) {
            showToast(err.message, 'error');
          }
        }}
        roomToEdit={room}
      />

      {/* Delete Room Confirm */}
      <ConfirmModal
        isOpen={isDeleteConfirmOpen}
        title="Delete Room"
        message={
          devices.length > 0
            ? `Cannot delete "${room.name}" while it still contains ${devices.length} device(s). Reassign or delete the devices first.`
            : `Are you sure you want to delete "${room.name}"? This zone will be removed.`
        }
        confirmText="Confirm Delete"
        onConfirm={handleDeleteRoom}
        onCancel={() => setIsDeleteConfirmOpen(false)}
      />

      {/* Device Modal */}
      <DeviceModal
        isOpen={isDeviceModalOpen}
        onClose={() => setIsDeviceModalOpen(false)}
        onSave={async (deviceData) => {
          try {
            if (deviceToEdit) {
              await api.updateDevice(deviceToEdit.id, deviceData);
              showToast('Device updated', 'success');
            } else {
              await api.createDevice({ ...deviceData, room_id: Number(id) });
              showToast('Device added to room', 'success');
            }
            setIsDeviceModalOpen(false);
            loadRoom();
          } catch (err) {
            showToast(err.message, 'error');
          }
        }}
        deviceToEdit={deviceToEdit}
        rooms={allRooms}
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
        message={`Are you sure you want to delete "${deviceToDelete?.name}"?`}
        confirmText="Delete Device"
        onConfirm={handleDeleteDevice}
        onCancel={() => setDeviceToDelete(null)}
      />
    </div>
  );
}
