import { verifyAuthHook } from "../hooks/auth.hook.js";
import { getProductsHandler } from "../controllers/products.controller.js";

export async function productsRoutes(fastify) {
    fastify.addHook('preHandler', verifyAuthHook);
    fastify.get('/products', getProductsHandler);
}