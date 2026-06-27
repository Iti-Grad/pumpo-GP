import { faker } from "@faker-js/faker";

const COACH_TYPES = [
    'WORKOUT_LOG_SUBMITTED',
    'NUTRITION_LOG_SUBMITTED',
    'COACH_LINK_REQUEST',
    'PAYMENT_SUCCESS',
];

const CUSTOMER_TYPES = [
    'WORKOUT_PLAN_ASSIGNED',
    'NUTRITION_PLAN_ASSIGNED',
    'COACH_ASSIGNED',
    'ADHERENCE_SCORE_SUBMITTED',
];

export const createNotificationFactory = (recipientId, senderId, type = null, recipientRole = 'Coach') => {
    const types = recipientRole === 'Customer' ? CUSTOMER_TYPES : COACH_TYPES;
    const selectedType = type || faker.helpers.arrayElement(types);
    
    let title = "";
    let message = "";
    
    switch (selectedType) {
        case 'PAYMENT_SUCCESS':
            title = "Payment Success";
            message = `Payment of $${faker.number.int({ min: 30, max: 150 })} received.`;
            break;
        case 'COACH_LINK_REQUEST':
            title = "Coaching Request";
            message = "Client requested coaching.";
            break;
        case 'COACH_ASSIGNED':
            title = "Coach Assigned";
            message = "You have been assigned to Coach Mohamed.";
            break;
        case 'WORKOUT_PLAN_ASSIGNED':
            title = "Workout Plan Assigned";
            message = "Coach assigned a new workout plan.";
            break;
        case 'NUTRITION_PLAN_ASSIGNED':
            title = "Nutrition Plan Assigned";
            message = "Coach assigned a new nutrition plan.";
            break;
        case 'WORKOUT_LOG_SUBMITTED':
            title = "Workout Log Submitted";
            message = "Client submitted a new workout log.";
            break;
        case 'NUTRITION_LOG_SUBMITTED':
            title = "Nutrition Log Submitted";
            message = "Client submitted today's nutrition log.";
            break;
        case 'ADHERENCE_SCORE_SUBMITTED':
            title = "Adherence Score Submitted";
            message = "Your weekly adherence score is now available.";
            break;
        default:
            title = "Notification Alert";
            message = "New activity logged by user.";
    }

    return {
        recipientId,
        senderId,
        type: selectedType,
        title,
        message,
        metadata: {},
        isRead: faker.datatype.boolean({ probability: 0.3 }) // 30% chance of being read
    };
};
