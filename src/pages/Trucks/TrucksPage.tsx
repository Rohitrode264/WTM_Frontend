import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/AuthContext';
import { trucksService } from '../../services/trucks.service';
import type { Truck } from '../../types';
import StatusBadge from '../../components/ui/StatusBadge';
import { Plus, Truck as TruckIcon, X, Loader2, AlertCircle } from 'lucide-react';

// ─── Register Truck Modal ────────────────────────────────────────────────────

const RegisterTruckModal = ({
  onClose,
  onSuccess,
}: {
  onClose: () => void;
  onSuccess: () => void;
}) => {
  const { user } = useAuth();
  const [form, setForm] = useState({
    registrationNumber: '',
    capacity: '',
    driverPhone: '',
    driverId: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.registrationNumber || !form.capacity) {
      setError('Registration number and capacity are required');
      return;
    }
    setLoading(true);
    try {
      const contractorId = user?.contractorId || user?.userId || '';
      await trucksService.registerTruck({
        registrationNumber: form.registrationNumber.toUpperCase(),
        capacity: Number(form.capacity),
        driverPhone: form.driverPhone || undefined,
        driverId: form.driverId || undefined,
        contractorId,
        tenantId: 'default',
      });
      onSuccess();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to register truck');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/30 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h2 className="font-bold text-slate-900 text-lg">Register New Truck</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" /> {error}
            </div>
          )}
          {[
            { name: 'registrationNumber', label: 'Registration Number *', placeholder: 'MH12AB1234', type: 'text' },
            { name: 'capacity', label: 'Tank Capacity (Liters) *', placeholder: '10000', type: 'number' },
            { name: 'driverId', label: 'Driver Name', placeholder: 'John Doe', type: 'text' },
            { name: 'driverPhone', label: 'Driver Phone', placeholder: '9876543210', type: 'tel' },
          ].map(({ name, label, placeholder, type }) => (
            <div key={name} className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">{label}</label>
              <input
                name={name}
                type={type}
                value={(form as any)[name]}
                onChange={handleChange}
                placeholder={placeholder}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
          ))}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-xl hover:bg-blue-700 active:scale-[0.98] transition-all shadow-sm shadow-blue-200 disabled:opacity-60 disabled:pointer-events-none flex items-center justify-center gap-2 mt-2"
          >
            {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Registering...</> : 'Register Truck'}
          </button>
        </form>
      </div>
    </div>
  );
};

// ─── Trucks Page ──────────────────────────────────────────────────────────────

const TrucksPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [trucks, setTrucks] = useState<Truck[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showRegister, setShowRegister] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchTrucks = async () => {
    setLoading(true);
    setError('');
    try {
      const contractorId = user?.contractorId || user?.userId;
      const data = contractorId
        ? await trucksService.getTrucksByContractor(contractorId)
        : await trucksService.getTrucks();
      setTrucks(Array.isArray(data) ? data : []);
    } catch {
      setError('Failed to load trucks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTrucks(); }, [user]);

  const filteredTrucks = statusFilter
    ? trucks.filter((t) => t.status === statusFilter)
    : trucks;

  return (
    <div className="space-y-6">
      {showRegister && (
        <RegisterTruckModal
          onClose={() => setShowRegister(false)}
          onSuccess={() => { setShowRegister(false); fetchTrucks(); }}
        />
      )}

      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-blue-50 rounded-xl text-blue-600 hidden sm:block mt-1">
            <TruckIcon className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Fleet Management</h2>
            <p className="text-slate-500 text-sm mt-1 leading-relaxed max-w-2xl">
              Manage your fleet of water delivery trucks. Register new vehicles, track their total trips, and monitor how much water each truck has delivered. Keep your fleet active to ensure smooth operations.
            </p>
          </div>
        </div>
        <button
          onClick={() => setShowRegister(true)}
          className="flex items-center gap-2 bg-blue-600 text-white text-sm font-semibold px-4 py-2.5 rounded-xl hover:bg-blue-700 active:scale-95 transition-all shadow-sm shadow-blue-200"
        >
          <Plus className="w-4 h-4" /> Register Truck
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {['', 'ACTIVE', 'MAINTENANCE', 'INACTIVE'].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
              statusFilter === s
                ? 'bg-blue-600 text-white'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {s || 'All'}
          </button>
        ))}
      </div>

      {/* Truck Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-48 gap-3 text-slate-500">
          <Loader2 className="w-6 h-6 animate-spin" /> Loading trucks...
        </div>
      ) : error ? (
        <div className="flex items-center justify-center h-48 gap-2 text-red-500">
          <AlertCircle className="w-5 h-5" /> {error}
        </div>
      ) : filteredTrucks.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
          <TruckIcon className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-slate-500 font-medium">{statusFilter ? `No ${statusFilter.toLowerCase()} trucks` : 'No trucks registered'}</p>
          {!statusFilter && (
            <button
              onClick={() => setShowRegister(true)}
              className="mt-3 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Register your first truck →
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredTrucks.map((truck) => (
            <div
              key={truck._id}
              className="bg-white rounded-2xl border border-slate-100 p-5 hover:shadow-md hover:border-slate-200 transition-all cursor-pointer group"
              onClick={() => navigate(`/trucks/${truck._id}`)}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="bg-blue-50 p-3 rounded-xl group-hover:bg-blue-100 transition-colors">
                  <TruckIcon className="w-6 h-6 text-blue-600" />
                </div>
                <StatusBadge status={truck.status} size="sm" />
              </div>
              <h3 className="font-bold text-slate-900 text-lg font-mono mb-1">{truck.registrationNumber}</h3>
              <p className="text-sm text-slate-500 mb-4">Capacity: {truck.capacity.toLocaleString()} L</p>
              <div className="grid grid-cols-2 gap-3 border-t border-slate-100 pt-4">
                <div>
                  <p className="text-xs text-slate-400 font-medium">Total Trips</p>
                  <p className="text-lg font-bold text-slate-900">{truck.totalTrips}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-400 font-medium">Water Delivered</p>
                  <p className="text-lg font-bold text-slate-900">{(truck.totalWaterDelivered / 1000).toFixed(1)}k L</p>
                </div>
              </div>
              {truck.driverId && (
                <p className="text-xs text-slate-400 mt-3 truncate">Driver: {truck.driverId}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default TrucksPage;
