import { Elysia, t } from 'elysia';
import { Manufacturer } from '../models';
import { successResponse, listResponse, errorResponse } from '../utils/responseHelper';

export const manufacturerRoutes = new Elysia({ prefix: '/manufacturers' })
    .get('/', async () => {
        try {
            const manufacturers = await Manufacturer.find();
            return listResponse(manufacturers);
        } catch (error) {
            return errorResponse('Failed to fetch manufacturers');
        }
    })
    .get('/:id', async ({ params }) => {
        try {
            const manufacturer = await Manufacturer.findById(params.id);
            if (!manufacturer) {
                return errorResponse('Manufacturer not found');
            }
            return successResponse(manufacturer);
        } catch (error) {
            return errorResponse('Invalid manufacturer ID');
        }
    }, {
        params: t.Object({ id: t.String() })
    })
    .post('/', async ({ body }) => {
        try {
            const manufacturer = new Manufacturer(body);
            await manufacturer.save();
            return successResponse(manufacturer, 'Manufacturer created successfully');
        } catch (error) {
            return errorResponse('Failed to create manufacturer');
        }
    }, {
        body: t.Object({
            name: t.String(),
            regdOffice: t.String(),
            localOffice: t.String(),
            manufacturingPremises: t.Array(t.Object({
                locationName: t.String(),
                address: t.String(),
                licenseNo: t.String()
            }))
        })
    })
    .put('/:id', async ({ params, body }) => {
        try {
            const manufacturer = await Manufacturer.findByIdAndUpdate(params.id, body, { new: true });
            if (!manufacturer) {
                return errorResponse('Manufacturer not found');
            }
            return successResponse(manufacturer, 'Manufacturer updated successfully');
        } catch (error) {
            return errorResponse('Failed to update manufacturer');
        }
    }, {
        params: t.Object({ id: t.String() }),
        body: t.Object({
            name: t.Optional(t.String()),
            regdOffice: t.Optional(t.String()),
            localOffice: t.Optional(t.String()),
            manufacturingPremises: t.Optional(t.Array(t.Object({
                locationName: t.String(),
                address: t.String(),
                licenseNo: t.String()
            })))
        })
    })
    .delete('/:id', async ({ params }) => {
        try {
            const manufacturer = await Manufacturer.findByIdAndDelete(params.id);
            if (!manufacturer) {
                return errorResponse('Manufacturer not found');
            }
            return successResponse({ id: params.id }, 'Manufacturer deleted successfully');
        } catch (error) {
            return errorResponse('Failed to delete manufacturer');
        }
    }, {
        params: t.Object({ id: t.String() })
    });
