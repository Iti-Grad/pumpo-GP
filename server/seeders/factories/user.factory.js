import { faker } from "@faker-js/faker";

export const createUserFactory = (overrides = {}) => {
    return {
        fullName: faker.person.fullName(),
        email: faker.internet.email().toLowerCase(),
        username: faker.internet.username().toLowerCase(),
        password: "password123", // Will be hashed by pre-save hook
        phoneNumber: faker.phoneNumber.number(),
        role: "Customer",
        isEmailVerified: true,
        // Fitness Fields
        age: faker.number.int({ min: 18, max: 65 }),
        weight: faker.number.int({ min: 60, max: 120 }), // in kg
        height: faker.number.int({ min: 150, max: 200 }), // in cm
        gender: faker.helpers.arrayElement(["Male", "Female", "Other"]),
        medicalConditions: faker.helpers.arrayElement([
            "None", 
            "Mild Asthma", 
            "Previous knee injury", 
            "Lower back pain", 
            "High blood pressure (controlled)"
        ]),
        fitnessGoal: faker.helpers.arrayElement([
            "Weight Loss", 
            "Muscle Gain", 
            "General Fitness", 
            "Marathon Training", 
            "Body Recomposition"
        ]),
        ...overrides
    };
};
