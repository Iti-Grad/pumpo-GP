import { NutritionPlan } from "../models/NutritionPlan.model.js";
import { WorkoutPlan } from "../models/WorkoutPlan.model.js";
import { ApiError } from "../utils/ApiError.js";
import { inTransaction } from "../utils/transaction.js";
import { ClientService } from "./client.service.js";
import { ExerciseService } from "./exercise.service.js";

const WEEK = 7 * 24 * 60 * 60 * 1000;

/** Drafts, publishing and history, the same for both kinds of plan. */
class PlanService {
    constructor(Model, label, { isEmpty, prepare = (data) => data }) {
        Object.assign(this, { Model, label, isEmpty, prepare });
    }

    /** The draft first, then the newest version. A client never gets the coach's draft. */
    async getPlans({ customerId, status, page = 1, limit = 10, withDrafts }) {
        const filter = { status: status || { $in: withDrafts ? ["draft", "active", "archived"] : ["active", "archived"] } };
        if (!withDrafts && status === "draft") filter.status = { $in: [] };
        if (customerId) filter.customerId = customerId;
        const result = await this.Model.paginate(filter, {
            page: Number(page), limit: Number(limit), sort: { publishedAt: -1, _id: -1 }, lean: true
        });
        result.docs.sort((a, b) => (b.status === "draft") - (a.status === "draft"));
        return result;
    }

    async getPlan(id, { withDrafts }) {
        const plan = await this.Model.findById(id).lean();
        if (!plan || (plan.status === "draft" && !withDrafts)) throw new ApiError(404, `${this.label} plan not found`);
        return plan;
    }

    /** Creates the client's draft or replaces its content. Allowed in every client state. */
    async saveDraft(customerId, data) {
        await ClientService.assertClient(customerId);
        const content = await this.prepare(data);
        const save = () => this.Model.findOneAndUpdate(
            { customerId, status: "draft" }, { $set: content }, { new: true, upsert: true, runValidators: true }
        );
        return await save().catch((error) => {
            if (error.code !== 11000) throw error; // two first saves at once: the draft exists now
            return save();
        });
    }

    /**
     * @description The draft becomes the client's active plan, and the one before it goes to the history.
     * Sending it twice publishes once.
     * @returns {Promise<{plan: Object, isNew: boolean}>}
     */
    async publish(id, { weeks }) {
        const draft = await this.getPlan(id, { withDrafts: true });
        await ClientService.assertActiveClient(draft.customerId);
        return await inTransaction(async (session) => {
            const plan = await this.Model.findById(id).session(session);
            if (!plan) throw new ApiError(404, `${this.label} plan not found`);
            if (plan.status === "active") return { plan, isNew: false };
            if (plan.status !== "draft") throw new ApiError(409, "This plan is already in the history. Copy it into a new draft.");
            if (this.isEmpty(plan)) throw new ApiError(400, "This plan is still empty", [{ code: "PLAN_EMPTY" }]);

            const version = await this.#retireActive(plan.customerId, session);
            const now = new Date();
            plan.set({ status: "active", version, publishedAt: now, startDate: now, endDate: new Date(now.getTime() + weeks * WEEK) });
            await plan.save({ session });
            return { plan, isNew: true };
        });
    }

    /** Publishes a changed copy of the active plan, for an approved suggestion. Call it inside a transaction. */
    async publishChanged(activePlan, changes, session) {
        const { customerId, title, description, startDate, endDate } = activePlan;
        const version = await this.#retireActive(customerId, session);
        const [plan] = await this.Model.create([{
            customerId, title, description, startDate, endDate, ...changes, status: "active", version, publishedAt: new Date()
        }], { session });
        return plan;
    }

    /** Takes the active plan away from the client; it stays in the history. */
    async withdraw(id) {
        const plan = await this.Model.findOneAndUpdate(
            { _id: id, status: "active" }, { status: "archived", archivedAt: new Date() }, { new: true }
        );
        if (!plan) throw new ApiError(409, "Only an active plan can be withdrawn");
        return plan;
    }

    async deleteDraft(id) {
        const plan = await this.Model.findOneAndDelete({ _id: id, status: "draft" });
        if (!plan) throw new ApiError(409, "Only a draft can be deleted");
        return plan;
    }

    /** Moves the active plan to the history and returns the number for the next version. */
    async #retireActive(customerId, session) {
        await this.Model.updateOne({ customerId, status: "active" }, { status: "archived", archivedAt: new Date() }, { session });
        const latest = await this.Model.findOne({ customerId, version: { $gt: 0 } }).sort("-version").select("version").session(session).lean();
        return (latest?.version || 0) + 1;
    }
}

export const WorkoutPlanService = new PlanService(WorkoutPlan, "Workout", {
    isEmpty: (plan) => !plan.exercises.length,
    prepare: async (data) => ({ ...data, exercises: await ExerciseService.fillFromLibrary(data.exercises) })
});

export const NutritionPlanService = new PlanService(NutritionPlan, "Nutrition", {
    isEmpty: (plan) => !(plan.targetCalories > 0)
});
