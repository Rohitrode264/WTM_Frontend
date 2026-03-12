import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/AuthContext';
import { ordersService } from '../../services/orders.service';
import { trucksService } from '../../services/trucks.service';
import type { Order, Truck } from '../../types';
import StatusBadge from '../../components/ui/StatusBadge';
import { Plus, Filter, ShoppingBag, X, Loader2, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';

const ORDER_STATUSES = ['', 'CREATED', 'PAYMENT_PENDING', 'PAYMENT_SUCCESS', 'READY_FOR_PUMP', 'IN_PROGRESS', 'COMPLETED', 'PARTIAL', 'CANCELLED'];
const PAYMENT_STATUSES = ['', 'PENDING', 'PAID', 'FAILED'];

// ─── Create Order Modal ───────────────────────────────────────────────────────

const CreateOrderModal = ({
  onClose,
  onSuccess,
  contractorId,
}: {
  onClose: () => void;
  onSuccess: (orderId: string) => void;
  contractorId: string;
}) => {
  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [selectedTruckId, setSelectedTruckId] = useState('');
  const [requiredLiters, setRequiredLiters] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingTrucks, setLoadingTrucks] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const data = contractorId
          ? await trucksService.getTrucksByContractor(contractorId)
          : await trucksService.getTrucks();
        setTrucks(Array.isArray(data) ? data.filter((t) => t.status === 'ACTIVE') : []);
      } catch {
        setTrucks([]);
      } finally {
        setLoadingTrucks(false);
      }
    };
    load();
  }, [contractorId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!selectedTruckId) { setError('Please select a truck'); return; }
    if (!requiredLiters || Number(requiredLiters) <= 0) { setError('Enter a valid liters amount'); return; }
    setLoading(true);
    try {
      const order = await ordersService.createOrder({
        truckId: selectedTruckId,
        requiredLiters: Number(requiredLiters),
        contractorId,
      });
      onSuccess(order._id);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to create order');
    } finally {
      setLoading(false);
    }
  };

  const selectedTruck = trucks.find((t) => t._id === selectedTruckId);

  return (
    <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="font-bold text-slate-900 text-lg">Create New Order</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Select Truck</label>
            {loadingTrucks ? (
              <div className="flex items-center gap-2 text-slate-500 text-sm py-3">
                <Loader2 className="w-4 h-4 animate-spin" /> Loading trucks...
              </div>
            ) : trucks.length === 0 ? (
              <div className="text-sm text-amber-600 bg-amber-50 border border-amber-100 rounded-xl p-3">
                No active trucks found. <a href="/trucks" className="underline font-semibold">Register a truck first.</a>
              </div>
            ) : (
              <select
                value={selectedTruckId}
                onChange={(e) => setSelectedTruckId(e.target.value)}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white transition-all"
              >
                <option value="">-- Choose a truck --</option>
                {trucks.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.registrationNumber} ({t.capacity.toLocaleString()} L capacity)
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Required Liters</label>
            <input
              type="number"
              value={requiredLiters}
              onChange={(e) => setRequiredLiters(e.target.value)}
              min={1}
              max={selectedTruck?.capacity}
              placeholder="e.g. 5000"
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
            />
            {selectedTruck && (
              <p className="text-xs text-slate-400">Max capacity: {selectedTruck.capacity.toLocaleString()} L</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading || trucks.length === 0}
            className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-blue-700 active:scale-[0.98] transition-all shadow-sm shadow-blue-200 disabled:opacity-60 disabled:pointer-events-none flex items-center justify-center gap-2"
          >
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Creating...</> : <>Create Order</>}
          </button>
        </form>
      </div>
    </div>
  );
};

// ─── Orders Page ──────────────────────────────────────────────────────────────

const OrdersPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const [statusFilter, setStatusFilter] = useState('');
  const [paymentFilter, setPaymentFilter] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 10;

  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError('');
      const result: any = await ordersService.getOrders({
        status: statusFilter || undefined,
        paymentStatus: paymentFilter || undefined,
        limit,
        page,
      });
      const list = result?.orders || (Array.isArray(result) ? result : []);
      setOrders(list);
      if (result?.pages) setTotalPages(result.pages);
      else if (result?.total) setTotalPages(Math.ceil(result.total / limit));
    } catch {
      setError('Failed to load orders.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrders(); }, [statusFilter, paymentFilter, page]);

  const contractorId = user?.contractorId || user?.userId || '';

  return (
    <div className="space-y-6">
      {showCreate && (
        <CreateOrderModal
          contractorId={contractorId}
          onClose={() => setShowCreate(false)}
          onSuccess={(id) => { setShowCreate(false); navigate(`/orders/${id}`); }}
        />
      )}

      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-blue-50 rounded-xl text-blue-600 hidden sm:block mt-1">
            <ShoppingBag className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Orders Management</h2>
            <p className="text-slate-500 text-sm mt-1 leading-relaxed max-w-2xl">
              Create and track water supply orders for your trucks. You can monitor the status of ongoing deliveries, see how much water was requested vs supplied, and handle payments.
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 bg-blue-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl hover:bg-blue-700 active:scale-95 transition-all shadow-sm shadow-blue-200"
        >
          <Plus className="w-4 h-4" /> New Order
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-slate-100 p-4 flex flex-wrap gap-3">
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <select
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white text-slate-700"
          >
            <option value="">All Statuses</option>
            {ORDER_STATUSES.filter(Boolean).map((s) => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
          </select>
        </div>
        <div className="relative">
          <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <select
            value={paymentFilter}
            onChange={(e) => { setPaymentFilter(e.target.value); setPage(1); }}
            className="pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white text-slate-700"
          >
            <option value="">All Payments</option>
            {PAYMENT_STATUSES.filter(Boolean).map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        {(statusFilter || paymentFilter) && (
          <button
            onClick={() => { setStatusFilter(''); setPaymentFilter(''); setPage(1); }}
            className="flex items-center gap-1 text-sm text-slate-500 hover:text-slate-700 border border-slate-200 rounded-lg px-3 py-2 hover:bg-slate-50 transition-colors"
          >
            <X className="w-3.5 h-3.5" /> Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 gap-3 text-slate-500">
            <Loader2 className="w-6 h-6 animate-spin" /> Loading orders...
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-16 gap-2 text-red-500">
            <AlertCircle className="w-5 h-5" /> {error}
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-16">
            <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">No orders found</p>
            <button onClick={() => setShowCreate(true)} className="mt-3 text-sm font-semibold text-blue-600 hover:text-blue-700">
              Create your first order →
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50 text-left">
                    {['Order ID', 'Truck', 'Required', 'Supplied', 'Amount', 'Status', 'Payment', 'Date', ''].map((h) => (
                      <th key={h} className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {orders.map((order) => {
                    const truck = typeof order.truckId === 'object' ? order.truckId : null;
                    return (
                      <tr key={order._id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-5 py-4">
                          <span className="font-mono text-sm font-medium text-slate-900">{order.orderId}</span>
                        </td>
                        <td className="px-5 py-4 text-sm text-slate-600">
                          {truck ? (truck as Truck).registrationNumber : '—'}
                        </td>
                        <td className="px-5 py-4 text-sm text-slate-700">{order.requiredLiters.toLocaleString()} L</td>
                        <td className="px-5 py-4 text-sm text-slate-700">{order.suppliedLiters.toLocaleString()} L</td>
                        <td className="px-5 py-4 text-sm font-semibold text-slate-900">₹{order.totalAmount.toLocaleString()}</td>
                        <td className="px-5 py-4"><StatusBadge status={order.orderStatus} size="sm" /></td>
                        <td className="px-5 py-4"><StatusBadge status={order.paymentStatus} size="sm" /></td>
                        <td className="px-5 py-4 text-sm text-slate-500 whitespace-nowrap">
                          {new Date(order.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}
                        </td>
                        <td className="px-5 py-4">
                          <button
                            onClick={() => navigate(`/orders/${order._id}`)}
                            className="text-sm font-semibold text-blue-600 hover:text-blue-700 transition-colors"
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-5 py-4 border-t border-slate-100">
                <p className="text-sm text-slate-500">Page {page} of {totalPages}</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
