import { useEffect, useState } from 'react';
import { paymentsService } from '../../services/payments.service';
import type { Payment } from '../../types';
import StatusBadge from '../../components/ui/StatusBadge';
import { CreditCard, Loader2, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';

const PaymentsPage = () => {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(1);
  const limit = 15;

  useEffect(() => {
    setLoading(true);
    setError('');
    paymentsService.getPaymentHistory({ limit, page })
      .then((data) => setPayments(Array.isArray(data) ? data : []))
      .catch(() => setError('Failed to load payment history.'))
      .finally(() => setLoading(false));
  }, [page]);

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-start gap-4">
        <div className="p-3 bg-indigo-50 rounded-xl text-indigo-600 hidden sm:block">
          <CreditCard className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Payments Hub</h2>
          <p className="text-slate-500 text-sm mt-1 leading-relaxed max-w-3xl">
            Welcome to the Payments Hub. Here you can track all your financial transactions, view payment statuses for your water orders, and keep a complete history of your accounts. All amounts are displayed in INR (₹).
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="flex items-center justify-center py-16 gap-3 text-slate-500">
            <Loader2 className="w-6 h-6 animate-spin" /> Loading payments...
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-16 gap-2 text-red-500">
            <AlertCircle className="w-5 h-5" /> {error}
          </div>
        ) : payments.length === 0 ? (
          <div className="text-center py-16">
            <CreditCard className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-500 font-medium">No payments yet</p>
            <p className="text-slate-400 text-sm mt-1">Payments will appear here after you pay for an order.</p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-slate-50 text-left">
                    {['Payment ID', 'Order ID', 'Amount', 'Gateway', 'Method', 'Status', 'Date'].map((h) => (
                      <th key={h} className="px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider whitespace-nowrap">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {payments.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="px-5 py-4 font-mono text-sm font-medium text-slate-900">{p.paymentId}</td>
                      <td className="px-5 py-4 font-mono text-sm text-slate-600">{p.orderId}</td>
                      <td className="px-5 py-4 text-sm font-bold text-slate-900">₹{p.amount.toLocaleString()}</td>
                      <td className="px-5 py-4 text-sm text-slate-600">{p.gateway}</td>
                      <td className="px-5 py-4 text-sm text-slate-500">{p.paymentMethod?.replace(/_/g, ' ') || '—'}</td>
                      <td className="px-5 py-4"><StatusBadge status={p.status} size="sm" /></td>
                      <td className="px-5 py-4 text-sm text-slate-500 whitespace-nowrap">
                        {new Date(p.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: '2-digit' })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-between px-5 py-4 border-t border-slate-100">
              <p className="text-sm text-slate-500">Page {page}</p>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setPage((p) => p + 1)}
                  disabled={payments.length < limit}
                  className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PaymentsPage;
