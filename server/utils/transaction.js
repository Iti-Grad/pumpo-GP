import mongoose from "mongoose";
import { ApiError } from "./ApiError.js";

/** Everything inside is saved together or not at all. It may run again if two requests collide. */
export const inTransaction = async (work) => {
    try {
        return await mongoose.connection.transaction(work);
    } catch (error) {
        if (error.code === 20) { // a database that is not a replica set
            throw new ApiError(503, "The database cannot save this safely: it must run as a replica set. See server/.env.example.");
        }
        throw error;
    }
};
