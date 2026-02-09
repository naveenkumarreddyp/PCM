import { Elysia, t } from 'elysia';
import { User, State, District } from '../models';
import { successResponse, listResponse, errorResponse } from '../utils/responseHelper';

export const usersRoutes = new Elysia({ prefix: '/users' })
    // Get all users (with optional filters)
    .get('/', async ({ query }) => {
        try {
            const filter: any = {};

            if (query.role) {
                filter.role = query.role;
            }
            if (query.stateId) {
                filter.stateId = query.stateId;
            }
            if (query.districtId) {
                filter.districtId = query.districtId;
            }
            if (query.active !== undefined) {
                filter.isActive = query.active === 'true';
            }

            const users = await User.find(filter)
                .select('-password') // Don't return password
                .populate('stateId', 'name code')
                .populate('districtId', 'name')
                .sort({ name: 1 });

            return listResponse(users, users.length);
        } catch (error) {
            return errorResponse('Failed to fetch users');
        }
    })

    // Get single user
    .get('/:id', async ({ params }) => {
        try {
            const user = await User.findById(params.id)
                .select('-password')
                .populate('stateId', 'name code')
                .populate('districtId', 'name');
            if (!user) {
                return errorResponse('User not found');
            }
            return successResponse(user);
        } catch (error) {
            return errorResponse('Failed to fetch user');
        }
    })

    // Create user
    .post('/', async ({ body }) => {
        try {
            // Verify state/district if provided
            if (body.stateId) {
                const state = await State.findById(body.stateId);
                if (!state) {
                    return errorResponse('State not found');
                }
            }
            if (body.districtId) {
                const district = await District.findById(body.districtId);
                if (!district) {
                    return errorResponse('District not found');
                }
            }

            const user = new User(body);
            await user.save();

            // Return without password
            const userObj = user.toObject();
            delete (userObj as any).password;

            return successResponse(userObj, 'User created successfully');
        } catch (error: any) {
            if (error.code === 11000) {
                return errorResponse('User with this email already exists');
            }
            return errorResponse('Failed to create user: ' + error.message);
        }
    }, {
        body: t.Object({
            name: t.String(),
            email: t.String(),
            password: t.String(),
            role: t.Union([
                t.Literal('ADMIN'),
                t.Literal('DISTRICT_MANAGER'),
                t.Literal('STATE_MANAGER'),
                t.Literal('MARKETING_MANAGER')
            ]),
            stateId: t.Optional(t.String()),
            districtId: t.Optional(t.String()),
        })
    })

    // Update user
    .put('/:id', async ({ params, body }) => {
        try {
            const updateData = { ...body };

            const user = await User.findByIdAndUpdate(
                params.id,
                { $set: updateData },
                { new: true }
            ).select('-password');

            if (!user) {
                return errorResponse('User not found');
            }
            return successResponse(user, 'User updated successfully');
        } catch (error) {
            return errorResponse('Failed to update user');
        }
    })

    // Delete user
    .delete('/:id', async ({ params }) => {
        try {
            const user = await User.findByIdAndDelete(params.id);
            if (!user) {
                return errorResponse('User not found');
            }
            return successResponse(null, 'User deleted successfully');
        } catch (error) {
            return errorResponse('Failed to delete user');
        }
    })

    // Login (mock authentication)
    .post('/login', async ({ body }) => {
        try {
            const user = await User.findOne({ email: body.email })
                .populate('stateId', 'name code')
                .populate('districtId', 'name');

            if (!user) {
                return errorResponse('Invalid email or password');
            }

            // Simple password check (in production, use bcrypt)
            if (user.password !== body.password) {
                return errorResponse('Invalid email or password');
            }

            if (!user.isActive) {
                return errorResponse('User account is disabled');
            }

            const userObj = user.toObject();
            delete (userObj as any).password;

            return successResponse(userObj, 'Login successful');
        } catch (error) {
            return errorResponse('Login failed');
        }
    }, {
        body: t.Object({
            email: t.String(),
            password: t.String(),
        })
    });
