import { faker } from "@faker-js/faker";

const COACH_TYPES = [
    'WORKOUT_LOG_SUBMITTED',
    'NUTRITION_LOG_SUBMITTED',
    'CHECKIN_SUBMITTED',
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
            title = "Payment Received";
            message = `Payment of $${faker.number.int({ min: 30, max: 200 })} received successfully.`;
            break;
        case 'COACH_LINK_REQUEST':
            title = "New Coaching Request";
            message = `${faker.person.firstName()} has requested coaching from you.`;
            break;
        case 'CHECKIN_SUBMITTED':
            title = "Weekly Check-In Submitted";
            message = `${faker.person.firstName()} submitted their weekly check-in.`;
            break;
        case 'COACH_ASSIGNED':
            title = "Coach Assigned";
            message = `You have been assigned to Coach ${faker.person.firstName()}.`;
            break;
        case 'WORKOUT_PLAN_ASSIGNED':
            title = "New Workout Plan";
            message = "Your coach assigned a new workout plan. Check it out!";
            break;
        case 'NUTRITION_PLAN_ASSIGNED':
            title = "New Nutrition Plan";
            message = "Your coach assigned a new nutrition plan. Review your new macros.";
            break;
        case 'WORKOUT_LOG_SUBMITTED':
            title = "Workout Log Submitted";
            message = `${faker.person.firstName()} submitted a new workout log for review.`;
            break;
        case 'NUTRITION_LOG_SUBMITTED':
            title = "Nutrition Log Submitted";
            message = `${faker.person.firstName()} submitted today's nutrition log for review.`;
            break;
        case 'ADHERENCE_SCORE_SUBMITTED':
            title = "Adherence Score Ready";
            message = "Your weekly adherence score has been calculated and is now available.";
            break;
        default:
            title = "New Activity";
            message = "There is new activity on your account.";
    }

    return {
        recipientId,
        senderId,
        type: selectedType,
        title,
        message,
        metadata: {},
        isRead: faker.datatype.boolean({ probability: 0.35 })
    };
};
