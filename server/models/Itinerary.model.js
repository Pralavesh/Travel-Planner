import mongoose from 'mongoose';

const activitySchema = new mongoose.Schema({
  time: {
    type: String,
    default: ''
  },
  activity: {
    type: String,
    required: true
  },
  location: {
    type: String,
    default: ''
  },
  notes: {
    type: String,
    default: ''
  }
}, { _id: true });

const itinerarySchema = new mongoose.Schema({
  trip: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Trip',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  activities: [activitySchema]
}, {
  timestamps: true
});

// Compound index to ensure one itinerary per trip per date
itinerarySchema.index({ trip: 1, date: 1 }, { unique: true });

export default mongoose.model('Itinerary', itinerarySchema);


