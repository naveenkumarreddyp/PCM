import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Search, Store, MapPin, Phone, Mail, Building, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { API_BASE_URL } from '../lib/config';

interface District {
    _id: string;
    name: string;
    stateId: { _id: string; name: string; code: string };
}

interface Dealer {
    _id: string;
    name: string;
    firmName: string;
    address: string;
    email: string;
    phone: string;
    districtId: District;
    licenseNo: string;
    licenseValidUntil: string;
    isActive: boolean;
}

export function Dealers() {
    const { user, hasRole } = useAuth();
    const { addToast } = useToast();
    const [dealers, setDealers] = useState<Dealer[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [districts, setDistricts] = useState<District[]>([]);

    const [formData, setFormData] = useState({
        name: '',
        firmName: '',
        address: '',
        email: '',
        phone: '',
        districtId: '',
        licenseNo: '',
        licenseValidUntil: '',
    });

    const fetchDealers = async () => {
        try {
            const params = new URLSearchParams();
            if (searchTerm) params.append('search', searchTerm);

            // Scope by user's district if they're a District Manager
            if (user?.role === 'DISTRICT_MANAGER' && user.districtId) {
                params.append('districtId', user.districtId._id);
            }

            const response = await fetch(`${API_BASE_URL}/dealers?${params}`);
            const data = await response.json();
            if (data.success) {
                setDealers(data.data || []);
            }
        } catch (error) {
            console.error('Failed to fetch dealers:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchDistricts = async () => {
        try {
            const response = await fetch(`${API_BASE_URL}/districts`);
            const data = await response.json();
            if (data.success) {
                setDistricts(data.data || []);
            }
        } catch (error) {
            console.error('Failed to fetch districts:', error);
        }
    };

    useEffect(() => {
        fetchDealers();
        fetchDistricts();
    }, [searchTerm]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const url = editingId
                ? `${API_BASE_URL}/dealers/${editingId}`
                : `${API_BASE_URL}/dealers`;

            const response = await fetch(url, {
                method: editingId ? 'PUT' : 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData),
            });

            const data = await response.json();

            if (data.success) {
                addToast('success', editingId ? 'Dealer Updated' : 'Dealer Created', data.message);
                setShowForm(false);
                setEditingId(null);
                resetForm();
                fetchDealers();
            } else {
                addToast('error', 'Operation Failed', data.error);
            }
        } catch (error) {
            addToast('error', 'Error', 'An unexpected error occurred');
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (dealer: Dealer) => {
        setFormData({
            name: dealer.name,
            firmName: dealer.firmName,
            address: dealer.address,
            email: dealer.email,
            phone: dealer.phone,
            districtId: dealer.districtId._id,
            licenseNo: dealer.licenseNo,
            licenseValidUntil: dealer.licenseValidUntil.split('T')[0],
        });
        setEditingId(dealer._id);
        setShowForm(true);
    };

    const handleDelete = async (id: string, name: string) => {
        if (!confirm(`Delete dealer "${name}"?`)) return;

        try {
            const response = await fetch(`${API_BASE_URL}/dealers/${id}`, {
                method: 'DELETE',
            });
            const data = await response.json();

            if (data.success) {
                addToast('success', 'Dealer Deleted', data.message);
                fetchDealers();
            } else {
                addToast('error', 'Delete Failed', data.error);
            }
        } catch (error) {
            addToast('error', 'Error', 'Failed to delete dealer');
        }
    };

    const resetForm = () => {
        setFormData({
            name: '',
            firmName: '',
            address: '',
            email: '',
            phone: '',
            districtId: '',
            licenseNo: '',
            licenseValidUntil: '',
        });
    };

    const canManage = hasRole(['ADMIN', 'DISTRICT_MANAGER']);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
            </div>
        );
    }

    return (
        <div className="p-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Dealers</h1>
                    <p className="text-gray-600">Manage authorised dealers</p>
                </div>
                {canManage && (
                    <button
                        onClick={() => { setShowForm(true); setEditingId(null); resetForm(); }}
                        className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                    >
                        <Plus className="w-5 h-5" />
                        Add Dealer
                    </button>
                )}
            </div>

            {/* Search */}
            <div className="mb-6">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search dealers by name, firm, or license..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
                    />
                </div>
            </div>

            {/* Dealers Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {dealers.map((dealer) => (
                    <div key={dealer._id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-3">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                                    <Store className="w-5 h-5 text-emerald-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-gray-900">{dealer.firmName}</h3>
                                    <p className="text-sm text-gray-500">{dealer.name}</p>
                                </div>
                            </div>
                            {canManage && (
                                <div className="flex gap-1">
                                    <button
                                        onClick={() => handleEdit(dealer)}
                                        className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                    >
                                        <Pencil className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(dealer._id, dealer.firmName)}
                                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                            )}
                        </div>

                        <div className="space-y-2 text-sm">
                            <div className="flex items-center gap-2 text-gray-600">
                                <MapPin className="w-4 h-4 flex-shrink-0" />
                                <span className="truncate">{dealer.address}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-600">
                                <Building className="w-4 h-4 flex-shrink-0" />
                                <span>{dealer.districtId?.name}, {dealer.districtId?.stateId?.name}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-600">
                                <Phone className="w-4 h-4 flex-shrink-0" />
                                <span>{dealer.phone}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-600">
                                <Mail className="w-4 h-4 flex-shrink-0" />
                                <span className="truncate">{dealer.email}</span>
                            </div>
                        </div>

                        <div className="mt-4 pt-3 border-t border-gray-100 flex justify-between items-center">
                            <span className="text-xs text-gray-500">License: {dealer.licenseNo}</span>
                            <span className={`text-xs px-2 py-1 rounded-full ${new Date(dealer.licenseValidUntil) < new Date()
                                ? 'bg-red-100 text-red-700'
                                : 'bg-green-100 text-green-700'
                                }`}>
                                Valid until {new Date(dealer.licenseValidUntil).toLocaleDateString()}
                            </span>
                        </div>
                    </div>
                ))}
            </div>

            {dealers.length === 0 && (
                <div className="text-center py-12 text-gray-500">
                    No dealers found. {canManage && 'Add your first dealer to get started.'}
                </div>
            )}

            {/* Form Modal */}
            {showForm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
                        <h2 className="text-xl font-semibold mb-4">
                            {editingId ? 'Edit Dealer' : 'Add New Dealer'}
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Contact Name</label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Firm Name</label>
                                    <input
                                        type="text"
                                        value={formData.firmName}
                                        onChange={(e) => setFormData({ ...formData, firmName: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                                <textarea
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500"
                                    rows={2}
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                    <input
                                        type="email"
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                                    <input
                                        type="tel"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500"
                                        required
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">District</label>
                                <select
                                    value={formData.districtId}
                                    onChange={(e) => setFormData({ ...formData, districtId: e.target.value })}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500"
                                    required
                                >
                                    <option value="">Select District</option>
                                    {districts.map((d) => (
                                        <option key={d._id} value={d._id}>
                                            {d.name} ({d.stateId?.name})
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">License No</label>
                                    <input
                                        type="text"
                                        value={formData.licenseNo}
                                        onChange={(e) => setFormData({ ...formData, licenseNo: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Valid Until</label>
                                    <input
                                        type="date"
                                        value={formData.licenseValidUntil}
                                        onChange={(e) => setFormData({ ...formData, licenseValidUntil: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    className="flex-1 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="flex-1 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50"
                                >
                                    {submitting ? 'Saving...' : (editingId ? 'Update' : 'Create')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
