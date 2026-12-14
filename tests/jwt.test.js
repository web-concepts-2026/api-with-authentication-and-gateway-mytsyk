import { signToken, verifyToken } from '../utils/jwt.js';

describe('JWT pure functions', () => {
    const secret = "test-secret-key";
    const baseTime = 1_700_000_000;

    test('signs and verifies a valid token within its 15-minute lifetime', () => {
        const token = signToken({ login: 'admin' }, secret, baseTime);
        const decoded = verifyToken(token, secret, baseTime + 60);

        expect(decoded.login).toBe('admin');
        expect(decoded.iat).toBe(baseTime);
        expect(decoded.exp).toBe(baseTime + 15 * 60);
    })

    test('throws when the token has expired', () => {
        const token = signToken({ login: "admin" }, secret, baseTime);
        expect(() => {
            verifyToken(token, secret, baseTime + 15 * 60);
        }).toThrow();
    })

    test('throws when verified with wrong secret', () => {
        const token = signToken({ login: 'admin' }, secret, baseTime);
        expect(() => {
            verifyToken(token, 'wrong-secret', baseTime + 10);
        }).toThrow();
    })

    test('throws when the token payload or signature is tampered with', () => {
        const token = signToken({ login: 'admin' }, secret, baseTime);
        const [header, , signature] = token.split('.');
        const fakePayload = Buffer.from(
            JSON.stringify({ login: 'hacker', exp: baseTime + 9999 })
        ).toString('base64url');
        const tamperedToken = `${header}.${fakePayload}.${signature}`;

        expect(() => {
            verifyToken(tamperedToken, secret, baseTime + 10);
        }).toThrow();
    });
})