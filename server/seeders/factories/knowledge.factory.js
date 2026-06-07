import { faker } from "@faker-js/faker";

export const createKnowledgeFactory = (coachId) => {
    return {
        coachId,
        title: faker.lorem.words(3),
        fileUrl: faker.internet.url(),
        category: faker.helpers.arrayElement(["Nutrition", "Training", "General"])
    };
};
