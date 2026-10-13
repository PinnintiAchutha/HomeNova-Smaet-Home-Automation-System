import React, { useState, useEffect } from 'react';
import { Plus, LayoutGrid } from 'lucide-react';
import RoomCard from '../components/rooms/RoomCard';
import RoomModal from '../components/rooms/RoomModal';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function RoomsPage() {
  const { showToast } = useToast();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [roomToEdit, setRoomToEdit] = useState(null);

  const loadRooms = async () => {
    try {
      const data = await api.getRooms();
      setRooms(data || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRooms();
  }, []);

  const handleSave = async (roomData) => {
    try {
      if (roomToEdit) {
        await api.updateRoom(roomToEdit.id, roomData);
        showToast('Room updated successfully', 'success');
      } else {
        await api.createRoom(roomData);
        showToast('Room created successfully', 'success');
      }
      setIsModalOpen(false);
      loadRooms();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <LoadingState message="Loading rooms..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Home Rooms & Zones</h1>
          <p className="page-subtitle">
            Organize devices by living areas, monitor micro-climates, and manage room spaces
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => {
            setRoomToEdit(null);
            setIsModalOpen(true);
          }}
        >
          <Plus size={16} /> Add Room
        </button>
      </div>

      {rooms.length === 0 ? (
        <EmptyState
          title="No rooms created yet"
          description="Create your first room zone to start organizing devices."
          actionText="Create Room"
          onAction={() => {
            setRoomToEdit(null);
            setIsModalOpen(true);
          }}
        />
      ) : (
        <div className="grid-cards">
          {rooms.map((r) => (
            <RoomCard key={r.id} room={r} />
          ))}
        </div>
      )}

      <RoomModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        roomToEdit={roomToEdit}
      />
    </div>
  );
}
