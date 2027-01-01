export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

let lastKey = 0;
/** A key for React and for dragging; it is never sent to the server */
export const newKey = () => `k${++lastKey}`;

const text = (value) => (value == null ? '' : String(value));
const number = (value) => (value === '' || value == null ? null : Number(value));

/** A workout plan's exercises grouped by day, in the order of the week */
export const groupByDay = (exercises = []) =>
  DAYS.concat(null)
    .map((day) => ({ day, exercises: exercises.filter((e) => (DAYS.includes(e.day) ? e.day : null) === day) }))
    .filter((group) => group.exercises.length);

export const newExercise = (exercise) => ({
  key: newKey(), exerciseId: exercise._id, exerciseName: exercise.name, nameAr: exercise.nameAr,
  sets: '3', reps: '10', targetWeight: '', rpe: '', notes: '',
});

export const workoutForm = {
  fromPlan: (plan) => ({
    title: text(plan?.title),
    description: text(plan?.description),
    days: groupByDay(plan?.exercises).map(({ day, exercises }) => ({
      key: newKey(),
      day: day ?? 'Monday',
      exercises: exercises.map((e) => ({
        key: newKey(), exerciseId: e.exerciseId, exerciseName: e.exerciseName, nameAr: e.nameAr,
        sets: text(e.sets), reps: text(e.reps), targetWeight: text(e.targetWeight), rpe: text(e.rpe), notes: text(e.notes),
      })),
    })),
  }),
  toPlan: (form) => ({
    title: form.title,
    description: form.description,
    exercises: form.days.flatMap(({ day, exercises }) => exercises.map((e) => ({
      exerciseId: e.exerciseId ?? null,
      exerciseName: e.exerciseName,
      day,
      sets: number(e.sets),
      reps: e.reps,
      targetWeight: number(e.targetWeight),
      rpe: number(e.rpe),
      notes: e.notes,
    }))),
  }),
  isEmpty: (form) => !form.days.some((d) => d.exercises.length),
};

export const TARGETS = ['targetCalories', 'targetProtein', 'targetCarbs', 'targetFats', 'targetWater'];
export const MEAL_NUMBERS = ['calories', 'protein', 'carbs', 'fat'];
const numbers = (keys, source, convert) => Object.fromEntries(keys.map((key) => [key, convert(source?.[key])]));

export const newMeal = (meal) => ({
  key: newKey(), mealName: text(meal?.mealName), time: text(meal?.time), foods: (meal?.foods ?? []).join('\n'), ...numbers(MEAL_NUMBERS, meal, text),
});

export const nutritionForm = {
  fromPlan: (plan) => ({
    title: text(plan?.title),
    description: text(plan?.description),
    ...numbers(TARGETS, plan, text),
    meals: (plan?.meals ?? []).map(newMeal),
  }),
  toPlan: (form) => ({
    title: form.title,
    description: form.description,
    ...numbers(TARGETS, form, number),
    meals: form.meals.map((meal, i) => ({
      mealName: meal.mealName.trim() || `#${i + 1}`,
      time: meal.time,
      foods: meal.foods.split('\n').map((food) => food.trim()).filter(Boolean),
      ...numbers(MEAL_NUMBERS, meal, number),
    })),
  }),
  isEmpty: (form) => !(Number(form.targetCalories) > 0),
};
