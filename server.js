import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import { authRoutes } from './routes/auth.route.js';
// import { productsRoutes } from './routes/products.route.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function buildApp() {
    const fastify = Fastify({
        logger: true,
    });

    fastify.register(fastifyStatic, {
        root: path.join(__dirname, 'public'),
        prefix: '/',
    });

    fastify.register(authRoutes);
    // fastify.register(productsRoutes, { prefix: '/api' });

    return fastify;
}

if (process.argv[1] === __filename) {
    const fastify = buildApp();
    //3000 is a fallback if doesn't exist in .env
    const port = Number(process.env.PORT) || 3000;

    fastify.listen({ port }, function (err, address) {
        if (err) {
            fastify.log.error(err);
            process.exit(1);
        }
    });
}