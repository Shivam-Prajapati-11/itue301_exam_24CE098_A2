import { useState } from 'react';

const TEMP_HUBS = [
  { _id: 'hub-1', name: 'Ahmedabad Central Hub', city: 'Ahmedabad', isOperational: true },
  { _id: 'hub-2', name: 'Vadodara Express Hub', city: 'Vadodara', isOperational: true },
  { _id: 'hub-3', name: 'Surat South Hub', city: 'Surat', isOperational: false }
];

export default function BookParcelPage() {
  const [originHubId, setOriginHubId] = useState(TEMP_HUBS[0]._id);
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('2');
  const [serviceType, setServiceType] = useState('standard');
  const [confirmation, setConfirmation] = useState('');

  // Derived during render from form state (not stored in useState)
  const numericWeight = Number(weightKg);
  const estimatedCharge =
    numericWeight > 0
      ? Math.round((50 + 20 * numericWeight) * (serviceType === 'express' ? 1.5 : 1))
      : 0;

  function handleSubmit(e) {
    e.preventDefault();
    if (!destinationCity.trim() || numericWeight < 0.1 || numericWeight > 30) {
      setConfirmation('Enter a destination city and weight between 0.1 and 30 kg.');
      return;
    }

    const demoTrackingId = `SP${Date.now().toString().slice(-6)}`;
    setConfirmation(
      `Preview booking created for ${destinationCity.trim()} (${serviceType}, ${numericWeight} kg). Estimated charge: ₹${estimatedCharge}. Tracking ID: ${demoTrackingId}`
    );
  }

  return (
    <section className="page-container">
      <div className="card form-card">
        <h1>Book a Parcel</h1>
        <p className="subtitle">Enter shipment details to calculate charges and book.</p>

        <form onSubmit={handleSubmit} className="form-stack">
          <label className="form-field">
            <span>Origin Hub</span>
            <select
              value={originHubId}
              onChange={(e) => setOriginHubId(e.target.value)}
              required
            >
              {TEMP_HUBS.map((hub) => (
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

          <label className="form-field">
            <span>Service Type</span>
            <select
              value={serviceType}
              onChange={(e) => setServiceType(e.target.value)}
            >
              <option value="standard">standard</option>
              <option value="express">express</option>
            </select>
          </label>

          <div className="charge-preview">
            Estimated charge: ₹{estimatedCharge}
          </div>

          <button type="submit" className="btn btn-primary">
            Book Parcel
          </button>
        </form>

        {confirmation && <p className="info-banner">{confirmation}</p>}
      </div>
    </section>
  );
}
