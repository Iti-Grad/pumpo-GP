import { faker } from "@faker-js/faker";

export const createNotificationFactory = (recipientId, senderId, type = null) => {
    const types = ['PAYMENT_RECEIVED', 'WORKOUT_COMPLETED', 'NEW_MESSAGE', 'CHECKIN_SUBMITTED', 'NUTRITION_LOG_SUBMITTED', 'WORKOUT_LOG_SUBMITTED'];
    const selectedType = type || faker.helpers.arrayElement(types);
    
    let content = "";
    switch (selectedType) {
        case 'PAYMENT_RECEIVED':
            content = `Payment of $${faker.number.int({ min: 30, max: 150 })} received.`;
            break;
        case 'WORKOUT_COMPLETED':
            content = "Client completed a workout session.";
            break;
        case 'NEW_MESSAGE':
            content = `New message: "${faker.lorem.sentence()}"`;
            break;
        case 'CHECKIN_SUBMITTED':
            content = "Client has submitted their weekly check-in.";
            break;
        case 'NUTRITION_LOG_SUBMITTED':
            content = "Client has logged their daily nutrition macros.";
            break;
        case 'WORKOUT_LOG_SUBMITTED':
            content = "Client submitted a new workout log.";
            break;
        default:
            content = "New activity logged by client.";
    }

    return {
        recipientId,
        senderId,
        type: selectedType,
        content,
        isRead: faker.datatype.boolean({ probability: 0.3 }) // 30% chance of being read
    };
};
