import { Elysia, t } from 'elysia';
import { Product } from '../models';
import { successResponse, listResponse, errorResponse } from '../utils/responseHelper';

export const productRoutes = new Elysia({ prefix: '/products' })
    .get('/', async ({ query }) => {
        try {
            const filter: Record<string, unknown> = {};
            if (query.active === 'true') {
                filter.isActive = true;
                filter.validUntil = { $gte: new Date() };
            }
            if (query.manufacturerId) {
                filter.manufacturerId = query.manufacturerId;
            }
            const products = await Product.find(filter).populate('manufacturerId');
            return listResponse(products);
        } catch (error) {
            return errorResponse('Failed to fetch products');
        }
    }, {
        query: t.Object({
            active: t.Optional(t.String()),
            manufacturerId: t.Optional(t.String())
        })
    })
    .get('/:id', async ({ params }) => {
        try {
            const product = await Product.findById(params.id).populate('manufacturerId');
            if (!product) {
                return errorResponse('Product not found');
            }
            return successResponse(product);
        } catch (error) {
            return errorResponse('Invalid product ID');
        }
    }, {
        params: t.Object({ id: t.String() })
    })
    .post('/', async ({ body }) => {
        try {
            // Validate that product license is not expired
            if (new Date(body.validUntil) < new Date()) {
                return errorResponse('Cannot create product with expired license');
            }
            const product = new Product(body);
            await product.save();
            return successResponse(product, 'Product created successfully');
        } catch (error) {
            return errorResponse('Failed to create product');
        }
    }, {
        body: t.Object({
            tradeName: t.String(),
            description: t.Optional(t.String()),
            registrationNo: t.String(),
            manufacturerId: t.String(),
            premiseLocationName: t.String(),
            validUntil: t.String(),
            isActive: t.Optional(t.Boolean())
        })
    })
    .put('/:id', async ({ params, body }) => {
        try {
            const product = await Product.findByIdAndUpdate(params.id, body, { new: true });
            if (!product) {
                return errorResponse('Product not found');
            }
            return successResponse(product, 'Product updated successfully');
        } catch (error) {
            return errorResponse('Failed to update product');
        }
    }, {
        params: t.Object({ id: t.String() }),
        body: t.Object({
            tradeName: t.Optional(t.String()),
            description: t.Optional(t.String()),
            registrationNo: t.Optional(t.String()),
            manufacturerId: t.Optional(t.String()),
            premiseLocationName: t.Optional(t.String()),
            validUntil: t.Optional(t.String()),
            isActive: t.Optional(t.Boolean())
        })
    })
    .delete('/:id', async ({ params }) => {
        try {
            const product = await Product.findByIdAndDelete(params.id);
            if (!product) {
                return errorResponse('Product not found');
            }
            return successResponse({ id: params.id }, 'Product deleted successfully');
        } catch (error) {
            return errorResponse('Failed to delete product');
        }
    }, {
        params: t.Object({ id: t.String() })
    });
