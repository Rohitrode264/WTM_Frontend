import { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/AuthContext';
import { contractorService } from '../../services/contractor.service';
import type { Contractor } from '../../types';
import StatusBadge from '../../components/ui/StatusBadge';
import { User, Edit2, Save, X, Loader2, AlertCircle, Lock, CheckCircle2, Building2 } from 'lucide-react';

const ProfilePage = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Contractor | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Edit mode
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({ name: '', email: '', address: '', bankName: '', bankAccountNumber: '', accountHolderName: '', panNumber: '' });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  // Password change
  const [pwForm, setPwForm] = useState({ oldPassword: '', newPassword: '', confirm: '' });
  const [pwLoading, setPwLoading] = useState(false);
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState(false);

  const contractorId = user?.contractorId || user?.userId;

  useEffect(() => {
    if (!contractorId) { setLoading(false); return; }
    contractorService.getProfile(contractorId)
      .then((data) => {
        setProfile(data);
        setEditForm({
          name: data.name || '',
          email: data.email || '',
          address: data.address || '',
          bankName: data.bankName || '',
          bankAccountNumber: data.bankAccountNumber || '',
          accountHolderName: data.accountHolderName || '',
          panNumber: data.panNumber || '',
        });
      })
      .catch(() => setError('Could not load profile.'))
      .finally(() => setLoading(false));
  }, [contractorId]);

  const handleSave = async () => {
    if (!contractorId) return;
    setSaving(true);
    setSaveError('');
    try {
      const updated = await contractorService.updateProfile(contractorId, editForm);
      setProfile(updated);
      setEditing(false);
    } catch (err: any) {
      setSaveError(err.response?.data?.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError('');
    setPwSuccess(false);
    if (pwForm.newPassword !== pwForm.confirm) { setPwError('Passwords do not match'); return; }
    if (pwForm.newPassword.length < 8) { setPwError('Password must be at least 8 characters'); return; }
    setPwLoading(true);
    try {
      await contractorService.changePassword(pwForm.oldPassword, pwForm.newPassword);
      setPwSuccess(true);
      setPwForm({ oldPassword: '', newPassword: '', confirm: '' });
    } catch (err: any) {
      setPwError(err.response?.data?.message || 'Password change failed');
    } finally {
      setPwLoading(false);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  const displayName = profile?.name || user?.fullName || 'Contractor';
  const displayInitial = displayName.charAt(0).toUpperCase();

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Page Header & Description */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-start gap-4">
        <div className="p-3 bg-blue-50 rounded-xl text-blue-600 hidden sm:block">
          <User className="w-6 h-6" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Your Account</h2>
          <p className="text-slate-500 text-sm mt-1 leading-relaxed">
            Manage your personal information, contact details, and bank information for payments. You can also change your account password here to keep your account secure.
          </p>
        </div>
      </div>

      {/* Hero card */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-blue-100 flex items-center justify-center">
              <span className="text-2xl font-bold text-blue-700">{displayInitial}</span>
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">{displayName}</h2>
              <p className="text-slate-500 text-sm">{profile?.email || user?.email || '—'}</p>
              <div className="mt-2">
                {profile?.status && <StatusBadge status={profile.status} size="sm" />}
              </div>
            </div>
          </div>
          <button
            onClick={() => setEditing(!editing)}
            className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:bg-slate-50 transition-colors"
          >
            {editing ? <X className="w-4 h-4" /> : <Edit2 className="w-4 h-4" />}
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 mt-4 p-3 rounded-xl bg-amber-50 text-amber-600 text-sm">
            <AlertCircle className="w-4 h-4" /> {error}
          </div>
        )}

        {/* Stats */}
        {profile && (
          <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-slate-100">
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-900">{profile.totalOrders}</p>
              <p className="text-sm text-slate-500 mt-0.5">Total Orders</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-slate-900">{(profile.totalWaterSupplied / 1000).toFixed(1)}k L</p>
              <p className="text-sm text-slate-500 mt-0.5">Water Supplied</p>
            </div>
          </div>
        )}
      </div>

      {/* Personal Info / Edit */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
        <h3 className="font-semibold text-slate-900 flex items-center gap-2">
          <User className="w-4 h-4 text-slate-400" /> Personal Details
        </h3>
        {saveError && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 text-red-600 text-sm">
            <AlertCircle className="w-4 h-4" /> {saveError}
          </div>
        )}
        {editing ? (
          <div className="space-y-4">
            {[
              { name: 'name', label: 'Full Name', type: 'text' },
              { name: 'email', label: 'Email', type: 'email' },
              { name: 'address', label: 'Address', type: 'text' },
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
            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transition-all flex items-center justify-center gap-2 disabled:opacity-60 mt-2"
            >
              {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Save Changes</>}
            </button>
          </div>
        ) : (
          <dl className="space-y-3 text-sm">
            {[
              { label: 'Full Name', value: profile?.name || '—' },
              { label: 'Phone', value: profile?.phone || user?.phone || '—' },
              { label: 'Email', value: profile?.email || '—' },
              { label: 'Address', value: profile?.address || '—' },
              { label: 'Member Since', value: profile?.joinedDate ? new Date(profile.joinedDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }) : '—' },
            ].map(({ label, value }) => (
              <div key={label} className="flex justify-between items-center py-2 border-b border-slate-50 last:border-0">
                <dt className="text-slate-500">{label}</dt>
                <dd className="font-medium text-slate-900">{value}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>

      {/* Bank Details */}
      {editing && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
          <h3 className="font-semibold text-slate-900 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-slate-400" /> Bank Details
          </h3>
          {[
            { name: 'bankName', label: 'Bank Name', type: 'text' },
            { name: 'accountHolderName', label: 'Account Holder Name', type: 'text' },
            { name: 'bankAccountNumber', label: 'Account Number', type: 'text' },
            { name: 'panNumber', label: 'PAN Number', type: 'text' },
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
        </div>
      )}

      {!editing && profile && (profile.bankName || profile.bankAccountNumber) && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-3">
          <h3 className="font-semibold text-slate-900 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-slate-400" /> Bank Details
          </h3>
          <dl className="space-y-3 text-sm">
            {[
              { label: 'Bank Name', value: profile.bankName },
              { label: 'Account Holder', value: profile.accountHolderName },
              { label: 'Account Number', value: profile.bankAccountNumber },
              { label: 'PAN Number', value: profile.panNumber },
            ].filter(({ value }) => value).map(({ label, value }) => (
              <div key={label} className="flex justify-between items-center py-2 border-b border-slate-50 last:border-0">
                <dt className="text-slate-500">{label}</dt>
                <dd className="font-medium text-slate-900 font-mono">{value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {/* Change Password */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 space-y-4">
        <h3 className="font-semibold text-slate-900 flex items-center gap-2">
          <Lock className="w-4 h-4 text-slate-400" /> Change Password
        </h3>
        {pwSuccess && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-green-50 text-green-700 text-sm">
            <CheckCircle2 className="w-4 h-4" /> Password changed successfully!
          </div>
        )}
        {pwError && (
          <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 text-red-600 text-sm">
            <AlertCircle className="w-4 h-4" /> {pwError}
          </div>
        )}
        <form onSubmit={handlePasswordChange} className="space-y-4">
          {[
            { name: 'oldPassword', label: 'Current Password' },
            { name: 'newPassword', label: 'New Password' },
            { name: 'confirm', label: 'Confirm New Password' },
          ].map(({ name, label }) => (
            <div key={name} className="space-y-1.5">
              <label className="text-sm font-semibold text-slate-700">{label}</label>
              <input
                type="password"
                value={(pwForm as any)[name]}
                onChange={(e) => setPwForm({ ...pwForm, [name]: e.target.value })}
                placeholder="••••••••"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
              />
            </div>
          ))}
          <button
            type="submit"
            disabled={pwLoading}
            className="w-full bg-slate-900 text-white font-bold py-3 rounded-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {pwLoading ? <><Loader2 className="w-4 h-4 animate-spin" /> Updating...</> : 'Update Password'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;
