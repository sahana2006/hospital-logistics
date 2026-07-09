import './dashboard-components.css'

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
                  const value = column.render ? column.render(row) : row[key]
                  return <td key={key}>{value ?? '—'}</td>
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
