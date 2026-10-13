import React, { useState, useEffect } from 'react';
import {
  Sliders,
  Save,
  RotateCcw,
  Home,
  Clock,
  DollarSign,
  Radio,
  Bell,
  Thermometer,
  Shield,
  CheckCircle2
} from 'lucide-react';
import LoadingState from '../components/common/LoadingState';
import ConfirmModal from '../components/common/ConfirmModal';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

const COMMON_TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'Europe/London',
  'Europe/Berlin',
  'Asia/Tokyo',
  'Asia/Kolkata',
  'Australia/Sydney'
];

export default function SettingsPage() {
  const { showToast } = useToast();
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isResetConfirmOpen, setIsResetConfirmOpen] = useState(false);

  // Form fields
  const [homeName, setHomeName] = useState('');
  const [timezone, setTimezone] = useState('UTC');
  const [energyTariff, setEnergyTariff] = useState('0.15');
  const [simulationInterval, setSimulationInterval] = useState('5');
  const [simulationEnabled, setSimulationEnabled] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [tempUnit, setTempUnit] = useState('C');

  const loadSettings = async () => {
    try {
      const data = await api.getSettings();
      setSettings(data);
      setHomeName(data.home_name || 'HomeNova Sanctuary');
      setTimezone(data.timezone || 'UTC');
      setEnergyTariff(String(data.energy_tariff ?? '0.15'));
      setSimulationInterval(String(data.simulation_interval ?? '5'));
      setSimulationEnabled(data.simulation_enabled ?? true);
      setNotificationsEnabled(data.notifications_enabled ?? true);
      setTempUnit(data.temp_unit || 'C');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        home_name: homeName.trim(),
        timezone,
        energy_tariff: parseFloat(energyTariff),
        simulation_interval: parseInt(simulationInterval, 10),
        simulation_enabled: simulationEnabled,
        notifications_enabled: notificationsEnabled,
        temp_unit: tempUnit
      };

      await api.updateSettings(payload);
      showToast('Settings saved successfully', 'success');
      loadSettings();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    try {
      await api.resetSettings();
      showToast('Settings restored to factory defaults', 'warning');
      setIsResetConfirmOpen(false);
      loadSettings();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (loading && !settings) return <LoadingState message="Loading preferences..." />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">System Settings</h1>
          <p className="page-subtitle">
            Manage local installation properties, energy rate calculations, and simulation cadence
          </p>
        </div>

        <button
          className="btn btn-secondary"
          onClick={() => setIsResetConfirmOpen(true)}
          style={{ color: 'var(--status-error)' }}
        >
          <RotateCcw size={16} /> Reset Defaults
        </button>
      </div>

      <form onSubmit={handleSave}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 24, marginBottom: 28 }}>
          {/* General Information Card */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Home size={18} color="var(--accent-green)" /> General & Localization
              </h3>
            </div>

            <div className="form-group">
              <label className="form-label">Home Identifier Name</label>
              <input
                type="text"
                className="form-control"
                value={homeName}
                onChange={(e) => setHomeName(e.target.value)}
                placeholder="e.g. HomeNova Residence"
                required
              />
              <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                Displayed across headers and notifications
              </span>
            </div>

            <div className="form-group">
              <label className="form-label">System Time Zone</label>
              <select className="form-control" value={timezone} onChange={(e) => setTimezone(e.target.value)}>
                {COMMON_TIMEZONES.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Temperature Scale</label>
              <div style={{ display: 'flex', gap: 10 }}>
                <button
                  type="button"
                  className={`btn ${tempUnit === 'C' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ flex: 1 }}
                  onClick={() => setTempUnit('C')}
                >
                  Celsius (°C)
                </button>
                <button
                  type="button"
                  className={`btn ${tempUnit === 'F' ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ flex: 1 }}
                  onClick={() => setTempUnit('F')}
                >
                  Fahrenheit (°F)
                </button>
              </div>
            </div>
          </div>

          {/* Energy & Tariff Card */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <DollarSign size={18} color="var(--accent-amber)" /> Energy Tariff Configuration
              </h3>
            </div>

            <div className="form-group">
              <label className="form-label">Electricity Cost Rate ($ per kWh)</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                max="5.0"
                className="form-control"
                value={energyTariff}
                onChange={(e) => setEnergyTariff(e.target.value)}
                required
              />
              <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                Applied across all device wattage calculations to estimate daily electricity charges.
              </span>
            </div>

            <div
              style={{
                marginTop: 20,
                padding: '14px 16px',
                background: 'var(--surface-alt)',
                borderRadius: 'var(--radius-md)',
                fontSize: '0.84rem'
              }}
            >
              <div style={{ fontWeight: 600, color: 'var(--primary-dark)', marginBottom: 4 }}>
                Formula Reference:
              </div>
              <div style={{ color: 'var(--text-secondary)' }}>
                <code>kWh = (Device Rated Watts × Operating Hours) ÷ 1000</code>
              </div>
              <div style={{ color: 'var(--text-secondary)', marginTop: 2 }}>
                <code>Total Cost = kWh × Tariff Rate (${energyTariff}/kWh)</code>
              </div>
            </div>
          </div>

          {/* Simulator Engine Configuration */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Radio size={18} color="var(--accent-green)" /> Simulator & Cadence Engine
              </h3>
            </div>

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
                <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>Run Simulator Engine</div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                  Generates realistic ambient sensor telemetry & energy consumption ticks
                </div>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={simulationEnabled}
                  onChange={(e) => setSimulationEnabled(e.target.checked)}
                />
                <span className="toggle-slider" />
              </label>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Simulation Step Interval (Seconds)</label>
              <select
                className="form-control"
                value={simulationInterval}
                onChange={(e) => setSimulationInterval(e.target.value)}
              >
                <option value="2">2 seconds (High frequency)</option>
                <option value="5">5 seconds (Recommended standard)</option>
                <option value="10">10 seconds</option>
                <option value="30">30 seconds (Low resource)</option>
              </select>
              <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                How frequently sensor drifts, automations, and energy readings are recalculated in the background.
              </span>
            </div>
          </div>

          {/* Notifications Preferences */}
          <div className="card">
            <div className="card-header">
              <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Bell size={18} color="var(--accent-green)" /> Notifications & Privacy
              </h3>
            </div>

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
                <div style={{ fontWeight: 600, fontSize: '0.88rem' }}>In-App Notifications</div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-secondary)' }}>
                  Record notifications for rule executions and security events
                </div>
              </div>
              <label className="toggle-switch">
                <input
                  type="checkbox"
                  checked={notificationsEnabled}
                  onChange={(e) => setNotificationsEnabled(e.target.checked)}
                />
                <span className="toggle-slider" />
              </label>
            </div>

            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              HomeNova operates completely self-contained on your local machine. No external cloud credentials,
              subscriptions, telemetry trackers, or third-party webhooks are utilized.
            </div>
          </div>
        </div>

        {/* Save Bar */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 14 }}>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            <Save size={16} /> {saving ? 'Saving...' : 'Save Configuration'}
          </button>
        </div>
      </form>

      {/* Confirm Reset Defaults */}
      <ConfirmModal
        isOpen={isResetConfirmOpen}
        title="Reset All Settings"
        message="Are you sure you want to restore factory default configuration? Your customized home title and tariff rates will be reset."
        confirmText="Reset to Defaults"
        onConfirm={handleResetDefaults}
        onCancel={() => setIsResetConfirmOpen(false)}
      />
    </div>
  );
}
