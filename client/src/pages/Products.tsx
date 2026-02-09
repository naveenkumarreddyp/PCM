import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Package, AlertTriangle } from 'lucide-react';
import { api } from '../lib/api';
import { useToast } from '../components/Toast';

interface Manufacturer {
    _id: string;
    name: string;
    manufacturingPremises: { locationName: string }[];
}

interface Product {
    _id: string;
    tradeName: string;
    description: string;
    registrationNo: string;
    manufacturerId: Manufacturer;
    premiseLocationName: string;
    validUntil: string;
    isActive: boolean;
}

export function Products() {
    const { addToast } = useToast();
    const [products, setProducts] = useState<Product[]>([]);
    const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [formData, setFormData] = useState({
        tradeName: '',
        description: '',
        registrationNo: '',
        manufacturerId: '',
        premiseLocationName: '',
        validUntil: '',
        isActive: true,
    });

    const fetchData = async () => {
        try {
            const [productsRes, manufacturersRes] = await Promise.all([
                api.getProducts(),
                api.getManufacturers(),
            ]);
            if (productsRes.success && 'data' in productsRes) {
                setProducts(Array.isArray(productsRes.data) ? productsRes.data : []);
            }
            if (manufacturersRes.success && 'data' in manufacturersRes) {
                setManufacturers(Array.isArray(manufacturersRes.data) ? manufacturersRes.data : []);
            }
        } catch (error) {
            console.error('Failed to fetch data:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            let response;
            if (editingId) {
                response = await api.updateProduct(editingId, formData);
            } else {
                response = await api.createProduct(formData);
            }

            if (!response.success) {
                addToast('error', 'Operation Failed', 'error' in response ? response.error : 'Unknown error');
                return;
            }

            addToast('success',
                editingId ? 'Product Updated' : 'Product Created',
                response.message || `${formData.tradeName} has been ${editingId ? 'updated' : 'created'} successfully.`
            );
            setShowForm(false);
            setEditingId(null);
            setFormData({
                tradeName: '',
                description: '',
                registrationNo: '',
                manufacturerId: '',
                premiseLocationName: '',
                validUntil: '',
                isActive: true,
            });
            fetchData();
        } catch (error) {
            console.error('Failed to save product:', error);
            addToast('error', 'Operation Failed', 'An unexpected error occurred. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (product: Product) => {
        setFormData({
            tradeName: product.tradeName,
            description: product.description,
            registrationNo: product.registrationNo,
            manufacturerId: product.manufacturerId._id,
            premiseLocationName: product.premiseLocationName,
            validUntil: product.validUntil.split('T')[0],
            isActive: product.isActive,
        });
        setEditingId(product._id);
        setShowForm(true);
    };

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this product?')) {
            try {
                await api.deleteProduct(id);
                fetchData();
            } catch (error) {
                console.error('Failed to delete product:', error);
            }
        }
    };

    const isExpired = (date: string) => new Date(date) < new Date();
    const selectedManufacturer = manufacturers.find(m => m._id === formData.manufacturerId);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-500"></div>
            </div>
        );
    }

    return (
        <div>
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">Products</h1>
                    <p className="text-slate-500 mt-1">Manage product catalog and license validity</p>
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-lg hover:from-emerald-600 hover:to-teal-700 transition-all duration-200"
                >
                    <Plus size={20} />
                    Add Product
                </button>
            </div>

            {showForm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-lg">
                        <h2 className="text-xl font-bold text-slate-800 mb-4">
                            {editingId ? 'Edit Product' : 'Add Product'}
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Trade Name</label>
                                <input
                                    type="text"
                                    value={formData.tradeName}
                                    onChange={(e) => setFormData({ ...formData, tradeName: e.target.value })}
                                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                                <textarea
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                    rows={2}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Registration No</label>
                                <input
                                    type="text"
                                    value={formData.registrationNo}
                                    onChange={(e) => setFormData({ ...formData, registrationNo: e.target.value })}
                                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Manufacturer</label>
                                <select
                                    value={formData.manufacturerId}
                                    onChange={(e) => setFormData({ ...formData, manufacturerId: e.target.value, premiseLocationName: '' })}
                                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                    required
                                >
                                    <option value="">Select Manufacturer</option>
                                    {manufacturers.map((m) => (
                                        <option key={m._id} value={m._id}>{m.name}</option>
                                    ))}
                                </select>
                            </div>
                            {selectedManufacturer && (
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">Manufacturing Premise</label>
                                    <select
                                        value={formData.premiseLocationName}
                                        onChange={(e) => setFormData({ ...formData, premiseLocationName: e.target.value })}
                                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                        required
                                    >
                                        <option value="">Select Premise</option>
                                        {selectedManufacturer.manufacturingPremises.map((p) => (
                                            <option key={p.locationName} value={p.locationName}>{p.locationName}</option>
                                        ))}
                                    </select>
                                </div>
                            )}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Valid Until</label>
                                <input
                                    type="date"
                                    value={formData.validUntil}
                                    onChange={(e) => setFormData({ ...formData, validUntil: e.target.value })}
                                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                    required
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <input
                                    type="checkbox"
                                    id="isActive"
                                    checked={formData.isActive}
                                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                                    className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                                />
                                <label htmlFor="isActive" className="text-sm font-medium text-slate-700">Active</label>
                            </div>
                            <div className="flex gap-2 justify-end">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowForm(false);
                                        setEditingId(null);
                                    }}
                                    className="px-4 py-2 text-slate-600 hover:text-slate-800"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-lg hover:from-emerald-600 hover:to-teal-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                >
                                    {submitting && (
                                        <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
                                    )}
                                    {submitting ? 'Saving...' : (editingId ? 'Update' : 'Create')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-2xl shadow-lg shadow-slate-200/50 overflow-hidden">
                <table className="w-full">
                    <thead>
                        <tr className="bg-slate-50 border-b border-slate-200">
                            <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Trade Name</th>
                            <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Registration No</th>
                            <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Manufacturer</th>
                            <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Premise</th>
                            <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Valid Until</th>
                            <th className="text-left px-6 py-4 text-sm font-semibold text-slate-600">Status</th>
                            <th className="text-right px-6 py-4 text-sm font-semibold text-slate-600">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {products.length === 0 ? (
                            <tr>
                                <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                                    No products found. Add your first product to get started.
                                </td>
                            </tr>
                        ) : (
                            products.map((product) => (
                                <tr key={product._id} className="border-b border-slate-100 hover:bg-slate-50">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-600">
                                                <Package className="text-white" size={16} />
                                            </div>
                                            <span className="font-medium text-slate-800">{product.tradeName}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600">{product.registrationNo}</td>
                                    <td className="px-6 py-4 text-slate-600">{product.manufacturerId?.name || 'N/A'}</td>
                                    <td className="px-6 py-4 text-slate-600">{product.premiseLocationName}</td>
                                    <td className="px-6 py-4">
                                        <span className={`flex items-center gap-1 ${isExpired(product.validUntil) ? 'text-red-600' : 'text-slate-600'}`}>
                                            {isExpired(product.validUntil) && <AlertTriangle size={14} />}
                                            {new Date(product.validUntil).toLocaleDateString()}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${product.isActive && !isExpired(product.validUntil)
                                            ? 'bg-emerald-100 text-emerald-700'
                                            : 'bg-red-100 text-red-700'
                                            }`}>
                                            {product.isActive && !isExpired(product.validUntil) ? 'Active' : 'Inactive'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <button
                                            onClick={() => handleEdit(product)}
                                            className="p-2 text-slate-400 hover:text-emerald-600 transition-colors"
                                        >
                                            <Pencil size={18} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(product._id)}
                                            className="p-2 text-slate-400 hover:text-red-600 transition-colors"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
