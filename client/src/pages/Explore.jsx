import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Explore = () => {
  const [city, setCity] = useState('');
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [trips, setTrips] = useState([]);
  const [showTripSelector, setShowTripSelector] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      const response = await axios.get('/api/trips');
      setTrips(response.data);
    } catch (error) {
      console.error('Error fetching trips:', error);
    }
  };

  const searchPlaces = async (e) => {
    e.preventDefault();
    if (!city.trim()) return;

    setLoading(true);
    setError('');
    try {
      const response = await axios.get('/api/explore/places', {
        params: { city, limit: 20 }
      });
      setPlaces(response.data);
    } catch (err) {
      setError('Failed to fetch places. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToTrip = (place) => {
    if (trips.length === 0) {
      alert('Please create a trip first!');
      navigate('/trips');
      return;
    }
    setSelectedPlace(place);
    setShowTripSelector(true);
  };

  const addPlaceToTrip = async (tripId) => {
    try {
      await axios.post(`/api/trips/${tripId}/places`, {
        name: selectedPlace.name,
        address: selectedPlace.address || '',
        latitude: selectedPlace.latitude || null,
        longitude: selectedPlace.longitude || null,
        category: selectedPlace.category || 'attraction',
        notes: selectedPlace.description || ''
      });
      setShowTripSelector(false);
      setSelectedPlace(null);
      alert('Place added to trip successfully!');
    } catch (error) {
      alert('Failed to add place: ' + (error.response?.data?.message || error.message));
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-6">Explore Destinations</h1>

      <form onSubmit={searchPlaces} className="mb-8">
        <div className="flex gap-4">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Enter city name (e.g., Paris, Tokyo)"
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-primary-600 text-white px-6 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </div>
      </form>

      {error && (
        <div className="bg-red-50 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {places.length > 0 && (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {places.map((place) => (
            <div
              key={place.id}
              className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition"
            >
              {place.image && (
                <img
                  src={place.image}
                  alt={place.name}
                  className="w-full h-48 object-cover"
                />
              )}
              <div className="p-4">
                <h3 className="font-semibold text-lg mb-2">{place.name}</h3>
                {place.address && (
                  <p className="text-sm text-gray-600 mb-2">{place.address}</p>
                )}
                {place.description && (
                  <p className="text-sm text-gray-700 line-clamp-3">
                    {place.description}
                  </p>
                )}
                {place.category && (
                  <span className="inline-block mt-2 px-2 py-1 bg-primary-100 text-primary-800 text-xs rounded">
                    {place.category.split(',')[0]}
                  </span>
                )}
                <button
                  onClick={() => handleAddToTrip(place)}
                  className="mt-3 w-full bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 text-sm"
                >
                  + Add to Trip
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showTripSelector && selectedPlace && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h2 className="text-2xl font-bold mb-4">Add to Trip</h2>
            <p className="text-gray-600 mb-4">{selectedPlace.name}</p>
            <div className="space-y-2 mb-4">
              {trips.map((trip) => (
                <button
                  key={trip._id}
                  onClick={() => addPlaceToTrip(trip._id)}
                  className="w-full text-left px-4 py-3 bg-gray-50 hover:bg-primary-50 rounded-lg border border-gray-200 hover:border-primary-300 transition"
                >
                  <div className="font-semibold">{trip.destination}</div>
                  <div className="text-sm text-gray-600">
                    {new Date(trip.startDate).toLocaleDateString()} -{' '}
                    {new Date(trip.endDate).toLocaleDateString()}
                  </div>
                </button>
              ))}
            </div>
            <button
              onClick={() => {
                setShowTripSelector(false);
                setSelectedPlace(null);
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {!loading && places.length === 0 && city && (
        <div className="text-center py-12 text-gray-500">
          No places found. Try a different city.
        </div>
      )}
    </div>
  );
};

export default Explore;


