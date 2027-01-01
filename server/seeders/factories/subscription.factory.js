export const createSubscriptionPackageFactory = (index = 0) => {
    const plans = [
        {
            title: "Starter Plan",
            description: "A lightweight coaching package for consistent progress.",
            price: 600,
            durationDays: 30
        },
        {
            title: "Premium Plan",
            description: "Full coaching support with weekly check-ins.",
            price: 1100,
            durationDays: 60
        },
        {
            title: "Elite Plan",
            description: "Advanced coaching with premium analytics and support.",
            price: 1500,
            durationDays: 90
        }
    ];

    const plan = plans[index % plans.length];

    return {
        title: plan.title,
        description: plan.description,
        price: plan.price,
        durationDays: plan.durationDays,
        isActive: true
    };
};

export const createSubscriptionFactory = (payment, { ended = false } = {}) => ({
    customerId: payment.userId,
    startDate: payment.periodStart,
    endDate: payment.periodEnd,
    packageTitle: payment.packageTitle,
    lastReminder: ended ? "ended" : null
});
