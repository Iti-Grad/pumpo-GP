import { Exercise } from "../models/Exercise.model.js";
import { STARTER_EXERCISES } from "../data/starterExercises.js";
import { ApiError } from "../utils/ApiError.js";

const refuseDuplicate = (error) => {
    if (error.code !== 11000) throw error;
    throw new ApiError(409, "This exercise is already in your library", [{ code: "EXERCISE_EXISTS" }]);
};

/** The coach's exercise library. Exercises are archived, not deleted: plans and logs still name them. */
class ExerciseService {
    static async getAll() {
        return await Exercise.find().sort("name").collation({ locale: "en", strength: 2 });
    }

    static async create(data) {
        return await Exercise.create(data).catch(refuseDuplicate);
    }

    static async update(id, data) {
        const exercise = await Exercise.findByIdAndUpdate(id, { $set: data }, { new: true, runValidators: true }).catch(refuseDuplicate);
        if (!exercise) throw new ApiError(404, "Exercise not found");
        return exercise;
    }

    /** Adds the common exercises that the library does not have yet, archived ones included. */
    static async addStarterSet() {
        const names = new Set((await Exercise.find().select("name").lean()).map((e) => e.name.toLowerCase()));
        const missing = STARTER_EXERCISES.filter(([name]) => !names.has(name.toLowerCase()));
        await Exercise.insertMany(
            missing.map(([name, nameAr, muscleGroup, category]) => ({ name, nameAr, muscleGroup, category })),
            { ordered: false }
        ).catch((error) => { if (error.code !== 11000) throw error; }); // added by a second tap meanwhile
        return await ExerciseService.getAll();
    }

    /** Puts the library's current names and links into a plan's exercises. */
    static async fillFromLibrary(exercises) {
        const ids = exercises.map((e) => e.exerciseId).filter(Boolean);
        if (!ids.length) return exercises;
        const library = new Map((await Exercise.find({ _id: { $in: ids } }).lean()).map((e) => [e._id.toString(), e]));
        return exercises.map(({ exerciseId, ...exercise }) => {
            const known = library.get(exerciseId?.toString());
            if (!known) return exercise;
            return { ...exercise, exerciseId: known._id, exerciseName: known.name, nameAr: known.nameAr, mediaUrl: known.mediaUrl };
        });
    }
}

export { ExerciseService };
