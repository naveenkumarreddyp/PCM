import { NavLink, useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Package,
    Settings,
    Factory,
    Store,
    ClipboardList,
    LogOut,
    User
} from 'lucide-react';
import { useAuth, roleLabels, roleColors } from '../context/AuthContext';

const navItems = [
    { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/dealers', icon: Store, label: 'Dealers' },
    { to: '/requests', icon: ClipboardList, label: 'Requests' },
    { to: '/manufacturers', icon: Factory, label: 'Manufacturers' },
    { to: '/products', icon: Package, label: 'Products' },
    { to: '/settings', icon: Settings, label: 'Settings' },
];

export function Sidebar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <aside className="w-64 bg-gradient-to-b from-slate-900 to-slate-800 text-white min-h-screen p-4 flex flex-col">
            <div className="mb-8">
                <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                    Dealer Certificate
                </h1>
                <p className="text-xs text-slate-400 mt-1">Management System v2.0</p>
            </div>

            {/* User Info */}
            {user && (
                <div className="mb-6 p-3 bg-slate-800/50 rounded-lg border border-slate-700">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-emerald-600 rounded-full flex items-center justify-center">
                            <User className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-white truncate">{user.name}</p>
                            <span className={`inline-block text-xs px-2 py-0.5 rounded-full ${roleColors[user.role]}`}>
                                {roleLabels[user.role]}
                            </span>
                        </div>
                    </div>
                </div>
            )}

            <nav className="flex-1">
                <ul className="space-y-2">
                    {navItems.map(({ to, icon: Icon, label }) => (
                        <li key={to}>
                            <NavLink
                                to={to}
                                className={({ isActive }) =>
                                    `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${isActive
                                        ? 'bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 text-emerald-400 border-l-4 border-emerald-400'
                                        : 'text-slate-300 hover:bg-slate-700/50 hover:text-white'
                                    }`
                                }
                            >
                                <Icon size={20} />
                                <span className="font-medium">{label}</span>
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>

            <div className="pt-4 border-t border-slate-700 space-y-3">
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-slate-300 hover:bg-red-500/20 hover:text-red-400 transition-all duration-200"
                >
                    <LogOut size={20} />
                    <span className="font-medium">Logout</span>
                </button>
                <p className="text-xs text-slate-500 text-center">v2.0.0</p>
            </div>
        </aside>
    );
}
