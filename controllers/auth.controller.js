import { signToken } from "../utils/jwt.js";
import { LoginValidationError } from "../errors/proj.errors.js";

export function loginHandler(request, reply) {
    const { login, password } = request.body || {};

    const validLogin = process.env.AUTH_LOGIN;
    const validPassword = process.env.AUTH_PASSWORD;
    const jwtSecret = process.env.JWT_SECRET;

    if (!login || !password || login !== validLogin || password !== validPassword) {
        reply.status(401);
        throw new LoginValidationError('Invalid login or password!');
    }

    const token = signToken({ login }, jwtSecret);

    return reply.status(200).send({ token });
}