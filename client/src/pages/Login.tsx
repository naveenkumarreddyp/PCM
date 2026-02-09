import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, roleLabels } from '../context/AuthContext';
import { Lock, Mail, LogIn, AlertCircle, Shield, Building, Users, Briefcase, ChevronDown, ChevronUp, MapPin } from 'lucide-react';

export function Login() {
    const navigate = useNavigate();
    const { login, isLoading: authLoading } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [showAllDMs, setShowAllDMs] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);

        const result = await login(email, password);

        if (result.success) {
            navigate('/');
        } else {
            setError(result.error || 'Login failed');
        }

        setIsLoading(false);
    };

    const mainUsers = [
        { email: 'admin@amaragriscience.com', password: 'Pass@12345', role: 'ADMIN', icon: Shield, label: 'Admin' },
        { email: 'marketing@amaragriscience.com', password: 'Pass@12345', role: 'MARKETING_MANAGER', icon: Briefcase, label: 'Marketing' },
        { email: 'sm.ap@amaragriscience.com', password: 'Pass@12345', role: 'STATE_MANAGER', icon: Building, label: 'State Manager' },
    ];

    const districtManagers = [
        { email: 'dm.annamayya@amaragriscience.com', district: 'Annamayya' },
        { email: 'dm.anantapur@amaragriscience.com', district: 'Anantapur' },
        { email: 'dm.bapatla@amaragriscience.com', district: 'Bapatla' },
        { email: 'dm.chittoor@amaragriscience.com', district: 'Chittoor' },
        { email: 'dm.eastgodavari@amaragriscience.com', district: 'East Godavari' },
        { email: 'dm.eluru@amaragriscience.com', district: 'Eluru' },
        { email: 'dm.guntur@amaragriscience.com', district: 'Guntur' },
        { email: 'dm.kadapa@amaragriscience.com', district: 'Kadapa' },
        { email: 'dm.kakinada@amaragriscience.com', district: 'Kakinada' },
        { email: 'dm.krishna@amaragriscience.com', district: 'Krishna' },
        { email: 'dm.kurnool@amaragriscience.com', district: 'Kurnool' },
        { email: 'dm.nellore@amaragriscience.com', district: 'Nellore' },
        { email: 'dm.prakasam@amaragriscience.com', district: 'Prakasam' },
        { email: 'dm.srikakulam@amaragriscience.com', district: 'Srikakulam' },
        { email: 'dm.tirupati@amaragriscience.com', district: 'Tirupati' },
        { email: 'dm.vizag@amaragriscience.com', district: 'Visakhapatnam' },
        { email: 'dm.vizianagaram@amaragriscience.com', district: 'Vizianagaram' },
        { email: 'dm.westgodavari@amaragriscience.com', district: 'West Godavari' },
    ];

    const quickLogin = async (email: string, password: string) => {
        setEmail(email);
        setPassword(password);
        setIsLoading(true);
        setError('');

        const result = await login(email, password);

        if (result.success) {
            navigate('/');
        } else {
            setError(result.error || 'Login failed');
        }

        setIsLoading(false);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md">
                {/* Logo and Title */}
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl mb-4 shadow-lg">
                        <Shield className="w-8 h-8 text-white" />
                    </div>
                    <h1 className="text-2xl font-bold text-gray-900">Dealer Certificate</h1>
                    <p className="text-gray-600 mt-1">Management System</p>
                </div>

                {/* Login Card */}
                <div className="bg-white rounded-2xl shadow-xl p-8">
                    <h2 className="text-xl font-semibold text-gray-900 mb-6 text-center">Sign In</h2>

                    {error && (
                        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg flex items-center gap-2 text-red-700">
                            <AlertCircle className="w-5 h-5 flex-shrink-0" />
                            <span className="text-sm">{error}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                                    placeholder="you@company.com"
                                    required
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition-colors"
                                    placeholder="••••••••"
                                    required
                                />
                            </div>
                        </div>

                        <button
                            type="submit"
                            disabled={isLoading}
                            className="w-full py-2.5 px-4 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-medium rounded-lg hover:from-emerald-600 hover:to-teal-700 focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                        >
                            {isLoading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Signing in...
                                </>
                            ) : (
                                <>
                                    <LogIn className="w-5 h-5" />
                                    Sign In
                                </>
                            )}
                        </button>
                    </form>
                </div>

                {/* Quick Login for Demo */}
                <div className="mt-6 bg-white/80 backdrop-blur rounded-xl p-4">
                    <h3 className="text-sm font-medium text-gray-700 mb-3 text-center">
                        Quick Demo Login <span className="text-gray-400">(Password: Pass@12345)</span>
                    </h3>

                    {/* Main Users */}
                    <div className="grid grid-cols-3 gap-2 mb-3">
                        {mainUsers.map((user) => {
                            const Icon = user.icon;
                            return (
                                <button
                                    key={user.email}
                                    onClick={() => quickLogin(user.email, user.password)}
                                    disabled={isLoading}
                                    className="flex flex-col items-center gap-1 p-2 text-xs bg-white border border-gray-200 rounded-lg hover:bg-gray-50 hover:border-emerald-300 transition-colors disabled:opacity-50"
                                >
                                    <Icon className="w-5 h-5 text-emerald-600" />
                                    <span className="text-gray-700 font-medium">{user.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* District Managers Toggle */}
                    <button
                        onClick={() => setShowAllDMs(!showAllDMs)}
                        className="w-full flex items-center justify-center gap-2 py-2 text-sm text-emerald-600 hover:text-emerald-700 font-medium"
                    >
                        <Users className="w-4 h-4" />
                        District Managers ({districtManagers.length})
                        {showAllDMs ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>

                    {/* District Managers Grid */}
                    {showAllDMs && (
                        <div className="grid grid-cols-3 gap-2 mt-2 max-h-48 overflow-y-auto">
                            {districtManagers.map((dm) => (
                                <button
                                    key={dm.email}
                                    onClick={() => quickLogin(dm.email, 'Pass@12345')}
                                    disabled={isLoading}
                                    className="flex items-center gap-1.5 p-2 text-xs bg-white border border-gray-200 rounded-lg hover:bg-emerald-50 hover:border-emerald-300 transition-colors disabled:opacity-50"
                                >
                                    <MapPin className="w-3 h-3 text-emerald-600 flex-shrink-0" />
                                    <span className="text-gray-700 truncate">{dm.district}</span>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
