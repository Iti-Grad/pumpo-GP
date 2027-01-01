import { faker } from "@faker-js/faker";
import { PAYMENT_METHODS } from "../../models/Payment.model.js";

const DAY = 24 * 60 * 60 * 1000;

/** An ended subscription finished 10 days ago; a current one started 7 days ago. */
export const createPaymentFactory = (userId, confirmedBy, packageDoc, { ended = false } = {}) => {
    const length = packageDoc.durationDays * DAY;
    const periodStart = new Date(ended ? Date.now() - 10 * DAY - length : Date.now() - 7 * DAY);

    return {
        userId,
        packageId: packageDoc._id,
        packageTitle: packageDoc.title,
        durationDays: packageDoc.durationDays,
        amount: packageDoc.price,
        paymentMethod: faker.helpers.arrayElement(PAYMENT_METHODS),
        reference: faker.string.numeric(12),
        periodStart,
        periodEnd: new Date(periodStart.getTime() + length),
        confirmedBy,
        requestId: faker.string.uuid(),
        createdAt: periodStart
    };
};
