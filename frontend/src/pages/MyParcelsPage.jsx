import { useState } from 'react';
import ParcelCard from '../components/ParcelCard';

const INITIAL_DEMO_PARCELS = [
  {
    _id: 'p1',
    trackingId: 'SP100101',
    destinationCity: 'Mumbai',
    weightKg: 2,
    serviceType: 'express',
    status: 'booked',
    charge: 135
  },
  {
    _id: 'p2',
    trackingId: 'SP100102',
    destinationCity: 'Pune',
    weightKg: 3,
    serviceType: 'standard',
    status: 'in-transit',
    charge: 110
  },
  {
    _id: 'p3',
    trackingId: 'SP100103',
    destinationCity: 'Delhi',
    weightKg: 1.5,
    serviceType: 'express',
    status: 'out-for-delivery',
    charge: 120
  },
  {
    _id: 'p4',
    trackingId: 'SP100104',
    destinationCity: 'Rajkot',
    weightKg: 4,
    serviceType: 'standard',
    status: 'delivered',
    charge: 130
  },
  {
    _id: 'p5',
    trackingId: 'SP100105',
    destinationCity: 'Jaipur',
    weightKg: 1,
    serviceType: 'standard',
    status: 'cancelled',
    charge: 70
  }
];

export default function MyParcelsPage() {
  const [parcels, setParcels] = useState(INITIAL_DEMO_PARCELS);

  function handleCancel(trackingId) {
    setParcels((prev) =>
      prev.map((parcel) =>
        parcel.trackingId === trackingId ? { ...parcel, status: 'cancelled' } : parcel
      )
    );
  }

  return (
    <section className="page-container">
      <div className="page-header">
        <h1>My Parcels</h1>
      </div>

      <div className="parcel-grid">
        {parcels.map((parcel) => (
          <ParcelCard
            key={parcel.trackingId}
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
    </section>
  );
}
