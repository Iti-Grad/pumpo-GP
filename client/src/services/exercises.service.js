import API from './api';

export const fetchExercisesService = () => API.get('/coach/exercises').then((res) => res.data.data);
export const addStarterExercisesService = () => API.post('/coach/exercises/starter').then((res) => res.data.data);
export const saveExerciseService = ({ _id, ...exercise }) =>
  (_id ? API.patch(`/coach/exercises/${_id}`, exercise) : API.post('/coach/exercises', exercise)).then((res) => res.data.data);
