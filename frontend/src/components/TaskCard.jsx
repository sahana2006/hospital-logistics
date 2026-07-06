import './dashboard-components.css'

function TaskCard({ label, title, meta }) {
  return (
    <article className="task-card">
      {label ? <span className="task-card__label">{label}</span> : null}
      <h3 className="task-card__title">{title}</h3>
      {meta ? <p className="task-card__meta">{meta}</p> : null}
    </article>
  )
}

export default TaskCard
