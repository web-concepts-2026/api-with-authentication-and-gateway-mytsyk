export class LoginValidationError extends Error {
    constructor(message, field) {
        super(message);
        this.name = this.constructor.name;
        this.field = field;
    }
}

export class AuthorizationError extends Error {
    constructor(message, field) {
        super(message);
        this.name = this.constructor.name;
        this.field = field;
    }
}

export class APIError extends Error {
    constructor(message, field) {
        super(message);
        this.name = this.constructor.name;
        this.field = field;
    }
}

