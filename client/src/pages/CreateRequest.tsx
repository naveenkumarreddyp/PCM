import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Store, Package, Calendar, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { API_BASE_URL } from '../lib/config';

interface Dealer { _id: string; firmName: string; name: string; districtId: any; }
interface Manufacturer { _id: string; name: string; address?: string; }
interface Product {
    _id: string;
    name: string;
    tradeName: string;
    commonName?: string;
    cibRegNo?: string;
    manufacturerId?: Manufacturer;
}

export function CreateRequest() {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { addToast } = useToast();

    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [dealers, setDealers] = useState<Dealer[]>([]);
    const [products, setProducts] = useState<Product[]>([]);

    const [selectedDealer, setSelectedDealer] = useState<string>('');
    const [selectedProducts, setSelectedProducts] = useState<string[]>([]);
    const [validityFrom, setValidityFrom] = useState(new Date().toISOString().split('T')[0]);
    const [validityUntil, setValidityUntil] = useState(
        new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    );

    useEffect(() => {
        if (!user) return;
        setLoading(true);

        // Build dealer query params - filter by user's district for District Managers
        const dealerParams = new URLSearchParams();
        if (user.role === 'DISTRICT_MANAGER' && user.districtId) {
            const districtIdStr = typeof user.districtId === 'string' ? user.districtId : user.districtId._id;
            dealerParams.append('districtId', districtIdStr);
        }

        Promise.all([
            fetch(`${API_BASE_URL}/dealers?${dealerParams}`).then(r => r.json()),
            fetch(`${API_BASE_URL}/products`).then(r => r.json()),
        ]).then(([dealersRes, productsRes]) => {
            if (dealersRes.success) setDealers(dealersRes.data || []);
            if (productsRes.success) setProducts(productsRes.data || []);
        }).finally(() => setLoading(false));
    }, [user]);

    const handleSubmit = async () => {
        if (!user) return;
        setSubmitting(true);

        try {
            const response = await fetch(`${API_BASE_URL}/requests`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    dealerId: selectedDealer,
                    productIds: selectedProducts,
                    validityFrom,
                    validityUntil,
                    createdBy: user._id,
                }),
            });

            const data = await response.json();
            if (data.success) {
                addToast('success', 'Request Created', 'Certificate request submitted for approval');
                navigate('/requests');
            } else {
                addToast('error', 'Failed', data.error);
            }
        } catch (error) {
            addToast('error', 'Error', 'An unexpected error occurred');
        } finally {
            setSubmitting(false);
        }
    };

    const toggleProduct = (id: string) => {
        setSelectedProducts(prev =>
            prev.includes(id)
                ? prev.filter(p => p !== id)
                : [...prev, id]
        );
    };

    const canProceed = () => {
        if (step === 1) return !!selectedDealer;
        if (step === 2) return selectedProducts.length > 0;
        if (step === 3) return !!validityFrom && !!validityUntil;
        return false;
    };

    const selectedDealerData = dealers.find(d => d._id === selectedDealer);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
            </div>
        );
    }

    return (
        <div className="p-6 max-w-4xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <button
                    onClick={() => navigate('/requests')}
                    className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back to Requests
                </button>
                <h1 className="text-2xl font-bold text-gray-900">Create Certificate Request</h1>
            </div>

            {/* Step Indicator */}
            <div className="flex items-center justify-center mb-8">
                {[
                    { num: 1, label: 'Select Dealer', icon: Store },
                    { num: 2, label: 'Select Products', icon: Package },
                    { num: 3, label: 'Set Validity', icon: Calendar },
                    { num: 4, label: 'Review', icon: Check },
                ].map((s, i, arr) => (
                    <div key={s.num} className="flex items-center">
                        <div className={`flex items-center gap-2 px-4 py-2 rounded-lg ${step === s.num
                            ? 'bg-emerald-100 text-emerald-700'
                            : step > s.num
                                ? 'bg-emerald-500 text-white'
                                : 'bg-gray-100 text-gray-500'
                            }`}>
                            <s.icon className="w-5 h-5" />
                            <span className="hidden sm:inline font-medium">{s.label}</span>
                        </div>
                        {i < arr.length - 1 && (
                            <div className={`w-8 h-0.5 mx-2 ${step > s.num ? 'bg-emerald-500' : 'bg-gray-200'}`} />
                        )}
                    </div>
                ))}
            </div>

            {/* Step Content */}
            <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
                {step === 1 && (
                    <div>
                        <h2 className="text-lg font-semibold mb-4">Select Dealer</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {dealers.map((dealer) => (
                                <button
                                    key={dealer._id}
                                    onClick={() => setSelectedDealer(dealer._id)}
                                    className={`text-left p-4 border rounded-lg transition-all ${selectedDealer === dealer._id
                                        ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500'
                                        : 'border-gray-200 hover:border-emerald-300'
                                        }`}
                                >
                                    <p className="font-medium text-gray-900">{dealer.firmName}</p>
                                    <p className="text-sm text-gray-500">{dealer.name}</p>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {step === 2 && (
                    <div>
                        <h2 className="text-lg font-semibold mb-4">
                            Select Products ({selectedProducts.length} selected)
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {products.map((product) => (
                                <button
                                    key={product._id}
                                    onClick={() => toggleProduct(product._id)}
                                    className={`text-left p-4 border rounded-lg transition-all ${selectedProducts.includes(product._id)
                                        ? 'border-emerald-500 bg-emerald-50 ring-2 ring-emerald-500'
                                        : 'border-gray-200 hover:border-emerald-300'
                                        }`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex-1">
                                            <p className="font-medium text-gray-900">{product.tradeName}</p>
                                            <p className="text-sm text-gray-500">{product.commonName || product.name}</p>
                                            {product.manufacturerId && (
                                                <p className="text-xs text-blue-600 mt-1">
                                                    <span className="font-medium">Mfg:</span> {product.manufacturerId.name}
                                                </p>
                                            )}
                                            {product.cibRegNo && (
                                                <p className="text-xs text-gray-400">CIB: {product.cibRegNo}</p>
                                            )}
                                        </div>
                                        {selectedProducts.includes(product._id) && (
                                            <Check className="w-5 h-5 text-emerald-600 flex-shrink-0" />
                                        )}
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {step === 3 && (
                    <div>
                        <h2 className="text-lg font-semibold mb-4">Set Validity Period</h2>
                        <div className="grid grid-cols-2 gap-6 max-w-md">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Valid From</label>
                                <input
                                    type="date"
                                    value={validityFrom}
                                    onChange={(e) => setValidityFrom(e.target.value)}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Valid Until</label>
                                <input
                                    type="date"
                                    value={validityUntil}
                                    onChange={(e) => setValidityUntil(e.target.value)}
                                    className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-emerald-500"
                                />
                            </div>
                        </div>
                    </div>
                )}

                {step === 4 && (
                    <div>
                        <h2 className="text-lg font-semibold mb-4">Review Request</h2>
                        <div className="space-y-4">
                            <div className="p-4 bg-gray-50 rounded-lg">
                                <h4 className="text-sm font-medium text-gray-500 mb-1">Dealer</h4>
                                <p className="font-medium">{selectedDealerData?.firmName}</p>
                                <p className="text-sm text-gray-600">{selectedDealerData?.name}</p>
                            </div>
                            <div className="p-4 bg-gray-50 rounded-lg">
                                <h4 className="text-sm font-medium text-gray-500 mb-1">Products ({selectedProducts.length})</h4>
                                <div className="flex flex-wrap gap-2">
                                    {selectedProducts.map(id => {
                                        const p = products.find(pr => pr._id === id);
                                        return (
                                            <span key={id} className="px-2 py-1 bg-emerald-100 text-emerald-700 rounded-full text-sm">
                                                {p?.tradeName}
                                            </span>
                                        );
                                    })}
                                </div>
                            </div>
                            <div className="p-4 bg-gray-50 rounded-lg">
                                <h4 className="text-sm font-medium text-gray-500 mb-1">Validity Period</h4>
                                <p>{new Date(validityFrom).toLocaleDateString()} - {new Date(validityUntil).toLocaleDateString()}</p>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Navigation */}
            <div className="flex justify-between">
                <button
                    onClick={() => step > 1 && setStep(step - 1)}
                    disabled={step === 1}
                    className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    <ArrowLeft className="w-5 h-5" />
                    Previous
                </button>

                {step < 4 ? (
                    <button
                        onClick={() => canProceed() && setStep(step + 1)}
                        disabled={!canProceed()}
                        className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Next
                        <ArrowRight className="w-5 h-5" />
                    </button>
                ) : (
                    <button
                        onClick={handleSubmit}
                        disabled={submitting}
                        className="flex items-center gap-2 px-6 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50"
                    >
                        {submitting ? (
                            <>
                                <Loader2 className="w-5 h-5 animate-spin" />
                                Submitting...
                            </>
                        ) : (
                            <>
                                <Check className="w-5 h-5" />
                                Submit Request
                            </>
                        )}
                    </button>
                )}
            </div>
        </div>
    );
}
