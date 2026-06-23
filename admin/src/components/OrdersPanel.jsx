import React, { useState, useEffect } from 'react';
import API from '../api';

const STATUS_OPTIONS = ['PENDING', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'];

const STATUS_COLORS = {
  PENDING: 'bg-yellow-500/10 text-yellow-500',
  PREPARING: 'bg-blue-500/10 text-blue-500',
  OUT_FOR_DELIVERY: 'bg-purple-500/10 text-purple-500',
  DELIVERED: 'bg-green-500/10 text-green-500',
  CANCELLED: 'bg-red-500/10 text-red-500',
};

export default function OrdersPanel() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const { data } = await API.get('/admin/orders');
      setOrders(data);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const updateStatus = async (id, status) => {
    setOrders((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
    try {
      await API.put(`/admin/orders/${id}/status`, { status });
    } catch {
      alert('Failed to update order status');
      fetchOrders();
    }
  };

  return (
    <div className="bg-mechanic-card border border-white/5 rounded-2xl overflow-hidden backdrop-blur-md">
      <div className="p-5 border-b border-white/5 flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold">Live Orders</h2>
          <p className="text-sm text-gray-500">Update status — customer gets a real-time push instantly.</p>
        </div>
        <button onClick={fetchOrders} className="text-sm text-mechanic-orange hover:underline">
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="p-10 text-center text-gray-500">Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="p-10 text-center text-gray-500">No orders yet.</div>
      ) : (
        <table className="w-full">
          <thead>
            <tr className="text-left text-gray-500 border-b border-white/5">
              <th className="p-4 font-medium">Customer</th>
              <th className="p-4 font-medium">Items</th>
              <th className="p-4 font-medium">Total</th>
              <th className="p-4 font-medium text-center">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr key={order.id} className="border-b border-white/5 hover:bg-white/5 transition-colors">
                <td className="p-4 text-mechanic-text">{order.user?.name || order.user?.email}</td>
                <td className="p-4 text-gray-400 text-sm">
                  {order.items.map((i) => `${i.menuItem.name} x${i.quantity}`).join(', ')}
                </td>
                <td className="p-4 text-mechanic-orange font-bold">₹{order.total}</td>
                <td className="p-4 text-center">
                  <select
                    value={order.status}
                    onChange={(e) => updateStatus(order.id, e.target.value)}
                    className={`px-3 py-2 rounded-lg text-sm font-semibold border-none focus:outline-none ${STATUS_COLORS[order.status]}`}
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s} className="bg-mechanic-bg text-mechanic-text">
                        {s}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}
