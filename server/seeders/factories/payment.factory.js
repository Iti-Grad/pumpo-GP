import { faker } from "@faker-js/faker";

export const createPaymentFactory = (userId, coachId) => {
    return {
        userId,
        coachId,
        amount: faker.commerce.price({ min: 50, max: 200 }),
        paymentMethod: faker.helpers.arrayElement(["Stripe", "PayPal", "Bank Transfer"]),
        status: faker.helpers.arrayElement(["pending", "completed", "failed"]),
        transactionId: faker.string.uuid()
    };
};
