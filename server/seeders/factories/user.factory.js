import { faker } from "@faker-js/faker";

export const createUserFactory = (overrides = {}) => {
    return {
        fullName: faker.person.fullName(),
        email: faker.internet.email().toLowerCase(),
        username: faker.internet.username().toLowerCase(),
        password: "password123", // Will be hashed by pre-save hook
        phoneNumber: faker.phone.number(),
        role: "Customer",
        isEmailVerified: true,
        ...overrides
    };
};
