import { Elysia, t } from 'elysia';
import { Dealer, District } from '../models';
import { successResponse, listResponse, errorResponse } from '../utils/responseHelper';

export const dealersRoutes = new Elysia({ prefix: '/dealers' })
    // Get all dealers (with optional filters)
    .get('/', async ({ query }) => {
        try {
            const filter: any = {};

            if (query.districtId) {
                filter.districtId = query.districtId;
            }
            if (query.search) {
                filter.$or = [
                    { name: { $regex: query.search, $options: 'i' } },
                    { firmName: { $regex: query.search, $options: 'i' } },
                    { licenseNo: { $regex: query.search, $options: 'i' } }
                ];
            }
            if (query.active !== undefined) {
                filter.isActive = query.active === 'true';
            }

            const dealers = await Dealer.find(filter)
                .populate({
                    path: 'districtId',
                    populate: { path: 'stateId', select: 'name code' }
                })
                .sort({ firmName: 1 });

            return listResponse(dealers, dealers.length);
        } catch (error) {
            return errorResponse('Failed to fetch dealers');
        }
    })

    // Get single dealer
    .get('/:id', async ({ params }) => {
        try {
            const dealer = await Dealer.findById(params.id)
                .populate({
                    path: 'districtId',
                    populate: { path: 'stateId', select: 'name code' }
                });
            if (!dealer) {
                return errorResponse('Dealer not found');
            }
            return successResponse(dealer);
        } catch (error) {
            return errorResponse('Failed to fetch dealer');
        }
    })

    // Create dealer
    .post('/', async ({ body }) => {
        try {
            // Verify district exists
            const district = await District.findById(body.districtId);
            if (!district) {
                return errorResponse('District not found');
            }

            const dealer = new Dealer(body);
            await dealer.save();
            return successResponse(dealer, 'Dealer created successfully');
        } catch (error: any) {
            return errorResponse('Failed to create dealer: ' + error.message);
        }
    }, {
        body: t.Object({
            name: t.String(),
            firmName: t.String(),
            address: t.String(),
            email: t.String(),
            phone: t.String(),
            districtId: t.String(),
            licenseNo: t.String(),
            licenseValidUntil: t.String(),
        })
    })

    // Update dealer
    .put('/:id', async ({ params, body }) => {
        try {
            const dealer = await Dealer.findByIdAndUpdate(
                params.id,
                { $set: body },
                { new: true }
            );
            if (!dealer) {
                return errorResponse('Dealer not found');
            }
            return successResponse(dealer, 'Dealer updated successfully');
        } catch (error) {
            return errorResponse('Failed to update dealer');
        }
    })

    // Delete dealer
    .delete('/:id', async ({ params }) => {
        try {
            const dealer = await Dealer.findByIdAndDelete(params.id);
            if (!dealer) {
                return errorResponse('Dealer not found');
            }
            return successResponse(null, 'Dealer deleted successfully');
        } catch (error) {
            return errorResponse('Failed to delete dealer');
        }
    });
