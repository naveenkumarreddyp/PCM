import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, FileText, CheckCircle, Clock, XCircle, Eye, Loader2, Send, Filter, Download, Printer, Edit2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { CertificatePreview } from '../components/CertificatePreview';
import { API_BASE_URL } from '../lib/config';

type RequestStatus = 'DRAFT' | 'PENDING_STATE' | 'APPROVED_STATE' | 'PENDING_MKT' | 'APPROVED_FINAL' | 'CERT_READY' | 'DISPATCHED' | 'REJECTED';

interface CertificateRequest {
    _id: string;
    requestNo: string;
    dealer: {
        firmName: string;
        name: string;
        districtName: string;
    };
    territory: {
        stateName: string;
        districtName: string;
    };
    products: Array<{ tradeName: string }>;
    validity: {
        from: string;
        until: string;
    };
    status: RequestStatus;
    approvals: Array<{
        stage: string;
        approver: { name: string };
        decision: string;
        timestamp: string;
    }>;
    createdBy: {
        name: string;
        role: string;
    };
    createdAt: string;
}

const statusConfig: Record<RequestStatus, { label: string; color: string; icon: React.ComponentType<any> }> = {
    DRAFT: { label: 'Draft', color: 'bg-gray-100 text-gray-700', icon: FileText },
    PENDING_STATE: { label: 'Pending State Approval', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
    APPROVED_STATE: { label: 'State Approved', color: 'bg-blue-100 text-blue-700', icon: CheckCircle },
    PENDING_MKT: { label: 'Pending Marketing Approval', color: 'bg-orange-100 text-orange-700', icon: Clock },
    APPROVED_FINAL: { label: 'Final Approved', color: 'bg-emerald-100 text-emerald-700', icon: CheckCircle },
    CERT_READY: { label: 'Certificate Ready', color: 'bg-green-100 text-green-700', icon: CheckCircle },
    DISPATCHED: { label: 'Dispatched', color: 'bg-purple-100 text-purple-700', icon: Send },
    REJECTED: { label: 'Rejected', color: 'bg-red-100 text-red-700', icon: XCircle },
};

export function Requests() {
    const { user, hasRole } = useAuth();
    const { addToast } = useToast();
    const [requests, setRequests] = useState<CertificateRequest[]>([]);
    const [loading, setLoading] = useState(true);
    const [statusFilter, setStatusFilter] = useState('');
    const [selectedRequest, setSelectedRequest] = useState<CertificateRequest | null>(null);
    const [previewRequest, setPreviewRequest] = useState<CertificateRequest | null>(null);
    const [approving, setApproving] = useState(false);
    const [comments, setComments] = useState('');

    // Edit request state
    const [editRequest, setEditRequest] = useState<CertificateRequest | null>(null);
    const [editSelectedProducts, setEditSelectedProducts] = useState<string[]>([]);
    const [allProducts, setAllProducts] = useState<Array<{ _id: string; tradeName: string; name: string; commonName?: string; cibRegNo?: string; manufacturerId?: { _id: string; name: string; } }>>([]);
    const [editReason, setEditReason] = useState('');
    const [isEditing, setIsEditing] = useState(false);

    const fetchRequests = async () => {
        try {
            const params = new URLSearchParams();
            if (statusFilter) params.append('status', statusFilter);

            // Scope by user's territory
            if (user?.role === 'STATE_MANAGER' && user.stateId) {
                params.append('stateId', user.stateId._id);
            }
            if (user?.role === 'DISTRICT_MANAGER' && user.districtId) {
                params.append('districtId', user.districtId._id);
            }

            const response = await fetch(`${API_BASE_URL}/requests?${params}`);
            const data = await response.json();
            if (data.success) {
                setRequests(data.data || []);
            }
        } catch (error) {
            console.error('Failed to fetch requests:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, [statusFilter, user]);

    const handleApprove = async (requestId: string) => {
        if (!user) return;
        setApproving(true);

        try {
            const response = await fetch(`${API_BASE_URL}/requests/${requestId}/approve`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ approverId: user._id, comments }),
            });

            const data = await response.json();
            if (data.success) {
                addToast('success', 'Request Approved', data.message);
                setSelectedRequest(null);
                setComments('');
                fetchRequests();
            } else {
                addToast('error', 'Approval Failed', data.error);
            }
        } catch (error) {
            addToast('error', 'Error', 'Failed to approve request');
        } finally {
            setApproving(false);
        }
    };

    const handleReject = async (requestId: string) => {
        if (!user || !comments.trim()) {
            addToast('warning', 'Reason Required', 'Please provide a rejection reason');
            return;
        }
        setApproving(true);

        try {
            const response = await fetch(`${API_BASE_URL}/requests/${requestId}/reject`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ approverId: user._id, reason: comments }),
            });

            const data = await response.json();
            if (data.success) {
                addToast('success', 'Request Rejected', data.message);
                setSelectedRequest(null);
                setComments('');
                fetchRequests();
            } else {
                addToast('error', 'Rejection Failed', data.error);
            }
        } catch (error) {
            addToast('error', 'Error', 'Failed to reject request');
        } finally {
            setApproving(false);
        }
    };

    const handleDispatch = async (requestId: string) => {
        try {
            const response = await fetch(`${API_BASE_URL}/requests/${requestId}/dispatch`, {
                method: 'POST',
            });

            const data = await response.json();
            if (data.success) {
                addToast('success', 'Certificate Dispatched', 'Certificate has been sent to the dealer');
                fetchRequests();
            } else {
                addToast('error', 'Dispatch Failed', data.error);
            }
        } catch (error) {
            addToast('error', 'Error', 'Failed to dispatch certificate');
        }
    };

    const canApprove = (request: CertificateRequest): boolean => {
        if (request.status === 'PENDING_STATE' && user?.role === 'STATE_MANAGER') return true;
        if (request.status === 'PENDING_MKT' && user?.role === 'MARKETING_MANAGER') return true;
        return false;
    };

    const canDispatch = (request: CertificateRequest): boolean => {
        return request.status === 'CERT_READY' && user?.role === 'DISTRICT_MANAGER';
    };

    const canPreviewDownload = (request: CertificateRequest): boolean => {
        // All users can preview certificates that are ready or dispatched
        return request.status === 'CERT_READY' || request.status === 'DISPATCHED';
    };

    // Only District Manager can download/print
    const canDownload = (request: CertificateRequest): boolean => {
        return (request.status === 'CERT_READY' || request.status === 'DISPATCHED') && user?.role === 'DISTRICT_MANAGER';
    };

    // District Managers can edit approved/ready requests to modify products
    const canEdit = (request: CertificateRequest): boolean => {
        const editableStatuses = ['CERT_READY', 'DISPATCHED', 'APPROVED_FINAL'];
        return editableStatuses.includes(request.status) && user?.role === 'DISTRICT_MANAGER';
    };

    const openEditModal = async (request: CertificateRequest) => {
        setEditRequest(request);
        setEditSelectedProducts(request.products.map(p => (p as any).productId || '').filter(Boolean));
        setEditReason('');

        // Fetch all products for selection
        try {
            const response = await fetch(`${API_BASE_URL}/products`);
            const data = await response.json();
            if (data.success) {
                setAllProducts(data.data || []);
            }
        } catch (error) {
            console.error('Failed to fetch products:', error);
        }
    };

    const handleEditSubmit = async () => {
        if (!editRequest || !user || editSelectedProducts.length === 0) {
            addToast('error', 'Error', 'Please select at least one product');
            return;
        }

        setIsEditing(true);
        try {
            const response = await fetch(`${API_BASE_URL}/requests/${editRequest._id}/edit`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    editorId: user._id,
                    productIds: editSelectedProducts,
                    reason: editReason || 'Product modification'
                }),
            });

            const data = await response.json();
            if (data.success) {
                addToast('success', 'Request Updated', 'Products modified. Request sent for re-approval.');
                setEditRequest(null);
                fetchRequests();
            } else {
                addToast('error', 'Edit Failed', data.error);
            }
        } catch (error) {
            addToast('error', 'Error', 'Failed to update request');
        } finally {
            setIsEditing(false);
        }
    };

    const toggleProductSelection = (productId: string) => {
        setEditSelectedProducts(prev =>
            prev.includes(productId)
                ? prev.filter(id => id !== productId)
                : [...prev, productId]
        );
    };

    const handleDownload = async (request: CertificateRequest) => {
        try {
            addToast('info', 'Generating', 'Preparing certificate PDF...');

            const response = await fetch(`${API_BASE_URL}/requests/${request._id}/certificate`);

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to generate certificate');
            }

            // Get the PDF blob
            const blob = await response.blob();
            const url = URL.createObjectURL(blob);

            // Trigger download
            const a = document.createElement('a');
            a.href = url;
            a.download = `Certificate_${request.requestNo}.pdf`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);

            addToast('success', 'Downloaded', 'Certificate PDF downloaded successfully');
        } catch (error: any) {
            addToast('error', 'Download Failed', error.message || 'Failed to download certificate');
        }
    };

    const canCreate = hasRole(['DISTRICT_MANAGER']);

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
                    <h1 className="text-2xl font-bold text-gray-900">Certificate Requests</h1>
                    <p className="text-gray-600">Manage dealer certificate requests and approvals</p>
                </div>
                {canCreate && (
                    <Link
                        to="/requests/new"
                        className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors"
                    >
                        <Plus className="w-5 h-5" />
                        New Request
                    </Link>
                )}
            </div>

            {/* Filters */}
            <div className="mb-6 flex items-center gap-4">
                <div className="flex items-center gap-2">
                    <Filter className="w-5 h-5 text-gray-400" />
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                    >
                        <option value="">All Status</option>
                        {Object.entries(statusConfig).map(([key, { label }]) => (
                            <option key={key} value={key}>{label}</option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Requests Table */}
            <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
                <table className="w-full">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Request No</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Dealer</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Territory</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Products</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Status</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Created</th>
                            <th className="px-4 py-3 text-left text-sm font-medium text-gray-600">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                        {requests.map((request) => {
                            const status = statusConfig[request.status];
                            const StatusIcon = status.icon;

                            return (
                                <tr key={request._id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3">
                                        <span className="font-mono text-sm font-medium text-gray-900">
                                            {request.requestNo}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div>
                                            <p className="font-medium text-gray-900">{request.dealer.firmName}</p>
                                            <p className="text-sm text-gray-500">{request.dealer.name}</p>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <p className="text-sm text-gray-900">{request.territory.districtName}</p>
                                        <p className="text-xs text-gray-500">{request.territory.stateName}</p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className="text-sm text-gray-600">
                                            {request.products.length} product{request.products.length !== 1 ? 's' : ''}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${status.color}`}>
                                            <StatusIcon className="w-3.5 h-3.5" />
                                            {status.label}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <p className="text-sm text-gray-600">
                                            {new Date(request.createdAt).toLocaleDateString()}
                                        </p>
                                        <p className="text-xs text-gray-500">by {request.createdBy.name}</p>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => setSelectedRequest(request)}
                                                className="p-1.5 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                                title="View Details"
                                            >
                                                <Eye className="w-4 h-4" />
                                            </button>
                                            {canApprove(request) && (
                                                <button
                                                    onClick={() => setSelectedRequest(request)}
                                                    className="px-2 py-1 text-xs bg-emerald-100 text-emerald-700 rounded-lg hover:bg-emerald-200 transition-colors"
                                                >
                                                    Review
                                                </button>
                                            )}
                                            {canPreviewDownload(request) && (
                                                <button
                                                    onClick={() => setPreviewRequest(request)}
                                                    className="px-2 py-1 text-xs bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition-colors flex items-center gap-1"
                                                    title="Preview Certificate"
                                                >
                                                    <Printer className="w-3 h-3" />
                                                    Preview
                                                </button>
                                            )}
                                            {canDownload(request) && (
                                                <button
                                                    onClick={() => handleDownload(request)}
                                                    className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors flex items-center gap-1"
                                                    title="Download Certificate"
                                                >
                                                    <Download className="w-3 h-3" />
                                                    Download
                                                </button>
                                            )}
                                            {canDispatch(request) && (
                                                <button
                                                    onClick={() => handleDispatch(request._id)}
                                                    className="px-2 py-1 text-xs bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors flex items-center gap-1"
                                                >
                                                    <Send className="w-3 h-3" />
                                                    Dispatch
                                                </button>
                                            )}
                                            {canEdit(request) && (
                                                <button
                                                    onClick={() => openEditModal(request)}
                                                    className="px-2 py-1 text-xs bg-amber-100 text-amber-700 rounded-lg hover:bg-amber-200 transition-colors flex items-center gap-1"
                                                    title="Edit Products"
                                                >
                                                    <Edit2 className="w-3 h-3" />
                                                    Edit
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>

                {requests.length === 0 && (
                    <div className="text-center py-12 text-gray-500">
                        No requests found.
                    </div>
                )}
            </div>

            {/* Request Detail Modal */}
            {selectedRequest && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
                        <div className="flex justify-between items-start mb-6">
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">{selectedRequest.requestNo}</h2>
                                <p className="text-gray-500">Certificate Request Details</p>
                            </div>
                            <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${statusConfig[selectedRequest.status].color}`}>
                                {statusConfig[selectedRequest.status].label}
                            </span>
                        </div>

                        <div className="grid grid-cols-2 gap-6 mb-6">
                            <div>
                                <h4 className="text-sm font-medium text-gray-500 mb-2">Dealer</h4>
                                <p className="font-medium">{selectedRequest.dealer.firmName}</p>
                                <p className="text-sm text-gray-600">{selectedRequest.dealer.name}</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-gray-500 mb-2">Territory</h4>
                                <p className="font-medium">{selectedRequest.territory.districtName}</p>
                                <p className="text-sm text-gray-600">{selectedRequest.territory.stateName}</p>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-gray-500 mb-2">Validity Period</h4>
                                <p className="text-sm">
                                    {new Date(selectedRequest.validity.from).toLocaleDateString()} - {new Date(selectedRequest.validity.until).toLocaleDateString()}
                                </p>
                            </div>
                            <div>
                                <h4 className="text-sm font-medium text-gray-500 mb-2">Products ({selectedRequest.products.length})</h4>
                                <ul className="text-sm text-gray-600">
                                    {selectedRequest.products.map((p, i) => (
                                        <li key={i}>{p.tradeName}</li>
                                    ))}
                                </ul>
                            </div>
                        </div>

                        {/* Approval History */}
                        {selectedRequest.approvals.length > 0 && (
                            <div className="mb-6">
                                <h4 className="text-sm font-medium text-gray-500 mb-2">Approval History</h4>
                                <div className="space-y-2">
                                    {selectedRequest.approvals.map((approval, i) => (
                                        <div key={i} className="flex items-center gap-3 text-sm">
                                            <span className={approval.decision === 'APPROVED' ? 'text-green-600' : 'text-red-600'}>
                                                {approval.decision === 'APPROVED' ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                                            </span>
                                            <span>{approval.stage} - {approval.approver.name}</span>
                                            <span className="text-gray-400">{new Date(approval.timestamp).toLocaleString()}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Approval Actions */}
                        {canApprove(selectedRequest) && (
                            <div className="border-t pt-4">
                                <h4 className="text-sm font-medium text-gray-700 mb-2">Review Decision</h4>
                                <textarea
                                    value={comments}
                                    onChange={(e) => setComments(e.target.value)}
                                    placeholder="Add comments (required for rejection)..."
                                    className="w-full px-3 py-2 border rounded-lg mb-3 focus:ring-2 focus:ring-emerald-500"
                                    rows={2}
                                />
                                <div className="flex gap-3">
                                    <button
                                        onClick={() => handleReject(selectedRequest._id)}
                                        disabled={approving}
                                        className="flex-1 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 disabled:opacity-50"
                                    >
                                        Reject
                                    </button>
                                    <button
                                        onClick={() => handleApprove(selectedRequest._id)}
                                        disabled={approving}
                                        className="flex-1 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50"
                                    >
                                        {approving ? 'Processing...' : 'Approve'}
                                    </button>
                                </div>
                            </div>
                        )}

                        <div className="flex justify-end mt-4 pt-4 border-t">
                            <button
                                onClick={() => { setSelectedRequest(null); setComments(''); }}
                                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Certificate Preview Modal */}
            {previewRequest && (
                <CertificatePreview
                    request={previewRequest}
                    onClose={() => setPreviewRequest(null)}
                />
            )}

            {/* Edit Request Modal */}
            {editRequest && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center p-6 border-b bg-amber-50">
                            <div>
                                <h2 className="text-xl font-semibold text-gray-900">Edit Request</h2>
                                <p className="text-sm text-amber-700">{editRequest.requestNo} - Modifying products will reset approval flow</p>
                            </div>
                            <button onClick={() => setEditRequest(null)} className="p-2 text-gray-400 hover:text-gray-600 rounded-lg">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="p-6">
                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Select Products ({editSelectedProducts.length} selected)
                                </label>
                                <div className="border rounded-lg max-h-64 overflow-y-auto">
                                    {allProducts.length === 0 ? (
                                        <div className="p-4 text-center text-gray-500">Loading products...</div>
                                    ) : (
                                        allProducts.map(product => (
                                            <label
                                                key={product._id}
                                                className={`flex items-center gap-3 px-4 py-3 border-b last:border-0 cursor-pointer hover:bg-gray-50 ${editSelectedProducts.includes(product._id) ? 'bg-emerald-50' : ''
                                                    }`}
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={editSelectedProducts.includes(product._id)}
                                                    onChange={() => toggleProductSelection(product._id)}
                                                    className="w-4 h-4 text-emerald-600 border-gray-300 rounded focus:ring-emerald-500"
                                                />
                                                <div className="flex-1">
                                                    <p className="font-medium text-gray-900">{product.tradeName}</p>
                                                    <p className="text-sm text-gray-500">{product.commonName || product.name}</p>
                                                    {product.manufacturerId && (
                                                        <p className="text-xs text-blue-600 mt-0.5">
                                                            <span className="font-medium">Mfg:</span> {product.manufacturerId.name}
                                                        </p>
                                                    )}
                                                    {product.cibRegNo && (
                                                        <p className="text-xs text-gray-400">CIB: {product.cibRegNo}</p>
                                                    )}
                                                </div>
                                            </label>
                                        ))
                                    )}
                                </div>
                            </div>

                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                    Reason for Edit (Optional)
                                </label>
                                <textarea
                                    value={editReason}
                                    onChange={(e) => setEditReason(e.target.value)}
                                    className="w-full border rounded-lg px-4 py-2 focus:ring-2 focus:ring-amber-500 focus:border-amber-500"
                                    rows={2}
                                    placeholder="Briefly explain the reason for modification..."
                                />
                            </div>

                            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
                                <p className="text-sm text-amber-800">
                                    <strong>Note:</strong> Modifying products will reset the approval flow. The request will need to go through State Manager and Marketing Manager approvals again.
                                </p>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={() => setEditRequest(null)}
                                    className="flex-1 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleEditSubmit}
                                    disabled={isEditing || editSelectedProducts.length === 0}
                                    className="flex-1 py-2.5 bg-amber-600 text-white rounded-lg hover:bg-amber-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    {isEditing ? 'Updating...' : 'Update & Submit for Approval'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
