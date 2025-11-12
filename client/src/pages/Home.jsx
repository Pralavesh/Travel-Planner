import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              Plan Your Perfect Trip
            </h1>
            <p className="text-xl md:text-2xl mb-8 text-primary-100">
              Organize your travels, track expenses, and explore destinations
              with ease
            </p>
            {user ? (
              <div className="space-x-4">
                <Link
                  to="/trips"
                  className="bg-white text-primary-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-primary-50 transition"
                >
                  View My Trips
                </Link>
                <Link
                  to="/explore"
                  className="bg-primary-500 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-primary-400 transition"
                >
                  Explore Destinations
                </Link>
              </div>
            ) : (
              <div className="space-x-4">
                <Link
                  to="/signup"
                  className="bg-white text-primary-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-primary-50 transition"
                >
                  Get Started
                </Link>
                <Link
                  to="/login"
                  className="bg-primary-500 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-primary-400 transition"
                >
                  Login
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-center mb-12 text-gray-900">
          Features
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="text-center p-6">
            <div className="text-4xl mb-4">🗺️</div>
            <h3 className="text-xl font-semibold mb-2">Trip Planning</h3>
            <p className="text-gray-600">
              Create and manage your trips with detailed itineraries and
              destination information
            </p>
          </div>
          <div className="text-center p-6">
            <div className="text-4xl mb-4">💰</div>
            <h3 className="text-xl font-semibold mb-2">Expense Tracking</h3>
            <p className="text-gray-600">
              Track expenses, split costs among friends, and stay within your
              budget
            </p>
          </div>
          <div className="text-center p-6">
            <div className="text-4xl mb-4">🌍</div>
            <h3 className="text-xl font-semibold mb-2">Explore Destinations</h3>
            <p className="text-gray-600">
              Discover attractions, get weather forecasts, and plan routes with
              integrated APIs
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;


