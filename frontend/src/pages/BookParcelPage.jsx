import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { bookParcel, fetchHubs } from '../services/api';

export default function BookParcelPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('2');
  const [serviceType, setServiceType] = useState('standard');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [bookedTrackingId, setBookedTrackingId] = useState('');

  // Derived during render from form state (not stored in useState)
  const numericWeight = Number(weightKg);
  const estimatedCharge =
    numericWeight > 0
      ? Math.round((50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  useEffect(() => {
    let ignore = false;

    async function loadHubs() {
      setHubsLoading(true);
      try {
        const data = await fetchHubs();
        const list = Array.isArray(data.hubs) ? data.hubs : Array.isArray(data) ? data : [];
        if (!ignore) {
          setHubs(list);
          if (list.length > 0) {
            const firstOperational = list.find((h) => h.isOperational);
            setOriginHubId((firstOperational || list[0])._id);
          }
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message || 'Unable to load origin hubs.');
        }
      } finally {
        if (!ignore) {
          setHubsLoading(false);
        }
      }
    }

    loadHubs();

    return () => {
      ignore = true;
    };
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setBookedTrackingId('');

    if (!originHubId) {
      setError('Please select an origin hub.');
      return;
    }
    if (!destinationCity.trim()) {
      setError('Destination city is required.');
      return;
    }
    if (!Number.isFinite(numericWeight) || numericWeight < 0.1 || numericWeight > 30) {
      setError('Weight must be between 0.1 kg and 30 kg.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await bookParcel(token, {
        originHubId,
        destinationCity: destinationCity.trim(),
        weightKg: numericWeight,
        serviceType
      });
      const parcel = data.parcel || data;
      setBookedTrackingId(parcel.trackingId || '');
      setDestinationCity('');
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setError(err.message || 'Failed to book parcel.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="page-container">
      <div className="card form-card">
        <h1 className="card-title">Book a Parcel</h1>
        <p className="subtitle">Enter shipment details to calculate charges and book.</p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {bookedTrackingId && (
          <div className="alert alert-success" role="status">
            Parcel booked successfully! Tracking ID: <strong>{bookedTrackingId}</strong>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-stack" noValidate>
          <label className="form-field">
            <span>Origin Hub</span>
            <select
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              disabled={hubsLoading || hubs.length === 0}
              required
            >
              {hubsLoading && <option value="">Loading hubs...</option>}
              {!hubsLoading && hubs.length === 0 && (
                <option value="">No hubs available</option>
              )}
              {hubs.map((hub) => (
                <option key={hub._id} value={hub._id}>
                  {hub.name} ({hub.city}){hub.isOperational ? '' : ' — Inactive'}
                </option>
              ))}
            </select>
          </label>

          <label className="form-field">
            <span>Destination City</span>
            <input
              type="text"
              value={destinationCity}
              onChange={(e) => setDestinationCity(e.target.value)}
              placeholder="e.g. Mumbai"
              required
            />
          </label>

          <label className="form-field">
            <span>Weight (kg)</span>
            <input
              type="number"
              step="0.1"
              min="0.1"
              max="30"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              required
            />
          </label>

          <div className="form-field">
            <span>Service Type</span>
            <div className="service-selector" role="radiogroup" aria-label="Service Type">
              <button
                type="button"
                role="radio"
                aria-checked={serviceType === 'standard'}
                className={`service-option ${serviceType === 'standard' ? 'service-option-active' : ''}`}
                onClick={() => setServiceType('standard')}
              >
                <span className="service-name">Standard</span>
                <span className="service-desc">Base rate (₹50 + ₹20/kg)</span>
              </button>

              <button
                type="button"
                role="radio"
                aria-checked={serviceType === 'express'}
                className={`service-option ${serviceType === 'express' ? 'service-option-active' : ''}`}
                onClick={() => setServiceType('express')}
              >
                <span className="service-name">Express</span>
                <span className="service-desc">Priority 1.5x rate</span>
              </button>
            </div>
          </div>

          <div className="charge-preview">
            <span className="charge-label">Estimated charge:</span>
            <span className="charge-amount">₹{estimatedCharge}</span>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting || hubsLoading}
          >
            {submitting ? (
              <span className="btn-loading">
                <span className="spinner" aria-hidden="true" />
                Booking parcel...
              </span>
            ) : (
              'Book Parcel'
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
