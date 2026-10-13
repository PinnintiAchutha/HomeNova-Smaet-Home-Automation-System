import React from 'react';
import { X, CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

export default function ExecutionHistoryModal({ isOpen, onClose, automation, history }) {
  if (!isOpen || !automation) return null;

  return (
    <div className="modal-overlay">
      <div className="modal-content" style={{ maxWidth: 600 }}>
        <div className="modal-header">
          <div>
            <h3 className="modal-title">Execution History</h3>
            <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
              Rule: {automation.name}
            </div>
          </div>
          <button className="modal-close-btn" onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <div style={{ maxHeight: 420, overflowY: 'auto' }}>
          {history && history.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {history.map((record) => {
                let statusColor = 'var(--status-success)';
                let StatusIcon = CheckCircle2;
                if (record.status === 'failed') {
                  statusColor = 'var(--status-error)';
                  StatusIcon = XCircle;
                } else if (record.status === 'skipped') {
                  statusColor = 'var(--status-warning)';
                  StatusIcon = AlertTriangle;
                }

                return (
                  <div
                    key={record.id}
                    style={{
                      padding: '12px 14px',
                      background: 'var(--surface-alt)',
                      borderRadius: 'var(--radius-md)',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 12
                    }}
                  >
                    <div style={{ color: statusColor, marginTop: 2 }}>
                      <StatusIcon size={18} />
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <span style={{ fontWeight: 700, fontSize: '0.86rem', textTransform: 'uppercase', color: statusColor }}>
                          {record.status}
                        </span>
                        <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)' }}>
                          {new Date(record.triggered_at).toLocaleString([], {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit'
                          })}
                        </span>
                      </div>
                      <div style={{ fontSize: '0.82rem', color: 'var(--text-primary)', marginTop: 4 }}>
                        {record.details || 'Executed successfully'}
                      </div>
                      <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: 4 }}>
                        Duration: {record.execution_duration_ms}ms
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: '36px 12px', color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              No execution records recorded for this rule yet.
            </div>
          )}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 20 }}>
          <button className="btn btn-secondary" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
