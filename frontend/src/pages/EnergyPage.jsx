import React, { useState, useEffect } from 'react';
import {
  Zap,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Layers,
  Activity,
  Calendar,
  Clock,
  Info
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import StatCard from '../components/common/StatCard';
import LoadingState from '../components/common/LoadingState';
import { api } from '../services/api';
import { useToast } from '../context/ToastContext';

const PIE_COLORS = ['#748568', '#D5A34A', '#252820', '#47845C', '#8C9A82', '#E1B86D'];

export default function EnergyPage() {
  const { showToast } = useToast();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chartView, setChartView] = useState('hourly'); // 'hourly' or 'daily'

  const loadAnalytics = async () => {
    try {
      const data = await api.getEnergyAnalytics();
      setAnalytics(data);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAnalytics();
    const interval = setInterval(loadAnalytics, 10000); // refresh every 10s
    return () => clearInterval(interval);
  }, []);

  if (loading && !analytics) return <LoadingState message="Loading energy telemetry..." />;

  const summary = analytics?.summary || {};
  const hourly = analytics?.hourly || [];
  const daily = analytics?.daily || [];
  const byRoom = analytics?.by_room || [];
  const byDevice = analytics?.by_device || [];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Energy Analytics & Telemetry</h1>
          <p className="page-subtitle">
            Real-time power draw metrics, projected electricity cost, and consumption breakdown
          </p>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 6,
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-md)',
            padding: 4
          }}
        >
          <button
            className={`btn btn-sm ${chartView === 'hourly' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ border: 'none' }}
            onClick={() => setChartView('hourly')}
          >
            <Clock size={14} /> Today (Hourly)
          </button>
          <button
            className={`btn btn-sm ${chartView === 'daily' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ border: 'none' }}
            onClick={() => setChartView('daily')}
          >
            <Calendar size={14} /> 7-Day Trend
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid-summary" style={{ marginBottom: 28 }}>
        <StatCard
          title="Today's Consumption"
          value={`${summary.today_kwh || 0} kWh`}
          subtext={`Yesterday: ${summary.yesterday_kwh || 0} kWh`}
          icon={Zap}
          theme="amber"
        />
        <StatCard
          title="Estimated Cost Today"
          value={`$${summary.today_cost || '0.00'}`}
          subtext={`Tariff: $${summary.tariff_rate}/kWh`}
          icon={DollarSign}
          theme="green"
        />
        <StatCard
          title="Current Power Draw"
          value={`${summary.current_power_draw_watts || 0} W`}
          subtext={`${summary.active_power_devices || 0} load devices running`}
          icon={Activity}
          theme="dark"
        />
        <StatCard
          title="Consumption Delta"
          value={`${summary.percent_change_yesterday > 0 ? '+' : ''}${summary.percent_change_yesterday || 0}%`}
          subtext="Compared to yesterday"
          icon={summary.percent_change_yesterday > 0 ? TrendingUp : TrendingDown}
          theme={summary.percent_change_yesterday > 0 ? 'amber' : 'green'}
        />
      </div>

      {/* Main Consumption Chart */}
      <div className="card" style={{ marginBottom: 30 }}>
        <div className="card-header">
          <div>
            <h3 className="card-title">
              {chartView === 'hourly' ? 'Today’s Hourly Energy Curve (kWh)' : 'Past 7 Days Consumption Trend (kWh)'}
            </h3>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>
              Calculated dynamically from active device watt ratings and run durations
            </span>
          </div>
        </div>

        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer width="100%" height="100%">
            {chartView === 'hourly' ? (
              <AreaChart data={hourly} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="energyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#748568" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#748568" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7DF" />
                <XAxis dataKey="label" stroke="#777C72" fontSize={12} />
                <YAxis stroke="#777C72" fontSize={12} unit=" kWh" />
                <Tooltip
                  contentStyle={{
                    background: '#FFFFFF',
                    border: '1px solid #E5E7DF',
                    borderRadius: 8,
                    fontSize: 12
                  }}
                  formatter={(val) => [`${val} kWh`, 'Energy']}
                />
                <Area type="monotone" dataKey="kwh" stroke="#748568" strokeWidth={2.5} fillOpacity={1} fill="url(#energyGrad)" />
              </AreaChart>
            ) : (
              <BarChart data={daily} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7DF" />
                <XAxis dataKey="label" stroke="#777C72" fontSize={12} />
                <YAxis stroke="#777C72" fontSize={12} unit=" kWh" />
                <Tooltip
                  contentStyle={{
                    background: '#FFFFFF',
                    border: '1px solid #E5E7DF',
                    borderRadius: 8,
                    fontSize: 12
                  }}
                  formatter={(val) => [`${val} kWh`, 'Energy']}
                />
                <Bar dataKey="kwh" fill="#748568" radius={[6, 6, 0, 0]} />
              </BarChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      {/* Two columns: Consumption by Room & Top Devices Table */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: 24 }}>
        {/* By Room */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Consumption by Room Zone</h3>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {byRoom.map((r, i) => (
              <div key={r.room_id || i}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', marginBottom: 4 }}>
                  <span style={{ fontWeight: 600, color: 'var(--primary-dark)' }}>{r.room_name}</span>
                  <span style={{ color: 'var(--text-secondary)' }}>
                    {r.kwh} kWh ({r.percentage}%) • ${r.cost}
                  </span>
                </div>
                <div style={{ height: 8, background: 'var(--surface-alt)', borderRadius: 4, overflow: 'hidden' }}>
                  <div
                    style={{
                      height: '100%',
                      width: `${Math.min(100, Math.max(0, r.percentage))}%`,
                      background: PIE_COLORS[i % PIE_COLORS.length],
                      borderRadius: 4
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Top Devices Table */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Top Consuming Appliances</h3>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.85rem' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid var(--border-light)', textAlign: 'left', color: 'var(--text-secondary)' }}>
                  <th style={{ padding: '8px 10px' }}>Device</th>
                  <th style={{ padding: '8px 10px' }}>Room</th>
                  <th style={{ padding: '8px 10px' }}>Total (kWh)</th>
                  <th style={{ padding: '8px 10px' }}>Cost</th>
                </tr>
              </thead>
              <tbody>
                {byDevice.map((d, idx) => (
                  <tr key={d.device_id || idx} style={{ borderBottom: '1px solid var(--border-light)' }}>
                    <td style={{ padding: '10px 10px', fontWeight: 600, color: 'var(--primary-dark)' }}>
                      {d.device_name}
                    </td>
                    <td style={{ padding: '10px 10px', color: 'var(--text-secondary)' }}>{d.room_name}</td>
                    <td style={{ padding: '10px 10px', fontWeight: 600 }}>{d.kwh}</td>
                    <td style={{ padding: '10px 10px', color: 'var(--accent-amber)', fontWeight: 600 }}>${d.cost}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
