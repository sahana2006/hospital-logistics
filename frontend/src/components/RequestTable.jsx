import { formatDateTime } from '../utils/requestColumns'
import './dashboard-components.css'

function renderCell(column, row) {
  const key = column.key || column
  if (column.render) return column.render(row)

  const value = row[key]
  if (column.format === 'datetime') return formatDateTime(value)
  if (column.format === 'meters') return value != null ? `${value} m` : '—'
  return value ?? '—'
}

function RequestTable({ columns, rows = [], emptyMessage = 'No requests to display.' }) {
  const hasRows = rows.length > 0

  return (
    <div className="request-table-wrap panel">
      <table className="request-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column.key || column}>{column.label || column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {hasRows ? (
            rows.map((row) => (
              <tr key={row.id}>
                {columns.map((column) => {
                  const key = column.key || column
                  return <td key={key}>{renderCell(column, row)}</td>
                })}
              </tr>
            ))
          ) : (
            <tr className="request-table__empty">
              <td colSpan={columns.length}>{emptyMessage}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export default RequestTable
