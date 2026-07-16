export function formatDateTime(value) {
  if (!value) return '—'
  return new Date(value).toLocaleString()
}

export const NURSE_OVERVIEW_COLUMNS = [
  { key: 'request_id', label: 'Request ID' },
  { key: 'request_type_display', label: 'Type' },
  { key: 'pickup_location_name', label: 'Pickup' },
  { key: 'destination_location_name', label: 'Destination' },
  { key: 'assigned_porter_name', label: 'Assigned Porter' },
  { key: 'status_display', label: 'Status' },
  { key: 'route_display', label: 'Route' },
  { key: 'eta_display', label: 'ETA' },
  { key: 'created_at', label: 'Created', format: 'datetime' },
]

export const NURSE_HISTORY_COLUMNS = [
  { key: 'request_id', label: 'Request ID' },
  { key: 'request_type_display', label: 'Type' },
  { key: 'pickup_location_name', label: 'Pickup' },
  { key: 'destination_location_name', label: 'Destination' },
  { key: 'assigned_porter_name', label: 'Porter' },
  { key: 'route_display', label: 'Route' },
  { key: 'eta_display', label: 'Duration' },
  { key: 'completed_at', label: 'Completed', format: 'datetime' },
  { key: 'status_display', label: 'Status' },
]

export const PORTER_HISTORY_COLUMNS = [
  { key: 'request_id', label: 'Request ID' },
  { key: 'request_type_display', label: 'Type' },
  { key: 'pickup_location_name', label: 'Pickup' },
  { key: 'destination_location_name', label: 'Destination' },
  { key: 'route_display', label: 'Route' },
  { key: 'route_distance', label: 'Distance', format: 'meters' },
  { key: 'eta_display', label: 'Travel Time' },
  { key: 'completed_at', label: 'Completed', format: 'datetime' },
  { key: 'status_display', label: 'Status' },
]

export function mapNurseRequestRows(requests) {
  return requests.map((request) => ({
    ...request,
    assigned_porter_name: request.assigned_porter_name || '—',
    route_display: request.route_display || '—',
    eta_display: request.eta_display || '—',
  }))
}

export function mapPorterTaskRows(tasks) {
  return tasks.map((task) => ({
    ...task,
    route_display: task.route_display || '—',
    eta_display: task.eta_display || '—',
  }))
}
