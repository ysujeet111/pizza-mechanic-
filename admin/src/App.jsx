import React, { useState, useEffect } from 'react';
import { Pizza, Plus, Power, TrendingUp, DollarSign, Clock, LogOut, Trash2 } from 'lucide-react';
import API from './api';
import AIInsights from './components/AIInsights';
import Login from './components/Login';
import OrdersPanel from './components/OrdersPanel';

function StatCard({ icon, title, value }) {
  return (
    <div className="bg-mechanic-card border border-white/5 rounded-2xl p-6 flex items-center gap-4 backdrop-blur-md">
      <div className="bg-mechanic-orange/10 text-mechanic-orange p-3 rounded-xl">
        {icon}
      </div>
      <div>
        <p className="text-gray-500 text-sm">{title}</p>
        <p className="text-mechanic-text text-2xl font-bold">{value}</p>
      </div>
    </div>
  );
}

function MenuManagement() {
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [newItem, setNewItem] = useState({ name: '', price: '', category: 'PIZZA', description: '' });

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/admin/items');
      setMenu(data);
    } catch (error) {
      console.error('Failed to fetch menu', error);
      setMenu([]);
    } finally {
      setLoading(false);
    }
  };

  const toggleAvailability = async (id, currentStatus) => {
    // Optimistic UI update
    setMenu((prev) =>
      prev.map((item) => (item.id === id ? { ...item, isAvailable: !currentStatus } : item))
    );
    try {
      await API.put(`/admin/item/${id}/toggle`, { isAvailable: !currentStatus });
    } catch (error) {
      // Rollback on failure
      setMenu((prev) =>
        prev.map((item) => (item.id === id ? { ...item, isAvailable: currentStatus } : item))
      );
      alert('Failed to toggle status');
    }
  };

  const deleteItem = async (id) => {
    if (!confirm('Delete this item permanently?')) return;
    try {
      await API.delete(`/admin/item/${id}`);
      setMenu((prev) => prev.filter((item) => item.id !== id));
    } catch {
      alert('Failed to delete item');
    }
  };

  const handleCreateItem = async (e) => {
    e.preventDefault();
    try {
      const { data } = await API.post('/admin/item', newItem);
      setMenu((prev) => [...prev, data.data]);
    } catch (error) {
      alert('Failed to create item');
      return;
    }
    setShowModal(false);
    setNewItem({ name: '', price: '', category: 'PIZZA', description: '' });
  };

  const todaysOrderCount = menu.length; // placeholder stat wiring point

  return (
    <>
      <div className="flex justify-between items-center mb-6">
        <button
          onClick={() => setShowModal(true)}
          className="bg-mechanic-orange hover:bg-orange-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-semibold transition-all"
        >
          <Plus className="w-5 h-5" /> Add New Item
        </button>
      </div>

      <div className="bg-mechanic-card border border-white/5 rounded-2xl overflow-hidden backdrop-blur-md">
        <div className="p-5 border-b border-white/5">
          <h2 className="text-xl font-bold">Menu Items Control</h2>
          <p className="text-sm text-gray-500">Toggle availability instantly across the user app.</p>
        </div>
        {loading ? (
          <div className="p-10 text-center text-gray-500">Loading God Mode Data...</div>
        ) : menu.length === 0 ? (
          <div className="p-10 text-center text-gray-500">No menu items yet — add your first one.</div>
        ) : (
          <table className="w-full">
            <thead>
              <tr className="text-left text-gray-500 border-b border-white/5">
                <th className="p-4 font-medium">Item Name</th>
                <th className="p-4 font-medium">Category</th>
                <th className="p-4 font-medium">Price</th>
                <th className="p-4 font-medium text-center">Status (God Mode)</th>
                <th className="p-4 font-medium text-center">Delete</th>
              </tr>
            </thead>
            <tbody>
              {menu.map((item) => (
                <tr key={item.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                  <td className="p-4 font-medium text-mechanic-text">{item.name}</td>
                  <td className="p-4 text-gray-400">{item.category}</td>
                  <td className="p-4 text-mechanic-orange font-bold">₹{item.price}</td>
                  <td className="p-4 text-center">
                    <button
                      onClick={() => toggleAvailability(item.id, item.isAvailable)}
                      className={`px-4 py-2 rounded-lg inline-flex items-center gap-2 font-semibold text-sm transition-all ${
                        item.isAvailable
                          ? 'bg-green-500/10 text-green-500 hover:bg-green-500/20'
                          : 'bg-red-500/10 text-red-500 hover:bg-red-500/20'
                      }`}
                    >
                      <Power className="w-4 h-4" />
                      {item.isAvailable ? 'LIVE' : 'SOLD OUT'}
                    </button>
                  </td>
                  <td className="p-4 text-center">
                    <button onClick={() => deleteItem(item.id)} className="text-gray-500 hover:text-red-500">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-mechanic-bg border border-mechanic-orange/30 rounded-2xl p-6 w-full max-w-md shadow-2xl shadow-mechanic-orange/20">
            <h2 className="text-xl font-bold mb-4 text-mechanic-text">Create New Menu Item</h2>
            <form onSubmit={handleCreateItem} className="space-y-4">
              <input
                type="text"
                placeholder="Item Name (e.g., Cheesy Mechanic Pizza)"
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-mechanic-text placeholder-gray-600 focus:outline-none focus:border-mechanic-orange/50"
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              />
              <input
                type="number"
                placeholder="Price (₹)"
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-mechanic-text placeholder-gray-600 focus:outline-none focus:border-mechanic-orange/50"
                value={newItem.price}
                onChange={(e) => setNewItem({ ...newItem, price: e.target.value })}
              />
              <select
                className="w-full bg-mechanic-bg border border-white/10 rounded-xl p-3 text-mechanic-text focus:outline-none focus:border-mechanic-orange/50"
                value={newItem.category}
                onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
              >
                <option value="PIZZA">Pizza</option>
                <option value="BURGER">Burger</option>
                <option value="SIDES">Sides</option>
                <option value="DRINKS">Drinks</option>
              </select>
              <textarea
                placeholder="Description (optional)"
                rows={3}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-mechanic-text placeholder-gray-600 focus:outline-none focus:border-mechanic-orange/50 resize-none"
                value={newItem.description}
                onChange={(e) => setNewItem({ ...newItem, description: e.target.value })}
              />
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="flex-1 border border-white/10 text-gray-400 py-3 rounded-xl hover:bg-white/5 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-mechanic-orange hover:bg-orange-600 text-white py-3 rounded-xl font-semibold transition-all"
                >
                  Create Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('adminToken'));
  const [tab, setTab] = useState('menu');

  const logout = () => {
    localStorage.removeItem('adminToken');
    setIsLoggedIn(false);
  };

  if (!isLoggedIn) {
    return <Login onLogin={() => setIsLoggedIn(true)} />;
  }

  return (
    <div className="min-h-screen p-8">
      <div className="flex justify-between items-center mb-10">
        <div className="flex items-center gap-3">
          <Pizza className="w-10 h-10 text-mechanic-orange" />
          <div>
            <h1 className="text-2xl font-bold text-mechanic-text">Pizza Mechanic</h1>
            <p className="text-sm text-gray-500">Command Center (God Mode)</p>
          </div>
        </div>
        <button onClick={logout} className="text-gray-400 hover:text-mechanic-orange flex items-center gap-2 text-sm">
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>

      <AIInsights />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
        <StatCard icon={<TrendingUp className="w-6 h-6" />} title="Today's Orders" value="124" />
        <StatCard icon={<DollarSign className="w-6 h-6" />} title="Revenue" value="₹45,200" />
        <StatCard icon={<Clock className="w-6 h-6" />} title="Pending Orders" value="8" />
      </div>

      <div className="flex gap-3 mb-6">
        <button
          onClick={() => setTab('menu')}
          className={`px-4 py-2 rounded-lg font-semibold text-sm ${tab === 'menu' ? 'bg-mechanic-orange text-white' : 'bg-white/5 text-gray-400'}`}
        >
          Menu
        </button>
        <button
          onClick={() => setTab('orders')}
          className={`px-4 py-2 rounded-lg font-semibold text-sm ${tab === 'orders' ? 'bg-mechanic-orange text-white' : 'bg-white/5 text-gray-400'}`}
        >
          Orders
        </button>
      </div>

      {tab === 'menu' ? <MenuManagement /> : <OrdersPanel />}
    </div>
  );
}
