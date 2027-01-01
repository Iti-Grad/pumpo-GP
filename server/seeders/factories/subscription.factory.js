export const createSubscriptionPackageFactory = (coachId, index = 0) => {
    const plans = [
        {
            title: "Starter Plan",
            description: "A lightweight coaching package for consistent progress.",
            price: 49,
            durationDays: 30
        },
        {
            title: "Premium Plan",
            description: "Full coaching support with weekly check-ins.",
            price: 99,
            durationDays: 60
        },
        {
            title: "Elite Plan",
            description: "Advanced coaching with premium analytics and support.",
            price: 149,
            durationDays: 90
        }
    ];

    const plan = plans[index % plans.length];

    return {
        coachId,
        title: plan.title,
        description: plan.description,
        price: plan.price,
        durationDays: plan.durationDays,
        isActive: true
    };
};

const DAY = 24 * 60 * 60 * 1000;

/** An ended subscription finished 10 days ago; a current one started 7 days ago. */
export const createSubscriptionFactory = (customerId, coachId, packageDoc, { ended = false } = {}) => {
    const length = packageDoc.durationDays * DAY;
    const startDate = new Date(ended ? Date.now() - 10 * DAY - length : Date.now() - 7 * DAY);

    return {
        customerId,
        coachId,
        packageId: packageDoc._id,
        startDate,
        endDate: new Date(startDate.getTime() + length),
        status: ended ? "expired" : "active",
        autoRenew: false
    };
};
