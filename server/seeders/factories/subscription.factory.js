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

export const createSubscriptionFactory = (customerId, coachId, packageDoc, paymentId = null) => {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 7);

    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + packageDoc.durationDays);

    return {
        customerId,
        coachId,
        packageId: packageDoc._id,
        paymentId,
        startDate,
        endDate,
        status: "active",
        autoRenew: false
    };
};
