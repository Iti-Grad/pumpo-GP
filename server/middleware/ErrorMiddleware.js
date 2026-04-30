export const errorHandler = (err, req, res, next) => {
    let { statusCode, message } = err;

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