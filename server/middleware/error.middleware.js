export const errorHandler = (err, req, res, next) => {
    let { statusCode, message } = err;

    if (err.name === 'CastError') {
        statusCode = 404;
        message = "Resource not found";
    } else if (err.name === 'ValidationError') {
        statusCode = 400;
        message = Object.values(err.errors).map(val => val.message).join(', ');
    } else if (err.code === 11000) {
        statusCode = 400;
        message = "Duplicate field value entered";
    }

    if (!statusCode) {
        statusCode = 500;
    }

    const response = {
        success: false,
        statusCode,
        message: message || "Internal Server Error",
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
        errors: err.errors || []
    };

    res.status(statusCode).json(response);
};