import React from 'react';

export default function StatCard({ title, value, subtext, icon: Icon, theme = 'green' }) {
  let iconClass = 'stat-icon-green';
  if (theme === 'amber') iconClass = 'stat-icon-amber';
  if (theme === 'dark') iconClass = 'stat-icon-dark';

  return (
    <div className="stat-card">
      <div className={`stat-icon-wrapper ${iconClass}`}>
        {Icon && <Icon size={24} />}
      </div>
      <div className="stat-info">
        <span className="stat-label">{title}</span>
        <span className="stat-value">{value}</span>
        {subtext && <span className="stat-subtext">{subtext}</span>}
      </div>
    </div>
  );
}
