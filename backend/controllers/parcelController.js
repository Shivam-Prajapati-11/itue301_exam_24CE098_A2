const Customer = require('../models/Customer');
const Hub = require('../models/Hub');
const Parcel = require('../models/Parcel');
const parcelEvents = require('../events/parcelEvents');
const calculateCharge = require('../utils/calculateCharge');

const FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

function generateTrackingId() {
  const randomDigits = Math.floor(100 + Math.random() * 900);
  return `SP${Date.now()}${randomDigits}`;
}

async function createParcel(req, res, next) {
  try {
    const { originHubId, destinationCity, weightKg, serviceType = 'standard' } = req.body;

    if (!originHubId) {
      return res.status(400).json({
        success: false,
        message: 'originHubId is required'
      });
    }

    const originHub = await Hub.findById(originHubId);
    if (!originHub || !originHub.isOperational) {
      return res.status(400).json({
        success: false,
        message: 'Origin hub does not exist or is not operational'
      });
    }

    // Server-side authoritative charge; ignore any client-supplied charge
    const charge = calculateCharge(weightKg, serviceType);
    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId,
      destinationCity: destinationCity.trim(),
      weightKg,
      serviceType,
      charge,
      status: 'booked'
    });

    const customer = await Customer.findById(req.user.id).select('email').lean();
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      customerEmail: customer?.email || ''
    });

    return res.status(201).json({
      success: true,
      parcel
    });
  } catch (err) {
    return next(err);
  }
}

async function getMyParcels(req, res, next) {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .sort({ createdAt: -1 })
      .populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      parcels
    });
  } catch (err) {
    return next(err);
  }
}

async function cancelParcel(req, res, next) {
  try {
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found'
      });
    }

    if (parcel.customerId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden: you can only cancel your own parcels'
      });
    }

    if (parcel.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only parcels with status booked can be cancelled'
      });
    }

    const updated = await Parcel.findOneAndUpdate(
      { _id: parcel._id, customerId: req.user.id, status: 'booked' },
      { $set: { status: 'cancelled' } },
      { new: true }
    );

    if (!updated) {
      return res.status(400).json({
        success: false,
        message: 'Parcel could not be cancelled'
      });
    }

    return res.status(200).json({
      success: true,
      parcel: updated
    });
  } catch (err) {
    return next(err);
  }
}

async function updateParcelStatus(req, res, next) {
  try {
    const { status: nextStatus } = req.body || {};
    const parcel = await Parcel.findById(req.params.id);
    if (!parcel) {
      return res.status(404).json({
        success: false,
        message: 'Parcel not found'
      });
    }

    const currentIndex = FLOW.indexOf(parcel.status);
    const nextIndex = FLOW.indexOf(nextStatus);

    if (currentIndex === -1 || nextIndex === -1 || nextIndex !== currentIndex + 1) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from '${parcel.status}' to '${nextStatus}'`
      });
    }

    const updated = await Parcel.findOneAndUpdate(
      { _id: parcel._id, status: parcel.status },
      { $set: { status: nextStatus } },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(409).json({
        success: false,
        message: 'Parcel status was updated concurrently; please retry'
      });
    }

    return res.status(200).json({
      success: true,
      parcel: updated
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  createParcel,
  getMyParcels,
  cancelParcel,
  updateParcelStatus
};
