# 9. Error Handling, Logging, & Validation

This section describes how the platform processes exceptions, audits operations, and validates incoming data formats.

---

## 9.1 Error Handling Architecture

The backend implements a centralized, class-based error handling system to avoid uncaught crashes and return unified JSON errors to clients.

### 9.1.1 The `ApiError` Class
Located in `server/utils/ApiError.js`, this class extends the native JavaScript `Error` object to capture HTTP status codes and operational flags:
```javascript
class ApiError extends Error {
    constructor(statusCode, message = "Something went wrong", errors = [], stack = "") {
        super(message);
        this.statusCode = statusCode;
        this.data = null;
        this.message = message;
        this.success = false;
        this.errors = errors;

        if (stack) {
            this.stack = stack;
        } else {
            Error.captureStackTrace(this, this.constructor);
        }
    }
}
```

### 9.1.2 Controller Wrap (`asyncHandler`)
To avoid repetitive `try/catch` blocks in controllers, the server wraps async requests:
```javascript
export const asyncHandler = (requestHandler) => {
    return (req, res, next) => {
        Promise.resolve(requestHandler(req, res, next)).catch((err) => next(err));
    };
};
```
Any thrown error or rejected promise automatically drops into Express's `next(error)` pipeline.

### 9.1.3 Global Error Middleware
Located in [error.middleware.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/middleware/error.middleware.js), this middleware catches all exceptions:
* Normalizes non-standard errors (e.g., CastError, validation errors) into `ApiError` shapes.
* Checks `NODE_ENV`. If in `production`, it masks the database error call stack and prints generic messages to prevent exposing system internals. In `development`, it returns full stack traces.
* Returns a structured payload:
  ```json
  {
      "success": false,
      "message": "Error description message",
      "errors": []
  }
  ```

---

## 9.2 Request Validation Middleware

Data validation occurs at the routing level before reaching controller handlers. This prevents bad database writes.

### 9.2.1 Joi Validation Schema Guard
The validation guard is configured in [validation.schema.js](file:///c:/Users/Hosopa/Desktop/pumpo-GP/server/validations/validation.schema.js). It intercept payloads and validates them using Joi schemas:
```javascript
export const validate = (schema, source = "body") => {
    return (req, res, next) => {
        const { value, error } = schema.validate(req[source], {
            abortEarly: false,
            stripUnknown: true // Cleans out keys not explicitly allowed in schema
        });

        if (error) {
            const errorMessages = error.details.map((detail) => detail.message);
            throw new ApiError(400, "Validation error occurred", errorMessages);
        }

        // Replace raw request params with clean validated values
        req[source] = value;
        next();
    };
};
```
* **Parameters**:
  - `source`: Can validate `body`, `query`, or `params`.
  - `stripUnknown`: Strips out any arbitrary fields injected by malicious users, preventing parameter injection attacks.

---

## 9.3 Logging Architecture

### 9.3.1 HTTP Request Audits
The server implements **Morgan** middleware in dev mode to audit incoming HTTP requests:
```javascript
app.use(morgan('dev'));
```
This logs the method, URL, HTTP status code, response time, and content length to the server console.

### 9.3.2 System Logs
Operational warnings, service initializations, database connections, and AI completion logs are written directly to console stdout/stderr. In cloud environments, these are collected by the container runner (e.g. AWS CloudWatch, PM2 logs, or Vercel logs).
