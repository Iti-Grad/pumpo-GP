export const formatDate = (date) => {
    if (!date) return null;
    return new Date(date).toLocaleString('en-GB', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit', hour12: true
    });
};

/**
 * @description Standardizes the toJSON transformation for Mongoose schemas
 * Adds human-readable dates (createdAtReadable, updatedAtReadable, lastActivityAtReadable)
 */
export const applyGlobalTransform = (schema) => {
    schema.set('toJSON', {
        transform: function (doc, ret) {
            if (ret.createdAt) ret.createdAtReadable = formatDate(ret.createdAt);
            if (ret.updatedAt) ret.updatedAtReadable = formatDate(ret.updatedAt);
            if (ret.lastActivityAt) ret.lastActivityAtReadable = formatDate(ret.lastActivityAt);
            
            // Cleanup internal fields
            delete ret.__v;
            return ret;
        }
    });
};
