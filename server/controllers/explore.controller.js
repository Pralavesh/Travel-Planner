import axios from 'axios';

// OpenTripMap API - Get places/attractions for a city
export const getPlaces = async (req, res) => {
  try {
    const { city, limit = 10 } = req.query;

    if (!city) {
      return res.status(400).json({ message: 'City parameter is required' });
    }

    // First, geocode the city to get coordinates
    const geocodeUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city)}&format=json&limit=1`;
    const geocodeResponse = await axios.get(geocodeUrl, {
      headers: {
        'User-Agent': 'Travel-Planner-App'
      }
    });
    
    if (!geocodeResponse.data || geocodeResponse.data.length === 0) {
      return res.status(404).json({ message: 'City not found' });
    }

    const { lat, lon } = geocodeResponse.data[0];

    // Try OpenTripMap API if key is available
    const apiKey = process.env.OPENTRIPMAP_API_KEY || '';
    
    if (apiKey) {
      try {
        const radius = 5000; // 5km radius
        const url = `https://api.opentripmap.com/0.1/en/places/radius?radius=${radius}&lon=${lon}&lat=${lat}&limit=${limit}&apikey=${apiKey}`;

        const response = await axios.get(url);
        
        // Get detailed info for each place
        const placesWithDetails = await Promise.all(
          response.data.map(async (place) => {
            try {
              const detailUrl = `https://api.opentripmap.com/0.1/en/places/xid/${place.xid}?apikey=${apiKey}`;
              const detailResponse = await axios.get(detailUrl);
              return {
                id: place.xid,
                name: detailResponse.data.name || place.name,
                address: detailResponse.data.address || '',
                latitude: place.point.lat,
                longitude: place.point.lon,
                category: place.kinds || '',
                description: detailResponse.data.wikipedia_extracts?.text || detailResponse.data.info?.descr || '',
                image: detailResponse.data.preview?.source || ''
              };
            } catch (error) {
              return {
                id: place.xid,
                name: place.name,
                latitude: place.point.lat,
                longitude: place.point.lon,
                category: place.kinds || ''
              };
            }
          })
        );

        return res.json(placesWithDetails);
      } catch (apiError) {
        console.log('OpenTripMap API failed, using fallback:', apiError.message);
        // Fall through to fallback method
      }
    }

    // Fallback: Use Nominatim to search for places in the city
    const searchUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(city + ' tourist attractions')}&format=json&limit=${limit}&addressdetails=1`;
    const searchResponse = await axios.get(searchUrl, {
      headers: {
        'User-Agent': 'Travel-Planner-App'
      }
    });

    const places = searchResponse.data.map((item, index) => ({
      id: `nominatim-${item.place_id || index}`,
      name: item.display_name.split(',')[0] || item.name || 'Unknown Place',
      address: item.display_name || '',
      latitude: parseFloat(item.lat),
      longitude: parseFloat(item.lon),
      category: item.type || 'attraction',
      description: item.display_name || '',
      image: ''
    }));

    res.json(places);
  } catch (error) {
    console.error('Error fetching places:', error.message);
    res.status(500).json({ 
      message: 'Error fetching places', 
      error: error.message,
      hint: 'To get better results, add OPENTRIPMAP_API_KEY to your .env file. Get a free key at https://opentripmap.io/docs'
    });
  }
};

// Open-Meteo API - Get weather forecast
export const getWeather = async (req, res) => {
  try {
    const { lat, lon, startDate, endDate } = req.query;

    if (!lat || !lon) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    let url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode&timezone=auto`;

    if (startDate && endDate) {
      url += `&start_date=${startDate}&end_date=${endDate}`;
    }

    const response = await axios.get(url);
    res.json(response.data);
  } catch (error) {
    console.error('Error fetching weather:', error.message);
    res.status(500).json({ message: 'Error fetching weather', error: error.message });
  }
};

// OpenRouteService API - Get route between two points
export const getRoute = async (req, res) => {
  try {
    const { from, to, profile = 'driving-car' } = req.query;

    if (!from || !to) {
      return res.status(400).json({ message: 'From and to parameters are required' });
    }

    // Geocode both locations
    const [fromGeocode, toGeocode] = await Promise.all([
      axios.get(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(from)}&format=json&limit=1`),
      axios.get(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(to)}&format=json&limit=1`)
    ]);

    if (!fromGeocode.data.length || !toGeocode.data.length) {
      return res.status(404).json({ message: 'One or both locations not found' });
    }

    const fromCoords = [parseFloat(fromGeocode.data[0].lon), parseFloat(fromGeocode.data[0].lat)];
    const toCoords = [parseFloat(toGeocode.data[0].lon), parseFloat(toGeocode.data[0].lat)];

    // Get route from OpenRouteService
    const apiKey = process.env.OPENROUTESERVICE_API_KEY || '';
    const url = `https://api.openrouteservice.org/v2/directions/${profile}`;
    
    const response = await axios.post(
      url,
      {
        coordinates: [fromCoords, toCoords]
      },
      {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      }
    );

    res.json({
      distance: response.data.routes[0].summary.distance,
      duration: response.data.routes[0].summary.duration,
      geometry: response.data.routes[0].geometry,
      from: {
        name: from,
        coordinates: fromCoords
      },
      to: {
        name: to,
        coordinates: toCoords
      }
    });
  } catch (error) {
    console.error('Error fetching route:', error.message);
    // Fallback to simple distance calculation if API fails
    res.status(500).json({ message: 'Error fetching route', error: error.message });
  }
};

// Geocoding using Nominatim
export const geocode = async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({ message: 'Query parameter is required' });
    }

    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=json&limit=5`;
    const response = await axios.get(url, {
      headers: {
        'User-Agent': 'Travel-Planner-App'
      }
    });

    const results = response.data.map(item => ({
      name: item.display_name,
      latitude: parseFloat(item.lat),
      longitude: parseFloat(item.lon),
      type: item.type,
      importance: item.importance
    }));

    res.json(results);
  } catch (error) {
    console.error('Error geocoding:', error.message);
    res.status(500).json({ message: 'Error geocoding', error: error.message });
  }
};

// Exchange rate API
export const getExchangeRate = async (req, res) => {
  try {
    const { from = 'USD', to } = req.query;

    if (!to) {
      return res.status(400).json({ message: 'To currency parameter is required' });
    }

    const url = `https://api.exchangerate.host/latest?base=${from}&symbols=${to}`;
    const response = await axios.get(url);

    res.json({
      from,
      to,
      rate: response.data.rates[to],
      date: response.data.date
    });
  } catch (error) {
    console.error('Error fetching exchange rate:', error.message);
    res.status(500).json({ message: 'Error fetching exchange rate', error: error.message });
  }
};

