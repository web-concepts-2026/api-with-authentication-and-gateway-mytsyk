import { loginHandler } from "../controllers/auth.controller.js";

export async function authRoutes(fastify) {
    fastify.post('/auth', loginHandler);
}