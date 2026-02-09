import { Elysia, t } from 'elysia';
import { State } from '../models';
import { successResponse, listResponse, errorResponse } from '../utils/responseHelper';

export const statesRoutes = new Elysia({ prefix: '/states' })
    // Get all states
    .get('/', async () => {
        try {
            const states = await State.find().sort({ name: 1 });
            return listResponse(states, states.length);
        } catch (error) {
            return errorResponse('Failed to fetch states');
        }
    })

    // Get single state
    .get('/:id', async ({ params }) => {
        try {
            const state = await State.findById(params.id);
            if (!state) {
                return errorResponse('State not found');
            }
            return successResponse(state);
        } catch (error) {
            return errorResponse('Failed to fetch state');
        }
    })

    // Create state
    .post('/', async ({ body }) => {
        try {
            const state = new State(body);
            await state.save();
            return successResponse(state, 'State created successfully');
        } catch (error: any) {
            if (error.code === 11000) {
                return errorResponse('State with this code already exists');
            }
            return errorResponse('Failed to create state');
        }
    }, {
        body: t.Object({
            code: t.String(),
            name: t.String(),
        })
    })

    // Update state
    .put('/:id', async ({ params, body }) => {
        try {
            const state = await State.findByIdAndUpdate(
                params.id,
                { $set: body },
                { new: true }
            );
            if (!state) {
                return errorResponse('State not found');
            }
            return successResponse(state, 'State updated successfully');
        } catch (error) {
            return errorResponse('Failed to update state');
        }
    }, {
        body: t.Object({
            code: t.Optional(t.String()),
            name: t.Optional(t.String()),
        })
    })

    // Delete state
    .delete('/:id', async ({ params }) => {
        try {
            const state = await State.findByIdAndDelete(params.id);
            if (!state) {
                return errorResponse('State not found');
            }
            return successResponse(null, 'State deleted successfully');
        } catch (error) {
            return errorResponse('Failed to delete state');
        }
    });
