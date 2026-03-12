import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { trucksService } from '../../services/trucks.service';
import type { Truck } from '../../types';
import StatusBadge from '../../components/ui/StatusBadge';
import { ArrowLeft, Loader2, AlertCircle, Truck as TruckIcon, Edit2, Save, X } from 'lucide-react';

const TruckDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [truck, setTruck] = useState<Truck | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [editForm, setEditForm] = useState({ driverId: '', driverPhone: '', status: '' });
  const [saveError, setSaveError] = useState('');

  useEffect(() => {
    if (!id) return;
    trucksService.getTruckById(id)
      .then((data) => {
        setTruck(data);
        setEditForm({ driverId: data.driverId || '', driverPhone: data.driverPhone || '', status: data.status });
      })
      .catch(() => setError('Truck not found.'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    if (!truck) return;
    setSaving(true);
    setSaveError('');
    try {
      const updated = await trucksService.updateTruck(truck._id, {
        driverId: editForm.driverId || undefined,
        driverPhone: editForm.driverPhone || undefined,
        status: editForm.status as Truck['status'],
      });
      setTruck(updated);
      setEditing(false);
    } catch (err: any) {
      setSaveError(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (error || !truck) return (
    <div className="text-center py-16">
      <AlertCircle className="w-10 h-10 text-red-400 mx-auto mb-3" />
      <p className="text-slate-600">{error}</p>
      <button onClick={() => navigate('/trucks')} className="mt-3 text-sm font-semibold text-blue-600">← Back to Trucks</button>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Trucks
      </button>

      {/* Page Description */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-start gap-4">
        <div className="p-3 bg-blue-50 rounded-xl text-blue-600 hidden sm:block">
          <TruckIcon className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Vehicle Profile</h2>
          <p className="text-slate-500 text-sm mt-1 leading-relaxed">
            Detailed information about your delivery truck. Update driver contact details, manage vehicle status, and see lifetime delivery statistics.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="bg-blue-50 p-4 rounded-2xl">
              <TruckIcon className="w-8 h-8 text-blue-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold font-mono text-slate-900">{truck.registrationNumber}</h2>
              <p className="text-slate-500 text-sm mt-0.5">Capacity: {truck.capacity.toLocaleString()} L</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={truck.status} />
            <button
              onClick={() => setEditing(!editing)}
              className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 transition-colors"
            >
              {editing ? <X className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white rounded-2xl border border-slate-100 p-5 text-center">
          <p className="text-3xl font-bold text-slate-900">{truck.totalTrips}</p>
          <p className="text-sm text-slate-500 mt-1">Total Trips</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 p-5 text-center">
          <p className="text-3xl font-bold text-slate-900">{(truck.totalWaterDelivered / 1000).toFixed(1)}k</p>
          <p className="text-sm text-slate-500 mt-1">Liters Delivered</p>
        </div>
      </div>

      {/* Edit / Info */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
        <h3 className="font-semibold text-slate-900">Details</h3>
        {saveError && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 text-red-600 text-sm">
            <AlertCircle className="w-4 h-4" /> {saveError}
          </div>
        )}
        {editing ? (
          <div className="space-y-4">
            {[
              { name: 'driverId', label: 'Driver Name', type: 'text' },
              { name: 'driverPhone', label: 'Driver Phone', type: 'tel' },
            ].map(({ name, label, type }) => (
              <div key={name} className="space-y-1.5">
                <label className="text-sm font-semibold text-slate-700">{label}</label>
                <input
                  name={name}
                  type={type}
                  value={(editForm as any)[name]}
                  onChange={(e) => setEditForm({ ...editForm, [name]: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                />
              </div>
            ))}
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">Status</label>
              <select
                value={editForm.status}
                onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 bg-white"
              >
                {['ACTIVE', 'INACTIVE', 'MAINTENANCE'].map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Save Changes</>}
            </button>
          </div>
        ) : (
          <dl className="space-y-3 text-sm">
            {[
              { label: 'Driver Name', value: truck.driverId || '—' },
              { label: 'Driver Phone', value: truck.driverPhone || '—' },
              { label: 'Status', value: <StatusBadge status={truck.status} size="sm" /> },
              { label: 'Registered', value: new Date(truck.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between items-center py-2 border-b border-slate-50 last:border-0">
                <dt className="text-slate-500">{label}</dt>
                <dd className="font-medium text-slate-900">{value as any}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </div>
  );
};

export default TruckDetailPage;
