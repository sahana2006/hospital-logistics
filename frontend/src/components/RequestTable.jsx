import './dashboard-components.css'

function RequestTable({ columns, emptyMessage = 'No requests to display.' }) {
  return (
    <div className="request-table-wrap panel">
      <table className="request-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th key={column}>{column}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr className="request-table__empty">
            <td colSpan={columns.length}>{emptyMessage}</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

export default RequestTable
