export class LoginValidationError extends Error {
    constructor(message, field) {
        super(message);
        this.name = this.constructor.name;
        this.field = field;
    }
}