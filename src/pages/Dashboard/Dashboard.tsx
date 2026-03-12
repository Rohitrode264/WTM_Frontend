import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/AuthContext';
import { ordersService } from '../../services/orders.service';
import { trucksService } from '../../services/trucks.service';
import type { Order, OrderStats } from '../../types';
import StatusBadge from '../../components/ui/StatusBadge';
import { Droplets, ShoppingBag, Truck, CreditCard, TrendingUp, Plus, AlertCircle, LayoutDashboard } from 'lucide-react';

const StatCard = ({
  icon: Icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  sub?: string;
  color: string;
}) => (
  <div className="bg-white rounded-2xl border border-slate-100 p-6 flex items-start gap-4 hover:shadow-md hover:border-blue-100 transition-all cursor-default group">
    <div className={`p-3 rounded-xl ${color}`}>
      <Icon className="w-5 h-5 text-white" />
    </div>
    <div>
      <p className="text-sm font-medium text-slate-500">{label}</p>
      <p className="text-2xl font-bold text-slate-900 mt-0.5">{value}</p>
      {sub && <p className="text-xs text-slate-400 mt-0.5">{sub}</p>}
    </div>
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState<OrderStats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [truckCount, setTruckCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [statsData, ordersData, trucksData] = await Promise.all([
          ordersService.getOrderStats(),
          ordersService.getOrders({ limit: 5, page: 1 }),
          user?.contractorId || user?.userId
            ? trucksService.getTrucksByContractor((user.contractorId || user.userId) as string)
            : trucksService.getTrucks(),
        ]);

        setStats(statsData);
        const orders = (ordersData as any)?.orders || (Array.isArray(ordersData) ? ordersData : []);
        setRecentOrders(orders);
        const trucks = Array.isArray(trucksData) ? trucksData : [];
        setTruckCount(trucks.length);
      } catch (err: any) {
        setError('Could not load dashboard data.');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user]);

  const displayName = user?.fullName || user?.name || 'Contractor';

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome & System Summary */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-blue-600 rounded-xl text-white hidden sm:block">
            <LayoutDashboard className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Welcome, {displayName.split(' ')[0]}! 👋</h2>
            <p className="text-slate-500 text-sm mt-1 leading-relaxed max-w-2xl">
              This is your command center. Monitor your fleet's activity, track water delivery orders in real-time, and get a quick overview of your financial performance at a glance.
            </p>
          </div>
        </div>
        <div className="flex gap-3 shrink-0">
          <button
            onClick={() => navigate('/orders')}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-blue-600 text-white text-sm font-semibold px-5 py-3 rounded-xl hover:bg-blue-700 active:scale-95 transition-all shadow-sm shadow-blue-200"
          >
            <Plus className="w-4 h-4" /> New Order
          </button>
          <button
            onClick={() => navigate('/trucks')}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 bg-slate-50 text-slate-700 text-sm font-semibold px-5 py-3 rounded-xl border border-slate-200 hover:bg-slate-100 active:scale-95 transition-all"
          >
            <Truck className="w-4 h-4" /> Add Truck
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-amber-50 border border-amber-100 text-amber-700 text-sm">
          <AlertCircle className="w-5 h-5 shrink-0" />
          {error}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard
          icon={ShoppingBag}
          label="Total Orders"
          value={stats?.totalOrders ?? 0}
          sub={`${stats?.completedOrders ?? 0} completed`}
          color="bg-blue-600"
        />
        <StatCard
          icon={Droplets}
          label="Water Supplied"
          value={`${(stats?.totalLitersFulfilled ?? 0).toLocaleString()} L`}
          sub="Lifetime total"
          color="bg-cyan-500"
        />
        <StatCard
          icon={Truck}
          label="Active Trucks"
          value={truckCount}
          sub="In your fleet"
          color="bg-indigo-500"
        />
        <StatCard
          icon={CreditCard}
          label="Revenue"
          value={`₹${(stats?.totalRevenue ?? 0).toLocaleString()}`}
          sub={`${stats?.pendingPayment ?? 0} pending payments`}
          color="bg-emerald-500"
        />
      </div>

      {/* Recent Orders */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-slate-500" />
            <h3 className="font-semibold text-slate-900">Recent Orders</h3>
          </div>
          <Link
            to="/orders"
            className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors"
          >
            View all →
          </Link>
        </div>

        {recentOrders.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">No orders yet</p>
            <p className="text-slate-400 text-sm mt-1">Create your first order to get started.</p>
            <button
              onClick={() => navigate('/orders')}
              className="mt-4 text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors"
            >
              Create Order →
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 text-left">
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Order ID</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Liters</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Amount</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Payment</th>
                  <th className="px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentOrders.map((order) => (
                  <tr key={order._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4">
                      <span className="font-mono text-sm font-medium text-slate-900">{order.orderId}</span>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </p>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-700 font-medium">
                      {order.requiredLiters.toLocaleString()} L
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-slate-900">
                      ₹{order.totalAmount.toLocaleString()}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={order.orderStatus} size="sm" />
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={order.paymentStatus} size="sm" />
                    </td>
                    <td className="px-6 py-4">
                      <Link
                        to={`/orders/${order._id}`}
                        className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                      >
                        View
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
