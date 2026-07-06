import './dashboard-components.css'

function CreateRequestForm() {
  return (
    <section className="panel">
      <form className="form-shell" onSubmit={(event) => event.preventDefault()}>
        <div className="form-field">
          <label htmlFor="request-type">Request type</label>
          <select id="request-type" name="requestType" defaultValue="" disabled>
            <option value="">Select request type</option>
            <option value="transport">Patient transport</option>
            <option value="equipment">Equipment movement</option>
            <option value="supplies">Supply delivery</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="pickup-location">Pickup location</label>
          <input id="pickup-location" name="pickupLocation" type="text" placeholder="Ward or room" disabled />
        </div>

        <div className="form-field">
          <label htmlFor="destination">Destination</label>
          <input id="destination" name="destination" type="text" placeholder="Destination ward or department" disabled />
        </div>

        <div className="form-field">
          <label htmlFor="priority">Priority</label>
          <select id="priority" name="priority" defaultValue="" disabled>
            <option value="">Select priority</option>
            <option value="routine">Routine</option>
            <option value="urgent">Urgent</option>
            <option value="stat">STAT</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            name="notes"
            placeholder="Add any special instructions for the porter team"
            disabled
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-dashboard btn-dashboard--primary" disabled>
            Submit request
          </button>
          <button type="reset" className="btn-dashboard btn-dashboard--secondary" disabled>
            Clear form
          </button>
        </div>
      </form>
    </section>
  )
}

export default CreateRequestForm
