import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Fastify from 'fastify';
import fastifyStatic from '@fastify/static';
import { authRoutes } from './routes/auth.route.js';
import { productsRoutes } from './routes/products.route.js';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export function buildApp() {
    const fastify = Fastify({
        logger: true ? process.env.NODE_ENV !== 'test' : false,
    });

    fastify.register(fastifyStatic, {
        root: path.join(dirname, 'public'),
        prefix: '/',
    });

    fastify.register(authRoutes);
    fastify.register(productsRoutes, { prefix: '/api' });

    return fastify;
}

if (process.argv[1] === filename) {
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