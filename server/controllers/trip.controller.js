import Trip from '../models/Trip.model.js';
import Itinerary from '../models/Itinerary.model.js';
import User from '../models/User.model.js';

export const createTrip = async (req, res) => {
  try {
    const { destination, startDate, endDate, budget, description } = req.body;

    const trip = await Trip.create({
      owner: req.user._id,
      members: [req.user._id],
      destination,
      startDate,
      endDate,
      budget,
      description: description || ''
    });

    const io = req.app.get('io');
    io.to(`trip-${trip._id}`).emit('trip-updated', trip);

    res.status(201).json(trip);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getMyTrips = async (req, res) => {
  try {
    const trips = await Trip.find({
      $or: [
        { owner: req.user._id },
        { members: req.user._id }
      ]
    })
    .populate('owner', 'name email avatar')
    .populate('members', 'name email avatar')
    .sort({ createdAt: -1 });

    res.json(trips);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const getTripById = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id)
      .populate('owner', 'name email avatar')
      .populate('members', 'name email avatar');

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    // Check if user is owner or member
    const isAuthorized = trip.owner._id.toString() === req.user._id.toString() ||
                        trip.members.some(m => m._id.toString() === req.user._id.toString());

    if (!isAuthorized) {
      return res.status(403).json({ message: 'Not authorized to view this trip' });
    }

    res.json(trip);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const updateTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (trip.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this trip' });
    }

    const updatedTrip = await Trip.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
    .populate('owner', 'name email avatar')
    .populate('members', 'name email avatar');

    const io = req.app.get('io');
    io.to(`trip-${updatedTrip._id}`).emit('trip-updated', updatedTrip);

    res.json(updatedTrip);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const deleteTrip = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (trip.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this trip' });
    }

    await Trip.findByIdAndDelete(req.params.id);
    
    // Also delete related itineraries and expenses
    await Itinerary.deleteMany({ trip: req.params.id });

    const io = req.app.get('io');
    io.to(`trip-${req.params.id}`).emit('trip-deleted', req.params.id);

    res.json({ message: 'Trip deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const addPlace = async (req, res) => {
  try {
    const { name, address, latitude, longitude, category, notes } = req.body;
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    const isAuthorized = trip.owner.toString() === req.user._id.toString() ||
                        trip.members.some(m => m.toString() === req.user._id.toString());

    if (!isAuthorized) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    trip.places.push({
      name,
      address: address || '',
      latitude: latitude || null,
      longitude: longitude || null,
      category: category || 'attraction',
      notes: notes || ''
    });

    await trip.save();

    const io = req.app.get('io');
    io.to(`trip-${trip._id}`).emit('place-added', trip);

    res.json(trip);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const removePlace = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    const isAuthorized = trip.owner.toString() === req.user._id.toString() ||
                        trip.members.some(m => m.toString() === req.user._id.toString());

    if (!isAuthorized) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    trip.places = trip.places.filter(
      place => place._id.toString() !== req.params.placeId
    );

    await trip.save();

    const io = req.app.get('io');
    io.to(`trip-${trip._id}`).emit('place-removed', trip);

    res.json(trip);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const inviteMember = async (req, res) => {
  try {
    const { email } = req.body;
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (trip.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only trip owner can invite members' });
    }

    if (!email) {
      return res.status(400).json({ message: 'Email is required' });
    }

    // Find user by email
    const userToInvite = await User.findOne({ email: email.toLowerCase().trim() });
    if (!userToInvite) {
      return res.status(404).json({ message: 'User not found with this email' });
    }

    const userId = userToInvite._id;

    // Check if user is already owner
    if (trip.owner.toString() === userId.toString()) {
      return res.status(400).json({ message: 'User is already the trip owner' });
    }

    // Check if user is already a member
    if (trip.members.some(m => m.toString() === userId.toString())) {
      return res.status(400).json({ message: 'User is already a member' });
    }

    trip.members.push(userId);
    await trip.save();

    const updatedTrip = await Trip.findById(req.params.id)
      .populate('owner', 'name email avatar')
      .populate('members', 'name email avatar');

    const io = req.app.get('io');
    io.to(`trip-${trip._id}`).emit('member-invited', updatedTrip);

    res.json(updatedTrip);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

export const removeMember = async (req, res) => {
  try {
    const trip = await Trip.findById(req.params.id);

    if (!trip) {
      return res.status(404).json({ message: 'Trip not found' });
    }

    if (trip.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only trip owner can remove members' });
    }

    trip.members = trip.members.filter(
      memberId => memberId.toString() !== req.params.userId
    );

    await trip.save();

    const updatedTrip = await Trip.findById(req.params.id)
      .populate('owner', 'name email avatar')
      .populate('members', 'name email avatar');

    const io = req.app.get('io');
    io.to(`trip-${trip._id}`).emit('member-removed', updatedTrip);

    res.json(updatedTrip);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};


