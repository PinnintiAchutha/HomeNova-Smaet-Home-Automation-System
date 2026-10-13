import React from 'react';
import { Inbox } from 'lucide-react';

export default function EmptyState({ title = 'No items found', description = 'Try adjusting your search or add a new record.', icon: Icon = Inbox, actionText, onAction }) {
  return (
    <div className="empty-state">
      <div className="empty-icon">
        <Icon size={28} />
      </div>
      <div className="empty-title">{title}</div>
      <div className="empty-desc">{description}</div>
      {actionText && onAction && (
        <button className="btn btn-primary btn-sm" onClick={onAction}>
          {actionText}
        </button>
      )}
    </div>
  );
}
