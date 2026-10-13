const API_BASE = '/api/v1';

async function handleResponse(res) {
  if (!res.ok) {
    let errorDetail = 'Request failed';
    try {
      const errJson = await res.json();
      errorDetail = errJson.detail || errJson.message || JSON.stringify(errJson);
    } catch {
      errorDetail = res.statusText || `HTTP ${res.status}`;
    }
    throw new Error(errorDetail);
  }
  if (res.status === 204) return null;
  return res.json();
}

export const api = {
  // Dashboard
  getDashboardSummary: () => fetch(`${API_BASE}/dashboard/summary`).then(handleResponse),

  // Rooms
  getRooms: () => fetch(`${API_BASE}/rooms`).then(handleResponse),
  createRoom: (data) => fetch(`${API_BASE}/rooms`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse),
  getRoom: (id) => fetch(`${API_BASE}/rooms/${id}`).then(handleResponse),
  updateRoom: (id, data) => fetch(`${API_BASE}/rooms/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse),
  deleteRoom: (id) => fetch(`${API_BASE}/rooms/${id}`, { method: 'DELETE' }).then(handleResponse),

  // Devices
  getDevices: (params = {}) => {
    const url = new URL(`${window.location.origin}${API_BASE}/devices`);
    Object.keys(params).forEach(k => {
      if (params[k] !== undefined && params[k] !== null && params[k] !== '') {
        url.searchParams.append(k, params[k]);
      }
    });
    return fetch(url).then(handleResponse);
  },
  createDevice: (data) => fetch(`${API_BASE}/devices`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse),
  getDevice: (id) => fetch(`${API_BASE}/devices/${id}`).then(handleResponse),
  updateDevice: (id, data) => fetch(`${API_BASE}/devices/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse),
  deleteDevice: (id) => fetch(`${API_BASE}/devices/${id}`, { method: 'DELETE' }).then(handleResponse),

  // Device Controls
  turnOnDevice: (id) => fetch(`${API_BASE}/devices/${id}/turn-on`, { method: 'POST' }).then(handleResponse),
  turnOffDevice: (id) => fetch(`${API_BASE}/devices/${id}/turn-off`, { method: 'POST' }).then(handleResponse),
  setBrightness: (id, brightness) => fetch(`${API_BASE}/devices/${id}/brightness`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ brightness })
  }).then(handleResponse),
  setThermostat: (id, target_temperature) => fetch(`${API_BASE}/devices/${id}/thermostat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ target_temperature })
  }).then(handleResponse),
  simulateSensor: (id, data) => fetch(`${API_BASE}/devices/${id}/simulate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse),

  // Automations
  getAutomations: () => fetch(`${API_BASE}/automations`).then(handleResponse),
  createAutomation: (data) => fetch(`${API_BASE}/automations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse),
  getAutomation: (id) => fetch(`${API_BASE}/automations/${id}`).then(handleResponse),
  updateAutomation: (id, data) => fetch(`${API_BASE}/automations/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse),
  deleteAutomation: (id) => fetch(`${API_BASE}/automations/${id}`, { method: 'DELETE' }).then(handleResponse),
  executeAutomation: (id) => fetch(`${API_BASE}/automations/${id}/execute`, { method: 'POST' }).then(handleResponse),
  getAutomationHistory: (id) => fetch(`${API_BASE}/automations/${id}/history`).then(handleResponse),

  // Energy
  getEnergySummary: () => fetch(`${API_BASE}/energy/summary`).then(handleResponse),
  getEnergyAnalytics: () => fetch(`${API_BASE}/energy/analytics`).then(handleResponse),

  // Security
  getSecurityStatus: () => fetch(`${API_BASE}/security/status`).then(handleResponse),
  armSecurity: (mode) => fetch(`${API_BASE}/security/arm`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode })
  }).then(handleResponse),
  disarmSecurity: () => fetch(`${API_BASE}/security/disarm`, { method: 'POST' }).then(handleResponse),
  getSecurityEvents: (severity, limit = 50) => {
    let url = `${API_BASE}/security/events?limit=${limit}`;
    if (severity) url += `&severity=${severity}`;
    return fetch(url).then(handleResponse);
  },

  // Activity
  getActivityLogs: (params = {}) => {
    const url = new URL(`${window.location.origin}${API_BASE}/activity`);
    Object.keys(params).forEach(k => {
      if (params[k]) url.searchParams.append(k, params[k]);
    });
    return fetch(url).then(handleResponse);
  },

  // Notifications
  getNotifications: (unreadOnly = false) => fetch(`${API_BASE}/notifications?unread_only=${unreadOnly}`).then(handleResponse),
  markNotificationRead: (id) => fetch(`${API_BASE}/notifications/${id}/read`, { method: 'POST' }).then(handleResponse),
  markAllNotificationsRead: () => fetch(`${API_BASE}/notifications/read-all`, { method: 'POST' }).then(handleResponse),
  clearAllNotifications: () => fetch(`${API_BASE}/notifications`, { method: 'DELETE' }).then(handleResponse),

  // Settings
  getSettings: () => fetch(`${API_BASE}/settings`).then(handleResponse),
  updateSettings: (data) => fetch(`${API_BASE}/settings`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  }).then(handleResponse),
  resetSettings: () => fetch(`${API_BASE}/settings/reset-defaults`, { method: 'POST' }).then(handleResponse)
};
