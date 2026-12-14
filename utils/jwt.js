import jwt from 'jsonwebtoken';

export function signToken(payload, secret, nowInSeconds = Math.floor(Date.now() / 1000)) {
    const fullPayload = {
        iat: nowInSeconds,
        exp: nowInSeconds + 15 * 60, 
        ...payload,
    };

    return jwt.sign(fullPayload, secret, {
        algorithm: 'HS256',
        noTimestamp: true,
    });
}

export function verifyToken(token, secret, nowInSeconds = Math.floor(Date.now() / 1000)) {
    return jwt.verify(token, secret, {
        algorithms: ['HS256'],
        clockTimestamp: nowInSeconds,
    });
}