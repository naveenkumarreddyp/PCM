import { Elysia } from 'elysia';
import { Certificate, CertificateRequest, Product, Manufacturer, Dealer } from '../models';
import { successResponse, errorResponse } from '../utils/responseHelper';

export const dashboardRoutes = new Elysia({ prefix: '/dashboard' })
    // Get dashboard stats
    .get('/stats', async ({ query }) => {
        try {
            const filter: any = {};

            // Filter by state for scoped users
            if (query.stateId) {
                filter['territory.stateId'] = query.stateId;
            }
            if (query.districtId) {
                filter['territory.districtId'] = query.districtId;
            }

            // Request counts by status
            const pendingState = await CertificateRequest.countDocuments({
                ...filter,
                status: 'PENDING_STATE'
            });
            const pendingMkt = await CertificateRequest.countDocuments({
                ...filter,
                status: 'PENDING_MKT'
            });
            const approved = await CertificateRequest.countDocuments({
                ...filter,
                status: { $in: ['APPROVED_FINAL', 'CERT_READY', 'DISPATCHED'] }
            });
            const rejected = await CertificateRequest.countDocuments({
                ...filter,
                status: 'REJECTED'
            });

            // Total counts
            const totalDealers = await Dealer.countDocuments();
            const totalProducts = await Product.countDocuments({ isActive: true });
            const totalManufacturers = await Manufacturer.countDocuments();

            return successResponse({
                requests: {
                    pendingState,
                    pendingMkt,
                    approved,
                    rejected,
                    total: pendingState + pendingMkt + approved + rejected
                },
                entities: {
                    dealers: totalDealers,
                    products: totalProducts,
                    manufacturers: totalManufacturers
                }
            });
        } catch (error) {
            return errorResponse('Failed to fetch dashboard stats');
        }
    })

    // Get expiry dashboard (PRD Section 13)
    .get('/expiry', async ({ query }) => {
        try {
            const now = new Date();
            const days7 = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
            const days30 = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
            const days60 = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);
            const days90 = new Date(now.getTime() + 90 * 24 * 60 * 60 * 1000);

            // Dealer licenses expiring
            const dealerExpiry = {
                critical: await Dealer.find({
                    licenseValidUntil: { $gte: now, $lte: days7 },
                    isActive: true
                }).select('name firmName licenseNo licenseValidUntil'),
                warning: await Dealer.find({
                    licenseValidUntil: { $gt: days7, $lte: days30 },
                    isActive: true
                }).select('name firmName licenseNo licenseValidUntil'),
                info: await Dealer.find({
                    licenseValidUntil: { $gt: days30, $lte: days60 },
                    isActive: true
                }).select('name firmName licenseNo licenseValidUntil'),
                notice: await Dealer.find({
                    licenseValidUntil: { $gt: days60, $lte: days90 },
                    isActive: true
                }).select('name firmName licenseNo licenseValidUntil')
            };

            // Product CIB registrations expiring
            const productExpiry = {
                critical: await Product.find({
                    cibValidUntil: { $gte: now, $lte: days7 },
                    isActive: true
                }).select('name tradeName cibRegNo cibValidUntil'),
                warning: await Product.find({
                    cibValidUntil: { $gt: days7, $lte: days30 },
                    isActive: true
                }).select('name tradeName cibRegNo cibValidUntil'),
                info: await Product.find({
                    cibValidUntil: { $gt: days30, $lte: days60 },
                    isActive: true
                }).select('name tradeName cibRegNo cibValidUntil'),
                notice: await Product.find({
                    cibValidUntil: { $gt: days60, $lte: days90 },
                    isActive: true
                }).select('name tradeName cibRegNo cibValidUntil')
            };

            // Manufacturing licence expiry (from premises)
            const manufacturers = await Manufacturer.find();
            const mfgExpiry = {
                critical: [] as any[],
                warning: [] as any[],
                info: [] as any[],
                notice: [] as any[]
            };

            for (const mfg of manufacturers) {
                for (const premise of mfg.premises || []) {
                    const validUntil = premise.licenseValidUntil;
                    if (!validUntil) continue;

                    const item = {
                        manufacturerName: mfg.name,
                        premiseName: premise.locationName,
                        licenseNo: premise.licenseNo,
                        licenseValidUntil: validUntil
                    };

                    if (validUntil >= now && validUntil <= days7) {
                        mfgExpiry.critical.push(item);
                    } else if (validUntil > days7 && validUntil <= days30) {
                        mfgExpiry.warning.push(item);
                    } else if (validUntil > days30 && validUntil <= days60) {
                        mfgExpiry.info.push(item);
                    } else if (validUntil > days60 && validUntil <= days90) {
                        mfgExpiry.notice.push(item);
                    }
                }
            }

            return successResponse({
                dealers: dealerExpiry,
                products: productExpiry,
                manufacturers: mfgExpiry,
                summary: {
                    dealers: {
                        critical: dealerExpiry.critical.length,
                        warning: dealerExpiry.warning.length,
                        info: dealerExpiry.info.length,
                        notice: dealerExpiry.notice.length
                    },
                    products: {
                        critical: productExpiry.critical.length,
                        warning: productExpiry.warning.length,
                        info: productExpiry.info.length,
                        notice: productExpiry.notice.length
                    },
                    manufacturers: {
                        critical: mfgExpiry.critical.length,
                        warning: mfgExpiry.warning.length,
                        info: mfgExpiry.info.length,
                        notice: mfgExpiry.notice.length
                    }
                }
            });
        } catch (error) {
            return errorResponse('Failed to fetch expiry data');
        }
    })

    // Get recent activity
    .get('/activity', async ({ query }) => {
        try {
            const limit = query.limit ? parseInt(query.limit as string) : 10;

            const recentRequests = await CertificateRequest.find()
                .sort({ updatedAt: -1 })
                .limit(limit)
                .select('requestNo dealer.firmName status updatedAt territory.stateName');

            return successResponse(recentRequests);
        } catch (error) {
            return errorResponse('Failed to fetch activity');
        }
    });
