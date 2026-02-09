import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Building } from 'lucide-react';
import { api } from '../lib/api';
import { useToast } from '../components/Toast';

interface ManufacturingPremise {
    locationName: string;
    address: string;
    licenseNo: string;
}

interface Manufacturer {
    _id: string;
    name: string;
    regdOffice: string;
    localOffice: string;
    manufacturingPremises: ManufacturingPremise[];
}

export function Manufacturers() {
    const { addToast } = useToast();
    const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [deleting, setDeleting] = useState<string | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        regdOffice: '',
        localOffice: '',
        manufacturingPremises: [{ locationName: '', address: '', licenseNo: '' }],
    });

    const fetchManufacturers = async () => {
        try {
            const response = await api.getManufacturers();
            if (response.success && 'data' in response) {
                setManufacturers(Array.isArray(response.data) ? response.data : []);
            } else {
                console.error('Failed to fetch manufacturers:', response.error);
            }
        } catch (error) {
            console.error('Failed to fetch manufacturers:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchManufacturers();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            let response;
            if (editingId) {
                response = await api.updateManufacturer(editingId, formData);
            } else {
                response = await api.createManufacturer(formData);
            }

            // Check if API returned an error
            if (!response.success) {
                addToast('error', 'Operation Failed', response.error || 'Unknown error');
                return;
            }

            // Success
            addToast('success',
                editingId ? 'Manufacturer Updated' : 'Manufacturer Created',
                response.message || `${formData.name} has been ${editingId ? 'updated' : 'created'} successfully.`
            );
            setShowForm(false);
            setEditingId(null);
            setFormData({
                name: '',
                regdOffice: '',
                localOffice: '',
                manufacturingPremises: [{ locationName: '', address: '', licenseNo: '' }],
            });
            await fetchManufacturers();
        } catch (error) {
            console.error('Failed to save manufacturer:', error);
            addToast('error', 'Operation Failed', 'An unexpected error occurred. Please try again.');
        } finally {
            setSubmitting(false);
        }
    };

    const handleEdit = (manufacturer: Manufacturer) => {
        setFormData({
            name: manufacturer.name,
            regdOffice: manufacturer.regdOffice,
            localOffice: manufacturer.localOffice,
            manufacturingPremises: manufacturer.manufacturingPremises,
        });
        setEditingId(manufacturer._id);
        setShowForm(true);
    };

    const handleDelete = async (id: string, name: string) => {
        if (confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
            setDeleting(id);
            try {
                const response = await api.deleteManufacturer(id);
                if (!response.success) {
                    addToast('error', 'Delete Failed', 'error' in response ? response.error : 'Unknown error');
                } else {
                    addToast('success', 'Manufacturer Deleted', response.message || `${name} has been deleted successfully.`);
                    await fetchManufacturers();
                }
            } catch (error) {
                console.error('Failed to delete manufacturer:', error);
                addToast('error', 'Delete Failed', 'An unexpected error occurred. Please try again.');
            } finally {
                setDeleting(null);
            }
        }
    };

    const addPremise = () => {
        setFormData({
            ...formData,
            manufacturingPremises: [
                ...formData.manufacturingPremises,
                { locationName: '', address: '', licenseNo: '' },
            ],
        });
    };

    const updatePremise = (index: number, field: string, value: string) => {
        const updated = [...formData.manufacturingPremises];
        updated[index] = { ...updated[index], [field]: value };
        setFormData({ ...formData, manufacturingPremises: updated });
    };

    const removePremise = (index: number) => {
        const updated = formData.manufacturingPremises.filter((_, i) => i !== index);
        setFormData({ ...formData, manufacturingPremises: updated });
    };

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
                    <h1 className="text-3xl font-bold text-slate-800">Manufacturers</h1>
                    <p className="text-slate-500 mt-1">Manage principal companies and their premises</p>
                </div>
                <button
                    onClick={() => setShowForm(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-lg hover:from-emerald-600 hover:to-teal-700 transition-all duration-200"
                >
                    <Plus size={20} />
                    Add Manufacturer
                </button>
            </div>

            {showForm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <h2 className="text-xl font-bold text-slate-800 mb-4">
                            {editingId ? 'Edit Manufacturer' : 'Add Manufacturer'}
                        </h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Company Name</label>
                                <input
                                    type="text"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Registered Office</label>
                                <textarea
                                    value={formData.regdOffice}
                                    onChange={(e) => setFormData({ ...formData, regdOffice: e.target.value })}
                                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                    rows={2}
                                    required
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Local Office</label>
                                <textarea
                                    value={formData.localOffice}
                                    onChange={(e) => setFormData({ ...formData, localOffice: e.target.value })}
                                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                                    rows={2}
                                    required
                                />
                            </div>
                            <div>
                                <div className="flex justify-between items-center mb-2">
                                    <label className="block text-sm font-medium text-slate-700">Manufacturing Premises</label>
                                    <button
                                        type="button"
                                        onClick={addPremise}
                                        className="text-sm text-emerald-600 hover:text-emerald-700"
                                    >
                                        + Add Premise
                                    </button>
                                </div>
                                {formData.manufacturingPremises.map((premise, index) => (
                                    <div key={index} className="p-4 bg-slate-50 rounded-lg mb-2">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="text-sm font-medium text-slate-600">Premise {index + 1}</span>
                                            {index > 0 && (
                                                <button
                                                    type="button"
                                                    onClick={() => removePremise(index)}
                                                    className="text-red-500 hover:text-red-700"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            )}
                                        </div>
                                        <div className="grid grid-cols-3 gap-2">
                                            <input
                                                type="text"
                                                placeholder="Location Name"
                                                value={premise.locationName}
                                                onChange={(e) => updatePremise(index, 'locationName', e.target.value)}
                                                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                                                required
                                            />
                                            <input
                                                type="text"
                                                placeholder="Address"
                                                value={premise.address}
                                                onChange={(e) => updatePremise(index, 'address', e.target.value)}
                                                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                                                required
                                            />
                                            <input
                                                type="text"
                                                placeholder="License No"
                                                value={premise.licenseNo}
                                                onChange={(e) => updatePremise(index, 'licenseNo', e.target.value)}
                                                className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                                                required
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                            <div className="flex gap-2 justify-end">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowForm(false);
                                        setEditingId(null);
                                        setFormData({
                                            name: '',
                                            regdOffice: '',
                                            localOffice: '',
                                            manufacturingPremises: [{ locationName: '', address: '', licenseNo: '' }],
                                        });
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

            <div className="grid gap-4">
                {manufacturers.length === 0 ? (
                    <div className="bg-white rounded-2xl p-8 text-center text-slate-500">
                        No manufacturers found. Add your first manufacturer to get started.
                    </div>
                ) : (
                    manufacturers.map((manufacturer) => (
                        <div
                            key={manufacturer._id}
                            className="bg-white rounded-2xl shadow-lg shadow-slate-200/50 p-6 hover:shadow-xl transition-shadow"
                        >
                            <div className="flex justify-between items-start">
                                <div className="flex items-start gap-4">
                                    <div className="p-3 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600">
                                        <Building className="text-white" size={24} />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-slate-800">{manufacturer.name}</h3>
                                        <p className="text-sm text-slate-500 mt-1">{manufacturer.regdOffice}</p>
                                        <p className="text-sm text-slate-400">{manufacturer.localOffice}</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleEdit(manufacturer)}
                                        className="p-2 text-slate-400 hover:text-emerald-600 transition-colors"
                                        disabled={deleting === manufacturer._id}
                                    >
                                        <Pencil size={18} />
                                    </button>
                                    <button
                                        onClick={() => handleDelete(manufacturer._id, manufacturer.name)}
                                        className="p-2 text-slate-400 hover:text-red-600 transition-colors disabled:opacity-50"
                                        disabled={deleting === manufacturer._id}
                                    >
                                        {deleting === manufacturer._id ? (
                                            <div className="animate-spin rounded-full h-[18px] w-[18px] border-2 border-red-500 border-t-transparent"></div>
                                        ) : (
                                            <Trash2 size={18} />
                                        )}
                                    </button>
                                </div>
                            </div>
                            {manufacturer.manufacturingPremises.length > 0 && (
                                <div className="mt-4 pt-4 border-t border-slate-100">
                                    <p className="text-sm font-medium text-slate-600 mb-2">Manufacturing Premises:</p>
                                    <div className="flex flex-wrap gap-2">
                                        {manufacturer.manufacturingPremises.map((premise, i) => (
                                            <span
                                                key={i}
                                                className="px-3 py-1 bg-slate-100 rounded-full text-sm text-slate-600"
                                            >
                                                {premise.locationName} ({premise.licenseNo})
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
