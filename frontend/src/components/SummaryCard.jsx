import './dashboard-components.css'

function SummaryCard({ label, value = '—', hint }) {
  return (
    <article className="summary-card">
      <span className="summary-card__label">{label}</span>
      <strong className="summary-card__value">{value}</strong>
      {hint ? <span className="summary-card__hint">{hint}</span> : null}
    </article>
  )
}

export default SummaryCard
