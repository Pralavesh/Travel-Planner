import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';

const TripDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { socket, joinTrip, leaveTrip } = useSocket();
  const { user } = useAuth();
  const [trip, setTrip] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddPlace, setShowAddPlace] = useState(false);
  const [showInviteMember, setShowInviteMember] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [expenseForm, setExpenseForm] = useState({
    description: '',
    amount: '',
    category: 'other',
    date: new Date().toISOString().split('T')[0]
  });
  const [placeForm, setPlaceForm] = useState({
    name: '',
    address: '',
    latitude: '',
    longitude: '',
    category: 'attraction',
    notes: ''
  });

  useEffect(() => {
    if (id) {
      joinTrip(id);
      fetchTrip();
      fetchExpenses();
      fetchSummary();
    }

    if (socket) {
      socket.on('trip-updated', (updatedTrip) => {
        setTrip(updatedTrip);
      });

      socket.on('expense-added', (newExpense) => {
        setExpenses((prev) => [newExpense, ...prev]);
        fetchSummary();
      });

      socket.on('expense-updated', (updatedExpense) => {
        setExpenses((prev) =>
          prev.map((exp) =>
            exp._id === updatedExpense._id ? updatedExpense : exp
          )
        );
        fetchSummary();
      });

      socket.on('expense-deleted', (expenseId) => {
        setExpenses((prev) => prev.filter((exp) => exp._id !== expenseId));
        fetchSummary();
      });

      socket.on('place-added', (updatedTrip) => {
        setTrip(updatedTrip);
      });

      socket.on('place-removed', (updatedTrip) => {
        setTrip(updatedTrip);
      });
    }

    return () => {
      if (id) leaveTrip(id);
      if (socket) {
        socket.off('trip-updated');
        socket.off('expense-added');
        socket.off('expense-updated');
        socket.off('expense-deleted');
        socket.off('place-added');
        socket.off('place-removed');
      }
    };
  }, [id, socket]);

  const fetchTrip = async () => {
    try {
      const response = await axios.get(`/api/trips/${id}`);
      setTrip(response.data);
    } catch (error) {
      console.error('Error fetching trip:', error);
      navigate('/trips');
    } finally {
      setLoading(false);
    }
  };

  const fetchExpenses = async () => {
    try {
      const response = await axios.get(`/api/expenses/trip/${id}`);
      setExpenses(response.data);
    } catch (error) {
      console.error('Error fetching expenses:', error);
    }
  };

  const fetchSummary = async () => {
    try {
      const response = await axios.get(`/api/expenses/trip/${id}/summary`);
      setSummary(response.data);
    } catch (error) {
      console.error('Error fetching summary:', error);
    }
  };

  const handleAddExpense = async (e) => {
    e.preventDefault();
    try {
      await axios.post('/api/expenses', {
        tripId: id,
        ...expenseForm,
        amount: parseFloat(expenseForm.amount)
      });
      setShowAddExpense(false);
      setExpenseForm({
        description: '',
        amount: '',
        category: 'other',
        date: new Date().toISOString().split('T')[0]
      });
      fetchExpenses();
      fetchSummary();
    } catch (error) {
      alert('Failed to add expense: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleAddPlace = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`/api/trips/${id}/places`, {
        ...placeForm,
        latitude: placeForm.latitude ? parseFloat(placeForm.latitude) : null,
        longitude: placeForm.longitude ? parseFloat(placeForm.longitude) : null
      });
      setShowAddPlace(false);
      setPlaceForm({
        name: '',
        address: '',
        latitude: '',
        longitude: '',
        category: 'attraction',
        notes: ''
      });
      fetchTrip();
    } catch (error) {
      alert('Failed to add place: ' + (error.response?.data?.message || error.message));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!trip) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <button
          onClick={() => navigate('/trips')}
          className="text-primary-600 hover:text-primary-700 mb-4"
        >
          ← Back to Trips
        </button>
        <h1 className="text-3xl font-bold">{trip.destination}</h1>
        <p className="text-gray-600 mt-2">
          {new Date(trip.startDate).toLocaleDateString()} -{' '}
          {new Date(trip.endDate).toLocaleDateString()}
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200 mb-6">
        <nav className="flex space-x-8">
          {['overview', 'expenses', 'places'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </nav>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {summary && (
            <>
              <div className="grid md:grid-cols-3 gap-4">
                <div className="bg-white p-6 rounded-lg shadow">
                  <h3 className="text-sm font-medium text-gray-500">Budget</h3>
                  <p className="text-2xl font-bold text-gray-900">
                    ${trip.budget.toLocaleString()}
                  </p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                  <h3 className="text-sm font-medium text-gray-500">Total Spent</h3>
                  <p className="text-2xl font-bold text-red-600">
                    ${summary.totalSpent.toLocaleString()}
                  </p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                  <h3 className="text-sm font-medium text-gray-500">Remaining</h3>
                  <p className={`text-2xl font-bold ${
                    summary.remainingBudget >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}>
                    ${summary.remainingBudget.toLocaleString()}
                  </p>
                </div>
              </div>
              {summary.userTotals && Object.keys(summary.userTotals).length > 0 && (
                <div className="bg-white p-6 rounded-lg shadow">
                  <h3 className="text-lg font-semibold mb-4">Expense Summary by Member</h3>
                  <div className="space-y-2">
                    {Object.entries(summary.userTotals).map(([userId, total]) => {
                      const member = trip.members.find(m => m._id === userId) || trip.owner;
                      return (
                        <div key={userId} className="flex justify-between items-center py-2 border-b border-gray-100">
                          <span className="text-gray-700">
                            {member?.name || 'Unknown'}
                            {trip.owner._id === userId && ' (Owner)'}
                          </span>
                          <span className="font-semibold text-primary-600">
                            ${total.toFixed(2)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Members</h3>
              {trip.owner._id === user?._id && (
                <button
                  onClick={() => setShowInviteMember(true)}
                  className="text-sm bg-primary-600 text-white px-3 py-1 rounded hover:bg-primary-700"
                >
                  + Invite Member
                </button>
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {trip.members.map((member) => (
                <div
                  key={member._id}
                  className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm flex items-center gap-2"
                >
                  {member.name}
                  {trip.owner._id === member._id && ' (Owner)'}
                  {trip.owner._id === user?._id && 
                   trip.owner._id !== member._id && (
                    <button
                      onClick={async () => {
                        if (window.confirm(`Remove ${member.name} from this trip?`)) {
                          try {
                            await axios.delete(`/api/trips/${id}/members/${member._id}`);
                            fetchTrip();
                          } catch (error) {
                            alert('Failed to remove member: ' + (error.response?.data?.message || error.message));
                          }
                        }
                      }}
                      className="text-red-600 hover:text-red-800"
                      title="Remove member"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {trip.description && (
            <div className="bg-white p-6 rounded-lg shadow">
              <h3 className="text-lg font-semibold mb-2">Description</h3>
              <p className="text-gray-700">{trip.description}</p>
            </div>
          )}

          {showInviteMember && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                <h2 className="text-2xl font-bold mb-4">Invite Member</h2>
                <form onSubmit={async (e) => {
                  e.preventDefault();
                  try {
                    await axios.post(`/api/trips/${id}/invite`, { email: inviteEmail });
                    setShowInviteMember(false);
                    setInviteEmail('');
                    fetchTrip();
                    alert('Member invited successfully!');
                  } catch (error) {
                    alert('Failed to invite member: ' + (error.response?.data?.message || error.message));
                  }
                }} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="friend@example.com"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      User must have an account with this email
                    </p>
                  </div>
                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowInviteMember(false);
                        setInviteEmail('');
                      }}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                    >
                      Invite
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Expenses Tab */}
      {activeTab === 'expenses' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Expenses</h2>
            <button
              onClick={() => setShowAddExpense(true)}
              className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
            >
              + Add Expense
            </button>
          </div>

          {expenses.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              No expenses yet. Add your first expense!
            </div>
          ) : (
            <div className="space-y-4">
              {expenses.map((expense) => (
                <div key={expense._id} className="bg-white p-4 rounded-lg shadow">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <h3 className="font-semibold">{expense.description}</h3>
                      <p className="text-sm text-gray-600">
                        Paid by {expense.paidBy.name} • {expense.category} •{' '}
                        {new Date(expense.date).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="text-lg font-bold text-primary-600">
                      ${expense.amount.toLocaleString()}
                    </span>
                  </div>
                  {expense.splits && expense.splits.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-200">
                      <p className="text-xs font-medium text-gray-500 mb-2">Split among:</p>
                      <div className="flex flex-wrap gap-2">
                        {expense.splits.map((split, idx) => (
                          <span
                            key={idx}
                            className="text-xs px-2 py-1 bg-gray-100 rounded"
                          >
                            {split.user?.name || 'Unknown'}: ${split.amount.toFixed(2)}
                            {split.paid && ' ✓'}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {showAddExpense && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                <h2 className="text-2xl font-bold mb-4">Add Expense</h2>
                <form onSubmit={handleAddExpense} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <input
                      type="text"
                      required
                      value={expenseForm.description}
                      onChange={(e) =>
                        setExpenseForm({ ...expenseForm, description: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Amount
                      </label>
                      <input
                        type="number"
                        required
                        min="0"
                        step="0.01"
                        value={expenseForm.amount}
                        onChange={(e) =>
                          setExpenseForm({ ...expenseForm, amount: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Category
                      </label>
                      <select
                        value={expenseForm.category}
                        onChange={(e) =>
                          setExpenseForm({ ...expenseForm, category: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      >
                        <option value="accommodation">Accommodation</option>
                        <option value="food">Food</option>
                        <option value="transport">Transport</option>
                        <option value="activity">Activity</option>
                        <option value="shopping">Shopping</option>
                        <option value="other">Other</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      required
                      value={expenseForm.date}
                      onChange={(e) =>
                        setExpenseForm({ ...expenseForm, date: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={() => setShowAddExpense(false)}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                    >
                      Add
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Places Tab */}
      {activeTab === 'places' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-bold">Places to Visit</h2>
            <button
              onClick={() => setShowAddPlace(true)}
              className="bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700"
            >
              + Add Place
            </button>
          </div>

          {trip.places.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              No places added yet. Add places from the Explore page or manually add them here!
            </div>
          ) : (
            <div className="grid md:grid-cols-2 gap-4">
              {trip.places.map((place) => (
                <div key={place._id} className="bg-white p-4 rounded-lg shadow">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="font-semibold">{place.name}</h3>
                      {place.address && (
                        <p className="text-sm text-gray-600">{place.address}</p>
                      )}
                      {place.notes && (
                        <p className="text-sm text-gray-700 mt-2">{place.notes}</p>
                      )}
                      {place.category && (
                        <span className="inline-block mt-2 px-2 py-1 bg-primary-100 text-primary-800 text-xs rounded">
                          {place.category}
                        </span>
                      )}
                    </div>
                    <button
                      onClick={async () => {
                        if (window.confirm('Remove this place from the trip?')) {
                          try {
                            await axios.delete(`/api/trips/${id}/places/${place._id}`);
                            fetchTrip();
                          } catch (error) {
                            alert('Failed to remove place: ' + (error.response?.data?.message || error.message));
                          }
                        }
                      }}
                      className="ml-2 text-red-600 hover:text-red-800"
                      title="Remove place"
                    >
                      ×
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {showAddPlace && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                <h2 className="text-2xl font-bold mb-4">Add Place</h2>
                <form onSubmit={handleAddPlace} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Place Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={placeForm.name}
                      onChange={(e) =>
                        setPlaceForm({ ...placeForm, name: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Address
                    </label>
                    <input
                      type="text"
                      value={placeForm.address}
                      onChange={(e) =>
                        setPlaceForm({ ...placeForm, address: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Latitude
                      </label>
                      <input
                        type="number"
                        step="any"
                        value={placeForm.latitude}
                        onChange={(e) =>
                          setPlaceForm({ ...placeForm, latitude: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Longitude
                      </label>
                      <input
                        type="number"
                        step="any"
                        value={placeForm.longitude}
                        onChange={(e) =>
                          setPlaceForm({ ...placeForm, longitude: e.target.value })
                        }
                        className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Category
                    </label>
                    <select
                      value={placeForm.category}
                      onChange={(e) =>
                        setPlaceForm({ ...placeForm, category: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                    >
                      <option value="attraction">Attraction</option>
                      <option value="restaurant">Restaurant</option>
                      <option value="hotel">Hotel</option>
                      <option value="museum">Museum</option>
                      <option value="park">Park</option>
                      <option value="shopping">Shopping</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Notes
                    </label>
                    <textarea
                      value={placeForm.notes}
                      onChange={(e) =>
                        setPlaceForm({ ...placeForm, notes: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-md"
                      rows="3"
                    />
                  </div>
                  <div className="flex gap-4">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddPlace(false);
                        setPlaceForm({
                          name: '',
                          address: '',
                          latitude: '',
                          longitude: '',
                          category: 'attraction',
                          notes: ''
                        });
                      }}
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex-1 px-4 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700"
                    >
                      Add
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default TripDetails;


