import { Elysia, t } from 'elysia';
import mongoose from 'mongoose';
import { CertificateRequest, Dealer, Product, State, District, User, Manufacturer } from '../models';
import { successResponse, listResponse, errorResponse } from '../utils/responseHelper';
import { generateCertificatePDF, buildCertificateData } from '../services/certificateService';

// Generate unique request number
function generateRequestNo(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `REQ-${year}${month}-${random}`;
}

export const requestsRoutes = new Elysia({ prefix: '/requests' })
    // Get all requests (filtered by user role/scope)
    .get('/', async ({ query }) => {
        try {
            const filter: any = {};

            // Filter by status
            if (query.status) {
                filter.status = query.status;
            }

            // Filter by state (for State Managers)
            if (query.stateId) {
                filter['territory.stateId'] = query.stateId;
            }

            // Filter by district (for District Managers)
            if (query.districtId) {
                filter['territory.districtId'] = query.districtId;
            }

            // Filter by creator
            if (query.createdBy) {
                filter['createdBy.userId'] = query.createdBy;
            }

            const requests = await CertificateRequest.find(filter)
                .sort({ createdAt: -1 })
                .limit(query.limit ? parseInt(query.limit as string) : 100);

            return listResponse(requests);
        } catch (error) {
            return errorResponse('Failed to fetch requests');
        }
    })

    // Get single request
    .get('/:id', async ({ params }) => {
        try {
            const request = await CertificateRequest.findById(params.id);
            if (!request) {
                return errorResponse('Request not found');
            }
            return successResponse(request);
        } catch (error) {
            return errorResponse('Failed to fetch request');
        }
    })

    // Create certificate request (District Manager)
    .post('/', async ({ body }) => {
        try {
            // Fetch dealer with district and state info
            const dealer = await Dealer.findById(body.dealerId)
                .populate({
                    path: 'districtId',
                    populate: { path: 'stateId' }
                });

            if (!dealer) {
                return errorResponse('Dealer not found');
            }

            const district = dealer.districtId as any;
            const state = district.stateId as any;

            // Fetch products with manufacturer info
            const products = await Product.find({ _id: { $in: body.productIds } })
                .populate('manufacturerId');

            if (products.length !== body.productIds.length) {
                return errorResponse('One or more products not found');
            }

            // Fetch creator info
            const creator = await User.findById(body.createdBy);
            if (!creator) {
                return errorResponse('Creator user not found');
            }

            // Create product snapshots with full manufacturer details for certificate
            const productSnapshots = products.map((p, idx) => {
                const mfg = p.manufacturerId as any;
                return {
                    productId: p._id,
                    name: p.name,
                    tradeName: p.tradeName,
                    commonName: (p as any).commonName || p.name,
                    cibRegNo: p.cibRegNo || p.registrationNo,
                    cibDateOfIssue: (p as any).cibDateOfIssue,
                    mfgLicenseNo: (p as any).mfgLicenseNo || mfg?.premises?.[0]?.licenseNo,
                    mfgLicenseDateOfIssue: (p as any).mfgLicenseDateOfIssue,
                    manufacturerName: mfg?.name || 'Unknown',
                    marketedBySection: (p as any).marketedBySection,
                    isOwnManufacture: (p as any).isOwnManufacture,
                    mfgUnit: {
                        name: mfg?.name || 'Unknown',
                        licenceNo: mfg?.premises?.[0]?.licenseNo || 'N/A',
                        address: mfg?.address || '',
                        dateOfIssue: mfg?.dateOfIssue ? new Date(mfg.dateOfIssue).toLocaleDateString('en-IN') : '',
                        validUpto: mfg?.validUpto || '',
                        licensingAuthority: mfg?.premises?.[0]?.licensingAuthority || ''
                    }
                };
            });

            const request = new CertificateRequest({
                requestNo: generateRequestNo(),
                dealer: {
                    _id: dealer._id,
                    name: dealer.name,
                    firmName: dealer.firmName,
                    address: dealer.address,
                    email: dealer.email,
                    districtName: district.name,
                    licenseNo: dealer.licenseNo
                },
                products: productSnapshots,
                territory: {
                    stateId: state._id,
                    stateName: state.name,
                    districtId: district._id,
                    districtName: district.name
                },
                validity: {
                    from: new Date(body.validityFrom),
                    until: new Date(body.validityUntil)
                },
                status: 'PENDING_STATE',
                approvals: [],
                createdBy: {
                    userId: creator._id,
                    name: creator.name,
                    role: creator.role
                }
            });

            await request.save();
            return successResponse(request, 'Certificate request created successfully');
        } catch (error: any) {
            return errorResponse('Failed to create request: ' + error.message);
        }
    }, {
        body: t.Object({
            dealerId: t.String(),
            productIds: t.Array(t.String()),
            validityFrom: t.String(),
            validityUntil: t.String(),
            createdBy: t.String(),
        })
    })

    // Approve request (State Manager or Marketing Manager)
    .post('/:id/approve', async ({ params, body }) => {
        try {
            const request = await CertificateRequest.findById(params.id);
            if (!request) {
                return errorResponse('Request not found');
            }

            const approver = await User.findById(body.approverId);
            if (!approver) {
                return errorResponse('Approver not found');
            }

            // Determine stage and validate
            let stage: 'STATE' | 'MARKETING';
            let newStatus: string;

            if (request.status === 'PENDING_STATE') {
                if (approver.role !== 'STATE_MANAGER') {
                    return errorResponse('Only State Managers can approve at this stage');
                }
                stage = 'STATE';
                newStatus = 'PENDING_MKT';
            } else if (request.status === 'PENDING_MKT') {
                if (approver.role !== 'MARKETING_MANAGER') {
                    return errorResponse('Only Marketing Managers can approve at this stage');
                }
                stage = 'MARKETING';
                newStatus = 'APPROVED_FINAL';
            } else {
                return errorResponse(`Cannot approve request in ${request.status} status`);
            }

            // Add approval
            request.approvals.push({
                stage,
                approver: {
                    userId: approver._id,
                    name: approver.name,
                    role: approver.role
                },
                decision: 'APPROVED',
                comments: body.comments,
                timestamp: new Date()
            });

            request.status = newStatus as any;
            await request.save();

            // If final approval, mark as CERT_READY (simulating PDF generation)
            if (newStatus === 'APPROVED_FINAL') {
                request.status = 'CERT_READY';
                await request.save();
            }

            return successResponse(request, `Request approved at ${stage} stage`);
        } catch (error: any) {
            return errorResponse('Failed to approve request: ' + error.message);
        }
    }, {
        body: t.Object({
            approverId: t.String(),
            comments: t.Optional(t.String()),
        })
    })

    // Reject request (State Manager or Marketing Manager)
    .post('/:id/reject', async ({ params, body }) => {
        try {
            const request = await CertificateRequest.findById(params.id);
            if (!request) {
                return errorResponse('Request not found');
            }

            const approver = await User.findById(body.approverId);
            if (!approver) {
                return errorResponse('Approver not found');
            }

            if (!body.reason) {
                return errorResponse('Rejection reason is required');
            }

            // Determine stage
            let stage: 'STATE' | 'MARKETING';
            if (request.status === 'PENDING_STATE') {
                stage = 'STATE';
            } else if (request.status === 'PENDING_MKT') {
                stage = 'MARKETING';
            } else {
                return errorResponse(`Cannot reject request in ${request.status} status`);
            }

            // Add rejection
            request.approvals.push({
                stage,
                approver: {
                    userId: approver._id,
                    name: approver.name,
                    role: approver.role
                },
                decision: 'REJECTED',
                comments: body.reason,
                timestamp: new Date()
            });

            request.status = 'REJECTED';
            request.rejectionReason = body.reason;
            await request.save();

            return successResponse(request, 'Request rejected');
        } catch (error: any) {
            return errorResponse('Failed to reject request: ' + error.message);
        }
    }, {
        body: t.Object({
            approverId: t.String(),
            reason: t.String(),
        })
    })

    // Mark as dispatched (District Manager)
    .post('/:id/dispatch', async ({ params, body }) => {
        try {
            const request = await CertificateRequest.findById(params.id);
            if (!request) {
                return errorResponse('Request not found');
            }

            if (request.status !== 'CERT_READY') {
                return errorResponse('Can only dispatch when certificate is ready');
            }

            request.status = 'DISPATCHED';
            await request.save();

            return successResponse(request, 'Certificate dispatched to dealer');
        } catch (error: any) {
            return errorResponse('Failed to dispatch: ' + error.message);
        }
    })

    // Edit request - modify products (District Manager only)
    // Resets approval flow for already approved/ready requests
    .put('/:id/edit', async ({ params, body }) => {
        try {
            const request = await CertificateRequest.findById(params.id);
            if (!request) {
                return errorResponse('Request not found');
            }

            // Verify editor is authorized (must be District Manager)
            const editor = await User.findById(body.editorId);
            if (!editor) {
                return errorResponse('Editor user not found');
            }
            if (editor.role !== 'DISTRICT_MANAGER') {
                return errorResponse('Only District Managers can edit requests');
            }

            // Only allow editing of approved/ready requests
            const editableStatuses = ['CERT_READY', 'DISPATCHED', 'APPROVED_FINAL'];
            if (!editableStatuses.includes(request.status)) {
                return errorResponse(`Cannot edit request in ${request.status} status. Only approved/ready requests can be edited.`);
            }

            // Fetch new products with manufacturer info
            const products = await Product.find({ _id: { $in: body.productIds } })
                .populate('manufacturerId');

            if (products.length !== body.productIds.length) {
                return errorResponse('One or more products not found');
            }

            // Create updated product snapshots with full manufacturer details
            const productSnapshots = products.map((p, idx) => {
                const mfg = p.manufacturerId as any;
                return {
                    productId: p._id,
                    name: p.name,
                    tradeName: p.tradeName,
                    commonName: (p as any).commonName || p.name,
                    cibRegNo: p.cibRegNo || p.registrationNo,
                    cibDateOfIssue: (p as any).cibDateOfIssue,
                    mfgLicenseNo: (p as any).mfgLicenseNo || mfg?.premises?.[0]?.licenseNo,
                    mfgLicenseDateOfIssue: (p as any).mfgLicenseDateOfIssue,
                    manufacturerName: mfg?.name || 'Unknown',
                    marketedBySection: (p as any).marketedBySection,
                    isOwnManufacture: (p as any).isOwnManufacture,
                    mfgUnit: {
                        name: mfg?.name || 'Unknown',
                        licenceNo: mfg?.premises?.[0]?.licenseNo || 'N/A',
                        address: mfg?.address || '',
                        dateOfIssue: mfg?.dateOfIssue ? new Date(mfg.dateOfIssue).toLocaleDateString('en-IN') : '',
                        validUpto: mfg?.validUpto || '',
                        licensingAuthority: mfg?.premises?.[0]?.licensingAuthority || ''
                    }
                };
            });

            // Store edit history
            const editHistory = request.get('editHistory') || [];
            editHistory.push({
                editedAt: new Date(),
                editedBy: {
                    userId: editor._id,
                    name: editor.name,
                    role: editor.role
                },
                previousProducts: request.products,
                previousStatus: request.status,
                reason: body.reason || 'Product modification'
            });

            // Update request with new products and reset approval flow
            request.products = productSnapshots;
            request.status = 'PENDING_STATE'; // Reset to pending state approval
            request.approvals = []; // Clear previous approvals
            request.set('editHistory', editHistory);
            request.set('lastEditedAt', new Date());

            // Update validity if provided
            if (body.validityFrom) {
                request.validity.from = new Date(body.validityFrom);
            }
            if (body.validityUntil) {
                request.validity.until = new Date(body.validityUntil);
            }

            await request.save();
            return successResponse(request, 'Request updated successfully. Approval flow has been reset.');
        } catch (error: any) {
            return errorResponse('Failed to edit request: ' + error.message);
        }
    }, {
        body: t.Object({
            editorId: t.String(),
            productIds: t.Array(t.String()),
            reason: t.Optional(t.String()),
            validityFrom: t.Optional(t.String()),
            validityUntil: t.Optional(t.String()),
        })
    })

    // Generate certificate PDF using Typst
    .get('/:id/certificate', async ({ params, set }) => {
        try {
            const request = await CertificateRequest.findById(params.id)
                .populate({
                    path: 'dealer',
                    select: 'firmName name address phone email licenseNo licenseIssueDate licenseValidUntil premisesAddress'
                })
                .populate('territory.stateId', 'name')
                .populate('territory.districtId', 'name');

            if (!request) {
                set.status = 404;
                return errorResponse('Request not found');
            }

            // Only allow certificate generation for ready/dispatched requests
            if (!['CERT_READY', 'DISPATCHED'].includes(request.status)) {
                set.status = 400;
                return errorResponse('Certificate can only be generated for approved requests');
            }

            // Build certificate data from request
            const certData = buildCertificateData(request.toObject());

            // Generate PDF using Typst
            const pdfBuffer = await generateCertificatePDF(certData);

            // Return as proper Response with correct headers
            return new Response(pdfBuffer, {
                headers: {
                    'Content-Type': 'application/pdf',
                    'Content-Disposition': `attachment; filename="Certificate_${request.requestNo}.pdf"`,
                    'Content-Length': String(pdfBuffer.length)
                }
            });
        } catch (error: any) {
            console.error('Certificate generation error:', error);
            set.status = 500;
            return errorResponse('Failed to generate certificate: ' + error.message);
        }
    }, {
        params: t.Object({ id: t.String() })
    });
