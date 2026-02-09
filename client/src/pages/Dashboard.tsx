import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
    FileText, Clock, CheckCircle, XCircle, AlertTriangle,
    Store, Package, Factory, Calendar, TrendingUp, RefreshCw,
    ChevronRight, Loader2
} from 'lucide-react';
import { useAuth, roleLabels, roleColors } from '../context/AuthContext';
import { API_BASE_URL } from '../lib/config';

interface DashboardStats {
    requests: {
        pendingState: number;
        pendingMkt: number;
        approved: number;
        rejected: number;
        total: number;
    };
    entities: {
        dealers: number;
        products: number;
        manufacturers: number;
    };
}

interface ExpiryData {
    summary: {
        dealers: { critical: number; warning: number; info: number; notice: number };
        products: { critical: number; warning: number; info: number; notice: number };
        manufacturers: { critical: number; warning: number; info: number; notice: number };
    };
}

export function Dashboard() {
    const { user } = useAuth();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [expiry, setExpiry] = useState<ExpiryData | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            const [statsRes, expiryRes] = await Promise.all([
                fetch(`${API_BASE_URL}/dashboard/stats`).then(r => r.json()),
                fetch(`${API_BASE_URL}/dashboard/expiry`).then(r => r.json()),
            ]);

            if (statsRes.success) setStats(statsRes.data);
            if (expiryRes.success) setExpiry(expiryRes.data);
        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
            </div>
        );
    }

    const requestStats = [
        { label: 'Pending State', value: stats?.requests.pendingState || 0, color: 'bg-yellow-500', icon: Clock },
        { label: 'Pending Marketing', value: stats?.requests.pendingMkt || 0, color: 'bg-orange-500', icon: Clock },
        { label: 'Approved', value: stats?.requests.approved || 0, color: 'bg-emerald-500', icon: CheckCircle },
        { label: 'Rejected', value: stats?.requests.rejected || 0, color: 'bg-red-500', icon: XCircle },
    ];

    const entityStats = [
        { label: 'Dealers', value: stats?.entities.dealers || 0, icon: Store, href: '/dealers' },
        { label: 'Products', value: stats?.entities.products || 0, icon: Package, href: '/products' },
        { label: 'Manufacturers', value: stats?.entities.manufacturers || 0, icon: Factory, href: '/manufacturers' },
    ];

    const expiryCategories = [
        { key: 'dealers', label: 'Dealer Licenses', icon: Store },
        { key: 'products', label: 'Product CIB', icon: Package },
        { key: 'manufacturers', label: 'Mfg Licenses', icon: Factory },
    ] as const;

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Welcome Header */}
            <div className="mb-8 flex justify-between items-start">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
                    <p className="text-gray-600">
                        Welcome back, {user?.name || 'User'}
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <span className={`px-3 py-1.5 rounded-full text-sm font-medium ${roleColors[user?.role || 'ADMIN']}`}>
                        {roleLabels[user?.role || 'ADMIN']}
                    </span>
                    <button
                        onClick={() => window.location.reload()}
                        className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <RefreshCw className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Request Stats */}
            <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-emerald-600" />
                    Certificate Requests
                </h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {requestStats.map((stat) => (
                        <div key={stat.label} className="bg-white rounded-xl border border-gray-200 p-5">
                            <div className="flex items-center gap-3">
                                <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${stat.color}`}>
                                    <stat.icon className="w-6 h-6 text-white" />
                                </div>
                                <div>
                                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                                    <p className="text-sm text-gray-500">{stat.label}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                <Link
                    to="/requests"
                    className="mt-4 inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-700 text-sm font-medium"
                >
                    View all requests
                    <ChevronRight className="w-4 h-4" />
                </Link>
            </div>

            {/* Entity Stats */}
            <div className="mb-8">
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-emerald-600" />
                    Master Data
                </h2>
                <div className="grid grid-cols-3 gap-4">
                    {entityStats.map((stat) => (
                        <Link
                            key={stat.label}
                            to={stat.href}
                            className="bg-white rounded-xl border border-gray-200 p-5 hover:border-emerald-300 hover:shadow-md transition-all group"
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-emerald-100 rounded-xl flex items-center justify-center group-hover:bg-emerald-200 transition-colors">
                                        <stat.icon className="w-6 h-6 text-emerald-600" />
                                    </div>
                                    <div>
                                        <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                                        <p className="text-sm text-gray-500">{stat.label}</p>
                                    </div>
                                </div>
                                <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-emerald-500 transition-colors" />
                            </div>
                        </Link>
                    ))}
                </div>
            </div>

            {/* Expiry Dashboard */}
            <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-emerald-600" />
                    Expiry Alerts
                </h2>
                <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Category</th>
                                <th className="px-4 py-3 text-center text-sm font-medium text-red-600">
                                    <span className="flex items-center justify-center gap-1">
                                        <AlertTriangle className="w-4 h-4" />
                                        &lt;7 days
                                    </span>
                                </th>
                                <th className="px-4 py-3 text-center text-sm font-medium text-orange-600">&lt;30 days</th>
                                <th className="px-4 py-3 text-center text-sm font-medium text-yellow-600">&lt;60 days</th>
                                <th className="px-4 py-3 text-center text-sm font-medium text-blue-600">&lt;90 days</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {expiryCategories.map((cat) => {
                                const data = expiry?.summary[cat.key];
                                return (
                                    <tr key={cat.key} className="hover:bg-gray-50">
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                <cat.icon className="w-5 h-5 text-gray-400" />
                                                <span className="font-medium text-gray-900">{cat.label}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {data?.critical ? (
                                                <span className="inline-flex items-center justify-center w-8 h-8 bg-red-100 text-red-700 font-bold rounded-full">
                                                    {data.critical}
                                                </span>
                                            ) : (
                                                <span className="text-gray-300">-</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {data?.warning ? (
                                                <span className="inline-flex items-center justify-center w-8 h-8 bg-orange-100 text-orange-700 font-bold rounded-full">
                                                    {data.warning}
                                                </span>
                                            ) : (
                                                <span className="text-gray-300">-</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {data?.info ? (
                                                <span className="inline-flex items-center justify-center w-8 h-8 bg-yellow-100 text-yellow-700 font-bold rounded-full">
                                                    {data.info}
                                                </span>
                                            ) : (
                                                <span className="text-gray-300">-</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            {data?.notice ? (
                                                <span className="inline-flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-700 font-bold rounded-full">
                                                    {data.notice}
                                                </span>
                                            ) : (
                                                <span className="text-gray-300">-</span>
                                            )}
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Quick Actions */}
            {user?.role === 'DISTRICT_MANAGER' && (
                <div className="mt-8">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
                    <div className="flex gap-4">
                        <Link
                            to="/requests/new"
                            className="flex items-center gap-2 px-4 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                        >
                            <FileText className="w-5 h-5" />
                            Create New Request
                        </Link>
                        <Link
                            to="/dealers"
                            className="flex items-center gap-2 px-4 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                            <Store className="w-5 h-5" />
                            Manage Dealers
                        </Link>
                    </div>
                </div>
            )}
        </div>
    );
}
