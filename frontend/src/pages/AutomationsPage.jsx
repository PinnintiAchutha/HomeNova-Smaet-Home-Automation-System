import React, { useState, useEffect } from 'react';
import { Plus, Zap, Sparkles } from 'lucide-react';
import AutomationCard from '../components/automations/AutomationCard';
import AutomationModal from '../components/automations/AutomationModal';
import ExecutionHistoryModal from '../components/automations/ExecutionHistoryModal';
import ConfirmModal from '../components/common/ConfirmModal';
import LoadingState from '../components/common/LoadingState';
import EmptyState from '../components/common/EmptyState';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

export default function AutomationsPage() {
  const { showToast } = useToast();
  const [automations, setAutomations] = useState([]);
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [automationToEdit, setAutomationToEdit] = useState(null);
  const [historyAutomation, setHistoryAutomation] = useState(null);
  const [historyRecords, setHistoryRecords] = useState([]);
  const [automationToDelete, setAutomationToDelete] = useState(null);

  const loadData = async () => {
    try {
      const [autos, devs] = await Promise.all([
        api.getAutomations(),
        api.getDevices()
      ]);
      setAutomations(autos || []);
      setDevices(devs || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleEnabled = async (autoId, isEnabled) => {
    try {
      await api.updateAutomation(autoId, { is_enabled: isEnabled });
      showToast(`Automation rule ${isEnabled ? 'enabled' : 'disabled'}`, 'info');
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleExecute = async (autoId) => {
    try {
      const res = await api.executeAutomation(autoId);
      if (res.status === 'success') {
        showToast(`Rule executed: ${res.details || 'Success'}`, 'success');
      } else if (res.status === 'skipped') {
        showToast(`Rule skipped: ${res.details}`, 'warning');
      } else {
        showToast(`Rule failed: ${res.details}`, 'error');
      }
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleViewHistory = async (auto) => {
    try {
      const records = await api.getAutomationHistory(auto.id);
      setHistoryRecords(records || []);
      setHistoryAutomation(auto);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDelete = async () => {
    if (!automationToDelete) return;
    try {
      await api.deleteAutomation(automationToDelete.id);
      showToast(`Deleted rule "${automationToDelete.name}"`, 'info');
      setAutomationToDelete(null);
      loadData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading) return <LoadingState message="Loading automations..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Rule Automations</h1>
          <p className="page-subtitle">
            Configure smart triggers, schedule routines, and automate responses without cloud reliance
          </p>
        </div>

        <button
          className="btn btn-primary"
          onClick={() => {
            setAutomationToEdit(null);
            setIsModalOpen(true);
          }}
        >
          <Plus size={16} /> Create Automation
        </button>
      </div>

      {automations.length === 0 ? (
        <EmptyState
          title="No automations configured"
          description="Create your first rule to automate lights, temperature, or security responses."
          actionText="Create Automation"
          onAction={() => {
            setAutomationToEdit(null);
            setIsModalOpen(true);
          }}
        />
      ) : (
        <div className="grid-cards">
          {automations.map((auto) => (
            <AutomationCard
              key={auto.id}
              automation={auto}
              onToggleEnabled={handleToggleEnabled}
              onExecute={handleExecute}
              onViewHistory={handleViewHistory}
              onEdit={(a) => {
                setAutomationToEdit(a);
                setIsModalOpen(true);
              }}
              onDelete={(a) => setAutomationToDelete(a)}
            />
          ))}
        </div>
      )}

      {/* Automation Create / Edit Modal */}
      <AutomationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={async (data) => {
          try {
            if (automationToEdit) {
              await api.updateAutomation(automationToEdit.id, data);
              showToast('Automation updated', 'success');
            } else {
              await api.createAutomation(data);
              showToast('Automation created', 'success');
            }
            setIsModalOpen(false);
            loadData();
          } catch (err) {
            showToast(err.message, 'error');
          }
        }}
        automationToEdit={automationToEdit}
        devices={devices}
      />

      {/* History Modal */}
      <ExecutionHistoryModal
        isOpen={!!historyAutomation}
        onClose={() => setHistoryAutomation(null)}
        automation={historyAutomation}
        history={historyRecords}
      />

      {/* Delete Confirm */}
      <ConfirmModal
        isOpen={!!automationToDelete}
        title="Delete Automation"
        message={`Are you sure you want to delete "${automationToDelete?.name}"?`}
        confirmText="Delete Rule"
        onConfirm={handleDelete}
        onCancel={() => setAutomationToDelete(null)}
      />
    </div>
  );
}
