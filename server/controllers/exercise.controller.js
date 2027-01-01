import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { ExerciseService } from "../services/exercise.service.js";

export const getExercises = asyncHandler(async (req, res) =>
    res.status(200).json(new ApiResponse(200, await ExerciseService.getAll(), "Success")));

export const createExercise = asyncHandler(async (req, res) =>
    res.status(201).json(new ApiResponse(201, await ExerciseService.create(req.body), "Exercise added")));

export const updateExercise = asyncHandler(async (req, res) =>
    res.status(200).json(new ApiResponse(200, await ExerciseService.update(req.params.id, req.body), "Exercise updated")));

export const addStarterExercises = asyncHandler(async (req, res) =>
    res.status(200).json(new ApiResponse(200, await ExerciseService.addStarterSet(), "Exercises added")));
