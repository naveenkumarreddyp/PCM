import { Elysia } from 'elysia';
import { cors } from '@elysiajs/cors';
import mongoose from 'mongoose';
import {
    manufacturerRoutes,
    productRoutes,
    statesRoutes,
    districtsRoutes,
    dealersRoutes,
    usersRoutes,
    requestsRoutes,
    dashboardRoutes
} from './routes';

// Environment variables with defaults
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/dealer-cert-db';
const PORT = process.env.PORT || 3001;

// Connect to MongoDB
mongoose.connect(MONGODB_URI)
    .then(() => console.log('✅ Connected to MongoDB'))
    .catch((err) => console.error('❌ MongoDB connection error:', err));

const app = new Elysia()
    .use(cors())
    .get('/', () => ({
        message: 'Dealer Certificate Management System API',
        version: '2.0.0',
        docs: '/api/v1'
    }))
    .group('/api/v1', (app) =>
        app
            .use(manufacturerRoutes)
            .use(productRoutes)
            .use(statesRoutes)
            .use(districtsRoutes)
            .use(dealersRoutes)
            .use(usersRoutes)
            .use(requestsRoutes)
            .use(dashboardRoutes)
    )
    .listen(PORT);

console.log(`🚀 Server running at http://localhost:${PORT}`);

export type App = typeof app;
