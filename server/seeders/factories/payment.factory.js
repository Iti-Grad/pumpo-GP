import { faker } from "@faker-js/faker";

export const createPaymentFactory = (userId, coachId) => {
    return {
        userId,
        coachId,
        amount: faker.number.float({ min: 50, max: 250, fractionDigits: 2 }),
        paymentMethod: faker.helpers.arrayElement(["stripe", "paypal", "bank_transfer"]),
        status: faker.helpers.weightedArrayElement([
            { weight: 7, value: "completed" },
            { weight: 2, value: "pending" },
            { weight: 1, value: "failed" }
        ]),
        transactionId: `pi_${faker.string.alphanumeric(24)}`
    };
};
