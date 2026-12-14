import { buildApp } from "../server.js";
import { signToken } from "../utils/jwt.js";

describe("Auth & API Gateway routes", () => {
    const originalFetch = global.fetch;
    let app;

    beforeEach(() => {
        process.env.AUTH_LOGIN = 'admin';
        process.env.AUTH_PASSWORD = 'secretpassword';
        process.env.JWT_SECRET = 'unit-test-secret';
        process.env.EXTERNAL_API_URL = 'https://external-api.example.test';

        app = buildApp();
    })

    afterEach(async () => {
        global.fetch = originalFetch;
        await app.close();
    });

    test('POST /auth returns 200 and a token for valid credentials', async () => {
        const res = await app.inject({
            method: 'POST',
            url: '/auth',
            payload: { login: 'admin', password: 'secretpassword' }
        });

        expect(res.statusCode).toBe(200);
        const body = res.json();
        expect(typeof body.token).toBe('string');
    });

    test('POST /auth return 401 for wrong credentials', async () => {
        const res = await app.inject({
            method: 'POST',
            url: '/auth',
            payload: { login: 'admin', password: 'wrong' },
        });

        expect(res.statusCode).toBe(401);
    });

    test('GET /api/products returns 401 without Authorization header and never calls fetch', async () => {
        global.fetch = jest.fn();

        const res = await app.inject({
            method: 'GET',
            url: '/api/products',
        });

        expect(res.statusCode).toBe(401);
        expect(global.fetch).not.toHaveBeenCalled();
    });

    test('GET /api/products returns 401 for expired or malformed token', async () => {
        global.fetch = jest.fn();
        const pastSeconds = Math.floor(Date.now() / 1000) - 3600;
        const expiredToken = signToken({ login: 'admin' }, process.env.JWT_SECRET, pastSeconds);

        const expiredRes = await app.inject({
            method: 'GET',
            url: '/api/products',
            headers: { authorization: `Bearer ${expiredToken}` },
        });
        expect(expiredRes.statusCode).toBe(401);

        const malformedRes = await app.inject({
            method: 'GET',
            url: '/api/products',
            headers: { authorization: 'Bearer not-a-valid-jwt' },
        });
        expect(malformedRes.statusCode).toBe(401);
        expect(global.fetch).not.toHaveBeenCalled();
    });

    test('GET /api/products forwards query params to external API and returns 200', async () => {
        const mockPayload = {
            data: [{ id: 1, name: 'Test Laptop' }],
            pagination: { total: 1, totalPages: 1 },
        };

        global.fetch = jest.fn().mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => mockPayload,
        });

        const token = signToken({ login: 'admin' }, process.env.JWT_SECRET);
        const res = await app.inject({
            method: 'GET',
            url: '/api/products?page=2&limit=5&search=laptop',
            headers: { authorization: `Bearer ${token}` },
        });

        expect(res.statusCode).toBe(200);
        expect(res.json()).toEqual(mockPayload);

        expect(global.fetch).toHaveBeenCalledTimes(1);
        const calledUrl = new URL(global.fetch.mock.calls[0][0]);
        expect(calledUrl.origin).toBe('https://external-api.example.test');
        expect(calledUrl.pathname).toBe('/api/products');
        expect(calledUrl.searchParams.get('page')).toBe('2');
        expect(calledUrl.searchParams.get('limit')).toBe('5');
        expect(calledUrl.searchParams.get('search')).toBe('laptop');
    });

    test('GET /api/products returns 502 when external API returns an error', async () => {
        global.fetch = jest.fn().mockResolvedValue({
            ok: false,
            status: 500,
            statusText: 'Internal Server Error',
        });

        const token = signToken({ login: 'admin' }, process.env.JWT_SECRET);
        const res = await app.inject({
            method: 'GET',
            url: '/api/products',
            headers: { authorization: `Bearer ${token}` },
        });

        expect(res.statusCode).toBe(502);
    });

    test('GET /api/products returns 502 when fetch rejects (network failure)', async () => {
        global.fetch = jest.fn().mockRejectedValue(new Error('ECONNREFUSED'));

        const token = signToken({ login: 'admin' }, process.env.JWT_SECRET);
        const res = await app.inject({
            method: 'GET',
            url: '/api/products',
            headers: { authorization: `Bearer ${token}` },
        });

        expect(res.statusCode).toBe(502);
    });
})