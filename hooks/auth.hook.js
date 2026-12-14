import { AuthorizationError } from "../errors/proj.errors.js";
import { verifyToken } from "../utils/jwt.js";

export async function verifyAuthHook(request, reply) {
    const authHeader = request.headers.authorization;

    if (!authHeader) {
        reply.status(401);
        throw new AuthorizationError("Missing auth token!");
    }

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer' || !parts[1]) {
        reply.status(401);
        throw new AuthorizationError("Invalid auth header format!");
    }

    const token = parts[1];

    try {
        const payload = verifyToken(token, process.env.JWT_SECRET);
        request.user = payload;
    } catch (err) {
        reply.status(401);
        throw new AuthorizationError("Invalid/expired token!");
    }
}