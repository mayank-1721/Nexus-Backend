export class CustomError extends Error {
    constructor(message, name) {
        super(message);
        this.name = name;
        Object.setPrototypeOf(this, new.target.prototype);
    }
    json() {
        return {
            status: "error",
            statusCode: this.statusCode,
            errors: [{ message: this.message }],
        };
    }
}
