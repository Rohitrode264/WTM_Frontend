import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ordersService } from '../../services/orders.service';
import { paymentsService } from '../../services/payments.service';
import type { Order, Payment, Truck } from '../../types';
import StatusBadge from '../../components/ui/StatusBadge';
import { ArrowLeft, Loader2, AlertCircle, CreditCard, Droplets, Clock, CheckCircle2 } from 'lucide-react';

const ORDER_STEPS = [
  { key: 'CREATED', label: 'Order Created' },
  { key: 'PAYMENT_PENDING', label: 'Payment Pending' },
  { key: 'PAYMENT_SUCCESS', label: 'Payment Confirmed' },
  { key: 'READY_FOR_PUMP', label: 'Ready for Pump' },
  { key: 'IN_PROGRESS', label: 'Dispensing Water' },
  { key: 'COMPLETED', label: 'Completed' },
];

const OrderDetailPage = () => {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();

  const [order, setOrder] = useState<Order | null>(null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [loading, setLoading] = useState(true);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [error, setError] = useState('');
  const [payError, setPayError] = useState('');

  const fetchOrder = async () => {
    if (!orderId) return;
    try {
      setLoading(true);
      const data = await ordersService.getOrderById(orderId);
      setOrder(data);
      // Try to load existing payment
      try {
        const pay = await paymentsService.getPaymentByOrderId(orderId);
        setPayment(pay);
      } catch {
        // No payment yet, that's fine
      }
    } catch {
      setError('Order not found.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchOrder(); }, [orderId]);

  const handlePay = async () => {
    if (!order) return;
    setPayError('');
    setPaymentLoading(true);
    try {
      const session = await paymentsService.createPaymentSession(order._id);
      const sessionId = session?.paymentSessionId || session?.payment_session_id;
      if (!sessionId) throw new Error('No payment session returned');
      alert(`Payment session created! Session ID: ${sessionId}\n\nIn production, this opens the Cashfree checkout.`);
      fetchOrder();
    } catch (err: any) {
      setPayError(err.response?.data?.message || 'Failed to create payment session.');
    } finally {
      setPaymentLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="text-center py-16">
        <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
        <p className="text-slate-600 font-medium">{error || 'Order not found'}</p>
        <Link to="/orders" className="mt-3 inline-block text-sm font-semibold text-blue-600 hover:text-blue-700">
          ← Back to Orders
        </Link>
      </div>
    );
  }

  const truck = typeof order.truckId === 'object' ? (order.truckId as Truck) : null;
  const currentStep = ORDER_STEPS.findIndex((s) => s.key === order.orderStatus);
  const isTerminal = ['COMPLETED', 'CANCELLED', 'PARTIAL'].includes(order.orderStatus);

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Back */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Orders
      </button>

      {/* Page Description */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-start gap-4">
        <div className="p-3 bg-blue-50 rounded-xl text-blue-600 hidden sm:block">
          <Droplets className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Order Tracking</h2>
          <p className="text-slate-500 text-sm mt-1 leading-relaxed">
            Detailed view of your water order. You can track the real-time progress of the delivery, check water quantity, review pricing, and manage payments.
          </p>
        </div>
      </div>

      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Order</p>
            <h2 className="text-2xl font-bold text-slate-900 font-mono">{order.orderId}</h2>
            <p className="text-sm text-slate-500 mt-1">
              Created {new Date(order.createdAt).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
            </p>
          </div>
          <div className="flex gap-2">
            <StatusBadge status={order.orderStatus} />
            <StatusBadge status={order.paymentStatus} />
          </div>
        </div>
      </div>

      {/* Status Timeline */}
      {!['CANCELLED', 'PARTIAL'].includes(order.orderStatus) && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6">
          <h3 className="font-semibold text-slate-900 mb-5 flex items-center gap-2">
            <Clock className="w-4 h-4 text-slate-400" /> Order Progress
          </h3>
          <div className="flex items-start gap-0">
            {ORDER_STEPS.map((step, i) => {
              const isCompleted = i < currentStep;
              const isCurrent = i === currentStep;
              const isLast = i === ORDER_STEPS.length - 1;
              return (
                <div key={step.key} className="flex-1 flex flex-col items-center">
                  <div className="flex items-center w-full">
                    <div
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 border-2 transition-all ${
                        isCompleted
                          ? 'bg-blue-600 border-blue-600'
                          : isCurrent
                          ? 'bg-white border-blue-600'
                          : 'bg-white border-slate-200'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle2 className="w-4 h-4 text-white" />
                      ) : isCurrent ? (
                        <div className="w-3 h-3 rounded-full bg-blue-600 animate-pulse" />
                      ) : null}
                    </div>
                    {!isLast && (
                      <div className={`flex-1 h-0.5 ${i < currentStep ? 'bg-blue-600' : 'bg-slate-200'}`} />
                    )}
                  </div>
                  <p className={`text-[10px] font-medium mt-2 text-center leading-tight ${
                    isCompleted || isCurrent ? 'text-blue-700' : 'text-slate-400'
                  }`}>
                    {step.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Order Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
          <h3 className="font-semibold text-slate-900 flex items-center gap-2">
            <Droplets className="w-4 h-4 text-blue-500" /> Water Details
          </h3>
          <dl className="space-y-3 text-sm">
            {[
              { label: 'Required', value: `${order.requiredLiters.toLocaleString()} L` },
              { label: 'Supplied', value: `${order.suppliedLiters.toLocaleString()} L` },
              { label: 'Rate', value: `₹${order.ratePerLiter}/L` },
              { label: 'Total Amount', value: `₹${order.totalAmount.toLocaleString()}`, bold: true },
              ...(truck ? [{ label: 'Truck', value: truck.registrationNumber }] : []),
            ].map(({ label, value, bold }) => (
              <div key={label} className="flex justify-between">
                <dt className="text-slate-500">{label}</dt>
                <dd className={`${bold ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}`}>{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Payment */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
          <h3 className="font-semibold text-slate-900 flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-emerald-500" /> Payment
          </h3>
          {payment ? (
            <dl className="space-y-3 text-sm">
              {[
                { label: 'Payment ID', value: payment.paymentId },
                { label: 'Amount', value: `₹${payment.amount.toLocaleString()}`, bold: true },
                { label: 'Gateway', value: payment.gateway },
                { label: 'Method', value: payment.paymentMethod || '—' },
                { label: 'Status', value: <StatusBadge status={payment.status} size="sm" /> },
              ].map(({ label, value, bold }) => (
                <div key={label} className="flex justify-between items-center">
                  <dt className="text-slate-500">{label}</dt>
                  <dd className={bold ? 'font-bold text-slate-900' : 'font-medium text-slate-700'}>{value as any}</dd>
                </div>
              ))}
            </dl>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-slate-500">No payment record yet.</p>
              {!isTerminal && order.paymentStatus === 'PENDING' && (
                <>
                  {payError && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm">
                      <AlertCircle className="w-4 h-4 shrink-0" /> {payError}
                    </div>
                  )}
                  <button
                    onClick={handlePay}
                    disabled={paymentLoading}
                    className="w-full bg-emerald-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-emerald-700 active:scale-[0.98] transition-all disabled:opacity-60 disabled:pointer-events-none flex items-center justify-center gap-2"
                  >
                    {paymentLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</> : <>Pay ₹{order.totalAmount.toLocaleString()}</>}
                  </button>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;
