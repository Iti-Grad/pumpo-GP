import { test } from 'node:test';
import assert from 'node:assert/strict';
import { nutritionForm, workoutForm } from './planForms.js';

test('a workout plan keeps every value and its days through the form', () => {
  const exercise = { exerciseId: 'a', exerciseName: 'Squat', sets: 3, reps: '8-10', targetWeight: 0, rpe: 7.5, notes: 'Slow' };
  const plan = { title: 'Strength', description: 'Rest well', exercises: [{ ...exercise, day: 'Friday' }, { ...exercise, day: 'Monday', rpe: null }] };
  const { exercises, ...rest } = workoutForm.toPlan(workoutForm.fromPlan(plan));
  assert.deepEqual(rest, { title: 'Strength', description: 'Rest well' });
  assert.deepEqual(exercises, [plan.exercises[1], plan.exercises[0]], 'in the order of the week');
});

test('a nutrition plan keeps its macros, and empty targets stay empty', () => {
  const plan = { title: 'Cut', description: '', targetCalories: 2000, meals: [{ mealName: 'Lunch', time: '14:00', foods: ['Rice', 'Chicken'], calories: 600, protein: 40, carbs: 50, fat: 0 }] };
  const result = nutritionForm.toPlan(nutritionForm.fromPlan(plan));
  assert.deepEqual(result.meals, plan.meals);
  assert.equal(result.targetCalories, 2000);
  assert.equal(result.targetProtein, null);
});
