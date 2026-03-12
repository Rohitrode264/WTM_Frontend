import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../hooks/AuthContext';
import api from '../../helpers/api';
import { Droplets, Phone, Lock, User, Mail, MapPin, ChevronRight, Loader2, AlertCircle, Building2, CreditCard } from 'lucide-react';

const Register = () => {
    const [formData, setFormData] = useState({
        name: '',
        phoneNumber: '',
        email: '',
        password: '',
        address: '',
        bankName: '',
        bankAccountNumber: '',
        accountHolderName: '',
        panNumber: ''
    });
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.id]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (!formData.phoneNumber || !formData.password || !formData.name) {
            setError('Name, Phone Number, and Password are required');
            return;
        }

        setIsLoading(true);

        try {
            const response = await api.post('/contractors/register', formData);

            const { data } = response.data;
            const { token, refreshToken, user } = data;
            const accessToken = token; // backend returns `token`, we alias it

            login(accessToken, refreshToken, user);
            navigate('/dashboard', { replace: true });
        } catch (err: any) {
            setError(
                err.response?.data?.message || err.message || 'Registration failed. Please try again.'
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col md:flex-row font-sans selection:bg-blue-100 text-slate-900 overflow-x-hidden">
            {/* Left Column: Branding/Visual */}
            <div className="hidden lg:flex lg:w-1/3 relative overflow-hidden bg-blue-600">
                <div className="absolute inset-0">
                    <img
                        src="https://images.unsplash.com/photo-1541888087406-eb1e5c20d7ee?auto=format&fit=crop&q=80"
                        alt="Water Infrastructure"
                        className="w-full h-full object-cover opacity-30 mix-blend-overlay"
                    />
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-indigo-700 opacity-90" />
                </div>

                <div className="relative z-10 flex flex-col justify-between p-12 h-full text-white">
                    <div className="flex items-center gap-2">
                        <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
                            <Droplets className="w-6 h-6 text-white" />
                        </div>
                        <span className="text-xl font-bold tracking-tight">AquaFlow</span>
                    </div>

                    <div>
                        <h1 className="text-4xl font-bold leading-tight mb-6">
                            Join the Network <br />
                            <span className="text-blue-200">of Professionals</span>
                        </h1>
                        <p className="text-blue-100 text-base max-w-sm font-medium leading-relaxed opacity-90">
                            Partner with us to manage essential water infrastructure and drive digital transformation in utilities.
                        </p>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                            <p className="text-sm font-medium text-blue-100">Real-time monitoring</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                            <p className="text-sm font-medium text-blue-100">Automated reporting</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="w-1.5 h-1.5 rounded-full bg-blue-400" />
                            <p className="text-sm font-medium text-blue-100">Secure data handling</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Column: Register Form */}
            <div className="flex-1 flex items-center justify-center p-6 md:p-12 overflow-y-auto">
                <div className="w-full max-w-2xl py-8">
                    <div className="mb-10 text-center lg:text-left">
                        <div className="lg:hidden flex justify-center mb-6">
                            <div className="bg-blue-600 p-3 rounded-2xl shadow-lg shadow-blue-200">
                                <Droplets className="w-8 h-8 text-white" />
                            </div>
                        </div>
                        <h2 className="text-3xl font-bold text-slate-900 mb-2">Create Your Account</h2>
                        <p className="text-slate-500 font-medium leading-relaxed">
                            Start managing your water fleet today. Registration is simple and helps us ensure secure data management and timely payments for your services.
                        </p>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-8">
                        {error && (
                            <div className="p-4 rounded-xl bg-red-50 border border-red-100 text-red-600 text-sm font-medium flex items-start gap-3 animate-in fade-in slide-in-from-top-1">
                                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                                <span>{error}</span>
                            </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Personal Info Section */}
                            <div className="space-y-5">
                                <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest flex items-center gap-2">
                                    <span className="w-8 h-[1px] bg-blue-200" />
                                    Personal Details
                                </h3>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700 ml-1" htmlFor="name">Full Name</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                                            <User className="w-5 h-5" />
                                        </div>
                                        <input id="name" type="text" value={formData.name} onChange={handleChange} className="block w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200" placeholder="John Doe" />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700 ml-1" htmlFor="phoneNumber">Phone Number</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                                            <Phone className="w-5 h-5" />
                                        </div>
                                        <input id="phoneNumber" type="tel" value={formData.phoneNumber} onChange={handleChange} className="block w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200" placeholder="9876543210" />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700 ml-1" htmlFor="email">Email Address</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                                            <Mail className="w-5 h-5" />
                                        </div>
                                        <input id="email" type="email" value={formData.email} onChange={handleChange} className="block w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200" placeholder="john@example.com" />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700 ml-1" htmlFor="password">Password</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                                            <Lock className="w-5 h-5" />
                                        </div>
                                        <input id="password" type="password" value={formData.password} onChange={handleChange} className="block w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200" placeholder="••••••••" />
                                    </div>
                                </div>
                            </div>

                            {/* Professional Section */}
                            <div className="space-y-5">
                                <h3 className="text-xs font-bold text-blue-600 uppercase tracking-widest flex items-center gap-2">
                                    <span className="w-8 h-[1px] bg-blue-200" />
                                    Professional Profile
                                </h3>
                                <p className="text-xs text-slate-400 mt-1 mb-3">These details are required for processing your water supply payments securely.</p>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700 ml-1" htmlFor="panNumber">PAN Number</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                                            <CreditCard className="w-5 h-5" />
                                        </div>
                                        <input id="panNumber" type="text" value={formData.panNumber} onChange={handleChange} className="block w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200 uppercase" placeholder="ABCDE1234F" />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700 ml-1" htmlFor="bankName">Bank Name</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                                            <Building2 className="w-5 h-5" />
                                        </div>
                                        <input id="bankName" type="text" value={formData.bankName} onChange={handleChange} className="block w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200" placeholder="HDFC Bank" />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700 ml-1" htmlFor="bankAccountNumber">Account Number</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                                            <CreditCard className="w-5 h-5" />
                                        </div>
                                        <input id="bankAccountNumber" type="text" value={formData.bankAccountNumber} onChange={handleChange} className="block w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200" placeholder="50100200300400" />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700 ml-1" htmlFor="address">Address</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-blue-500 transition-colors">
                                            <MapPin className="w-5 h-5" />
                                        </div>
                                        <input id="address" type="text" value={formData.address} onChange={handleChange} className="block w-full pl-11 pr-4 py-3 bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all duration-200" placeholder="123 Street, City" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-6 pt-4">
                            <button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-blue-600 text-white font-bold py-4 px-4 rounded-xl shadow-lg shadow-blue-200 hover:bg-blue-700 active:scale-[0.98] transition-all duration-200 disabled:opacity-70 disabled:pointer-events-none flex items-center justify-center gap-2 group"
                            >
                                {isLoading ? (
                                    <>
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                        <span>Creating Account...</span>
                                    </>
                                ) : (
                                    <>
                                        <span>Complete Registration</span>
                                        <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                                    </>
                                )}
                            </button>

                            <p className="text-center text-slate-600 font-medium">
                                Already have an account? {' '}
                                <Link to="/login" className="text-blue-600 font-bold hover:text-blue-700 transition-colors">
                                    Sign In here
                                </Link>
                            </p>
                        </div>
                    </form>

                    <div className="mt-12 pt-8 border-t border-slate-100 flex flex-wrap justify-center gap-x-8 gap-y-4 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                        <a href="#" className="hover:text-slate-600 transition-colors">Compliance</a>
                        <a href="#" className="hover:text-slate-600 transition-colors">Security</a>
                        <a href="#" className="hover:text-slate-600 transition-colors">Help Center</a>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
