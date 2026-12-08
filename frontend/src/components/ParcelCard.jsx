const STATUS_COLORS = {
  booked: '#2563eb',
  'in-transit': '#ea580c',
  'out-for-delivery': '#7c3aed',
  delivered: '#16a34a',
  cancelled: '#6b7280'
};

export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel
}) {
  const badgeColor = STATUS_COLORS[status] || '#6b7280';

  return (
    <article className="parcel-card">
      <div className="parcel-card-header">
        <span className="tracking-id">{trackingId}</span>
        <div className="parcel-badges">
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
          <span
            className="status-pill"
            style={{ backgroundColor: badgeColor }}
          >
            {status}
          </span>
        </div>
      </div>

      <div className="parcel-card-body">
        <div className="parcel-row">
          <span className="parcel-label">Destination</span>
          <span className="parcel-value">{destinationCity}</span>
        </div>
        <div className="parcel-row">
          <span className="parcel-label">Weight</span>
          <span className="parcel-value">{weightKg} kg</span>
        </div>
        <div className="parcel-row">
          <span className="parcel-label">Service</span>
          <span className="parcel-value parcel-capitalize">{serviceType}</span>
        </div>
        <div className="parcel-row">
          <span className="parcel-label">Charge</span>
          <span className="parcel-value parcel-charge">₹{charge}</span>
        </div>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn btn-danger btn-full"
            onClick={() => onCancel(trackingId)}
          >
            Cancel Parcel
          </button>
        </div>
      )}
    </article>
  );
}
