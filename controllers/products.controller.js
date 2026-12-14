import { APIError } from "../errors/proj.errors.js";

export async function getProductsHandler(request, reply) {
    const baseUrl = process.env.EXTERNAL_API_URL;
    const targetUrl = new URL('/api/products', baseUrl);

    const { page, limit, search } = request.query || {};
    if (page !== undefined) targetUrl.searchParams.set('page', page);
    if (limit !== undefined) targetUrl.searchParams.set('limit', limit);
    if (search !== undefined) targetUrl.searchParams.set('search', search);

    try {
        const response = await fetch(targetUrl.toString());

        if (!response.ok) {
            reply.status(502);
            throw new APIError(`${response.status} ${response.statusText}`);
        }

        const data = await response.json();
        reply.status(200);
        return data;
    } catch (err) {
        reply.status(502)
        throw new APIError("External API is not available.");
    }
}