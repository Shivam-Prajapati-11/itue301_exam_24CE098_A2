import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ParcelCard from '../components/ParcelCard';
import { useAuth } from '../context/AuthContext';
import { cancelParcel, fetchMyParcels } from '../services/api';

const STATUS_OPTIONS = [
  'All',
  'booked',
  'in-transit',
  'out-for-delivery',
  'delivered',
  'cancelled'
];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionError, setActionError] = useState('');
  const [actionSuccess, setActionSuccess] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');

  useEffect(() => {
    let ignore = false;

    async function loadParcels() {
      setLoading(true);
      setError('');
      try {
        const data = await fetchMyParcels(token);
        if (!ignore) {
          setParcels(Array.isArray(data.parcels) ? data.parcels : Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (ignore) return;
        if (err.status === 401) {
          logout();
          navigate('/', { replace: true });
          return;
        }
        setError('Unable to load your parcels. Please try again.');
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    if (token) {
      loadParcels();
    }

    return () => {
      ignore = true;
    };
  }, [token, logout, navigate]);

  async function handleCancel(trackingId) {
    const target = parcels.find((p) => p.trackingId === trackingId);
    if (!target?._id) return;

    const confirmed = window.confirm(
      `Are you sure you want to cancel parcel ${trackingId} to ${target.destinationCity}?`
    );
    if (!confirmed) return;

    setActionError('');
    setActionSuccess('');
    try {
      const data = await cancelParcel(token, target._id);
      const updated = data.parcel || data;
      setParcels((prev) =>
        prev.map((parcel) =>
          parcel._id === target._id ? { ...parcel, ...updated } : parcel
        )
      );
      setActionSuccess(`Parcel ${trackingId} has been cancelled.`);
    } catch (err) {
      if (err.status === 401) {
        logout();
        navigate('/', { replace: true });
        return;
      }
      setActionError(err.message || 'Could not cancel parcel.');
    }
  }

  const filteredParcels =
    statusFilter === 'All'
      ? parcels
      : parcels.filter((parcel) => parcel.status === statusFilter);

  return (
    <section className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">My Parcels</h1>
          {!loading && !error && (
            <p className="page-meta">
              Showing {filteredParcels.length} of {parcels.length} parcel{parcels.length === 1 ? '' : 's'}
            </p>
          )}
        </div>

        <div className="filter-bar">
          <label htmlFor="status-filter" className="filter-label">
            Status:
          </label>
          <select
            id="status-filter"
            className="filter-select"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            {STATUS_OPTIONS.map((status) => (
              <option key={status} value={status}>
                {status === 'All' ? 'All statuses' : status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loading && (
        <div className="loading-box" role="status">
          <span className="spinner spinner-dark" aria-hidden="true" />
          <span>Loading your parcels...</span>
        </div>
      )}

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}
      {actionError && (
        <div className="alert alert-error" role="alert">
          {actionError}
        </div>
      )}
      {actionSuccess && (
        <div className="alert alert-success" role="status">
          {actionSuccess}
        </div>
      )}

      {!loading && !error && filteredParcels.length === 0 && (
        <div className="empty-state">
          <h2>
            {parcels.length === 0 ? 'No parcels booked yet' : 'No matching parcels'}
          </h2>
          <p className="subtitle">
            {parcels.length === 0
              ? 'Book your first courier shipment to track it here.'
              : `No parcels currently have status "${statusFilter}".`}
          </p>
          {parcels.length === 0 ? (
            <Link to="/book" className="btn btn-primary">
              Book a Parcel
            </Link>
          ) : (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setStatusFilter('All')}
            >
              Show All Parcels
            </button>
          )}
        </div>
      )}

      {!loading && !error && filteredParcels.length > 0 && (
        <div className="parcel-grid">
          {filteredParcels.map((parcel) => (
            <ParcelCard
              key={parcel._id || parcel.trackingId}
              trackingId={parcel.trackingId}
              destinationCity={parcel.destinationCity}
              weightKg={parcel.weightKg}
              serviceType={parcel.serviceType}
              status={parcel.status}
              charge={parcel.charge}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </section>
  );
}
