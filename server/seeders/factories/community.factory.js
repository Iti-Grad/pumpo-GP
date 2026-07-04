import { faker } from "@faker-js/faker";

const POST_CONTENTS = [
    "Just hit a new personal record on squats today. Hard work pays off.",
    "Finished a 5K run this morning before sunrise. Best way to start the day.",
    "Four weeks in and already seeing real changes. Consistency is everything.",
    "Rest day done right — stretching, meal prep, and hydration. Recovery matters.",
    "Nailed every set of the push/pull/legs program this week. Feeling strong.",
    "Nutrition is finally dialed in. Hitting my macros consistently for 10 days straight.",
    "Morning workout complete. Nothing beats that post-workout feeling.",
    "Reached my 90-day check-in milestone. Progress photos are looking great.",
    "Tried a new protein recipe today — high protein banana oat pancakes. Recommend.",
    "Deadlift session went perfectly. Added 10kg to my max this month.",
    "Weekly check-in submitted. Mood and energy levels are the best they have been.",
    "Cardio finisher after legs: 15 minutes on the stairmaster. Legs are cooked.",
    "Sleep, hydration, and training all on point this week. Triple win.",
    "Coach feedback was really motivating this week. Grateful for the guidance.",
    "Hit a bodyweight milestone today. Hard to believe where I started.",
];

const COMMENT_CONTENTS = [
    "Keep it up! You are doing amazing.",
    "That is huge progress. Well done.",
    "Consistency really does pay off. Inspiring.",
    "Love to see this. Keep pushing!",
    "Great work! This motivates me too.",
    "You are crushing it. Do not stop.",
    "This is the mindset. Respect.",
    "The results speak for themselves.",
    "Your discipline is unreal. Congrats.",
    "Same energy tomorrow. Let us go.",
];

/**
 * Creates a community post for a given userId.
 * @param {ObjectId} userId
 * @param {ObjectId[]} likerIds - list of userIds who liked the post
 */
export const createPostFactory = (userId, likerIds = []) => {
    return {
        userId,
        content: faker.helpers.arrayElement(POST_CONTENTS),
        imageUrl: null,
        likes: likerIds,
        visibility: faker.helpers.weightedArrayElement([
            { weight: 8, value: "public" },
            { weight: 2, value: "private" }
        ])
    };
};

/**
 * Creates a comment on a post.
 * @param {ObjectId} postId
 * @param {ObjectId} userId
 */
export const createCommentFactory = (postId, userId) => {
    return {
        postId,
        userId,
        content: faker.helpers.arrayElement(COMMENT_CONTENTS)
    };
};

/**
 * Creates a connection between two users.
 * @param {ObjectId} requesterId
 * @param {ObjectId} receiverId
 * @param {"pending"|"accepted"} status
 */
export const createConnectionFactory = (requesterId, receiverId, status = "accepted") => {
    return {
        requesterId,
        receiverId,
        status
    };
};
