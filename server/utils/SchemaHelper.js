/**
 * @description Standardizes the toJSON transformation for Mongoose schemas
 * Adds human-readable dates (createdAtReadable, updatedAtReadable)
 */
export const applyGlobalTransform = (schema) => {
    schema.set('toJSON', {
        transform: function (doc, ret) {
            if (ret.createdAt) {
                ret.createdAtReadable = new Date(ret.createdAt).toLocaleString('en-GB', {
                    day: '2-digit', month: 'short', year: 'numeric',
                    hour: '2-digit', minute: '2-digit', hour12: true
                });
            }
            if (ret.updatedAt) {
                ret.updatedAtReadable = new Date(ret.updatedAt).toLocaleString('en-GB', {
                    day: '2-digit', month: 'short', year: 'numeric',
                    hour: '2-digit', minute: '2-digit', hour12: true
                });
            }
            // Cleanup internal fields
            delete ret.__v;
            return ret;
        }
    });
};
