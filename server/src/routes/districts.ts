import { Elysia, t } from 'elysia';
import { District, State } from '../models';
import { successResponse, listResponse, errorResponse } from '../utils/responseHelper';

export const districtsRoutes = new Elysia({ prefix: '/districts' })
    // Get all districts (with optional state filter)
    .get('/', async ({ query }) => {
        try {
            const filter: any = {};
            if (query.stateId) {
                filter.stateId = query.stateId;
            }

            const districts = await District.find(filter)
                .populate('stateId', 'name code')
                .sort({ name: 1 });

            return listResponse(districts, districts.length);
        } catch (error) {
            return errorResponse('Failed to fetch districts');
        }
    })

    // Get single district
    .get('/:id', async ({ params }) => {
        try {
            const district = await District.findById(params.id)
                .populate('stateId', 'name code');
            if (!district) {
                return errorResponse('District not found');
            }
            return successResponse(district);
        } catch (error) {
            return errorResponse('Failed to fetch district');
        }
    })

    // Create district
    .post('/', async ({ body }) => {
        try {
            // Verify state exists
            const state = await State.findById(body.stateId);
            if (!state) {
                return errorResponse('State not found');
            }

            const district = new District(body);
            await district.save();
            return successResponse(district, 'District created successfully');
        } catch (error: any) {
            if (error.code === 11000) {
                return errorResponse('District already exists in this state');
            }
            return errorResponse('Failed to create district');
        }
    }, {
        body: t.Object({
            name: t.String(),
            stateId: t.String(),
        })
    })

    // Update district
    .put('/:id', async ({ params, body }) => {
        try {
            const district = await District.findByIdAndUpdate(
                params.id,
                { $set: body },
                { new: true }
            );
            if (!district) {
                return errorResponse('District not found');
            }
            return successResponse(district, 'District updated successfully');
        } catch (error) {
            return errorResponse('Failed to update district');
        }
    }, {
        body: t.Object({
            name: t.Optional(t.String()),
            stateId: t.Optional(t.String()),
        })
    })

    // Delete district
    .delete('/:id', async ({ params }) => {
        try {
            const district = await District.findByIdAndDelete(params.id);
            if (!district) {
                return errorResponse('District not found');
            }
            return successResponse(null, 'District deleted successfully');
        } catch (error) {
            return errorResponse('Failed to delete district');
        }
    });
