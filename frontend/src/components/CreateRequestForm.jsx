import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchHospitalLocations } from '../api/hospital'
import { createRequest } from '../api/logistics'
import { getErrorMessage } from '../api/client'
import './dashboard-components.css'

const REQUEST_TYPES = [
  { value: 'PATIENT_TRANSFER', label: 'Patient Transfer' },
  { value: 'BLOOD_SAMPLE', label: 'Blood Sample' },
  { value: 'MEDICINE_DELIVERY', label: 'Medicine Delivery' },
  { value: 'EQUIPMENT_MOVEMENT', label: 'Equipment Movement' },
  { value: 'WHEELCHAIR_REQUEST', label: 'Wheelchair Request' },
  { value: 'OXYGEN_CYLINDER', label: 'Oxygen Cylinder' },
]

const PRIORITIES = [
  { value: 'LOW', label: 'Low' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HIGH', label: 'High' },
  { value: 'EMERGENCY', label: 'Emergency' },
]

const INITIAL_FORM = {
  request_type: '',
  pickup_location: '',
  destination_location: '',
  priority: 'MEDIUM',
  notes: '',
}

function CreateRequestForm({ onSuccess }) {
  const navigate = useNavigate()
  const [form, setForm] = useState(INITIAL_FORM)
  const [locations, setLocations] = useState([])
  const [isLoadingLocations, setIsLoadingLocations] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    let cancelled = false

    async function loadLocations() {
      setIsLoadingLocations(true)
      setError('')

      try {
        const data = await fetchHospitalLocations()
        if (!cancelled) {
          setLocations(data)
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(getErrorMessage(loadError, 'Unable to load hospital locations.'))
        }
      } finally {
        if (!cancelled) {
          setIsLoadingLocations(false)
        }
      }
    }

    loadLocations()

    return () => {
      cancelled = true
    }
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
    setError('')
    setSuccess('')
  }

  const validateForm = () => {
    if (!form.request_type) return 'Request type is required.'
    if (!form.pickup_location) return 'Pickup location is required.'
    if (!form.destination_location) return 'Destination location is required.'
    if (form.pickup_location === form.destination_location) {
      return 'Pickup and destination must be different.'
    }
    if (!form.priority) return 'Priority is required.'
    return ''
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccess('')

    const validationError = validateForm()
    if (validationError) {
      setError(validationError)
      return
    }

    setIsSubmitting(true)

    try {
      const response = await createRequest({
        request_type: form.request_type,
        pickup_location: Number(form.pickup_location),
        destination_location: Number(form.destination_location),
        priority: form.priority,
        notes: form.notes.trim(),
      })

      setSuccess(response.message || 'Request created successfully.')
      setForm(INITIAL_FORM)

      if (onSuccess) {
        onSuccess(response.request)
      } else {
        navigate('/dashboard/nurse/active-requests')
      }
    } catch (submitError) {
      setError(getErrorMessage(submitError, 'Unable to submit request.'))
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleReset = () => {
    setForm(INITIAL_FORM)
    setError('')
    setSuccess('')
  }

  const isDisabled = isLoadingLocations || isSubmitting

  return (
    <section className="panel">
      <form className="form-shell" onSubmit={handleSubmit}>
        {error ? <p className="form-feedback form-feedback--error">{error}</p> : null}
        {success ? <p className="form-feedback form-feedback--success">{success}</p> : null}

        <div className="form-field">
          <label htmlFor="request_type">Request type</label>
          <select
            id="request_type"
            name="request_type"
            value={form.request_type}
            onChange={handleChange}
            disabled={isDisabled}
            required
          >
            <option value="">Select request type</option>
            {REQUEST_TYPES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="pickup_location">Pickup location</label>
          <select
            id="pickup_location"
            name="pickup_location"
            value={form.pickup_location}
            onChange={handleChange}
            disabled={isDisabled}
            required
          >
            <option value="">
              {isLoadingLocations ? 'Loading locations...' : 'Select pickup location'}
            </option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name} (Floor {location.floor})
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="destination_location">Destination</label>
          <select
            id="destination_location"
            name="destination_location"
            value={form.destination_location}
            onChange={handleChange}
            disabled={isDisabled}
            required
          >
            <option value="">
              {isLoadingLocations ? 'Loading locations...' : 'Select destination'}
            </option>
            {locations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.name} (Floor {location.floor})
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="priority">Priority</label>
          <select
            id="priority"
            name="priority"
            value={form.priority}
            onChange={handleChange}
            disabled={isDisabled}
            required
          >
            {PRIORITIES.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            name="notes"
            value={form.notes}
            onChange={handleChange}
            placeholder="Add any special instructions for the porter team"
            disabled={isDisabled}
          />
        </div>

        <div className="form-actions">
          <button
            type="submit"
            className="btn-dashboard btn-dashboard--primary"
            disabled={isDisabled}
          >
            {isSubmitting ? 'Submitting...' : 'Submit request'}
          </button>
          <button
            type="reset"
            className="btn-dashboard btn-dashboard--secondary"
            onClick={handleReset}
            disabled={isSubmitting}
          >
            Clear form
          </button>
        </div>
      </form>
    </section>
  )
}

export default CreateRequestForm
