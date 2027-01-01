import { useState } from 'react';
import { Box, Skeleton, Typography } from '@mui/material';
import { DndContext, DragOverlay, PointerSensor, pointerWithin, rectIntersection, useSensor, useSensors } from '@dnd-kit/core';
import toast from 'react-hot-toast';
import { useLanguage } from '../../context/LanguageContext';
import usePlanEditor from '../../hooks/usePlanEditor';
import { DAYS, newExercise, newKey, workoutForm } from '../../utils/planForms';
import { printPlan } from '../../utils/printPlan';
import ExerciseLibrary from '../../components/coach-dashboard/workouts/ExerciseLibrary';
import WorkoutPlanner from '../../components/coach-dashboard/workouts/WorkoutPlanner';
import PlanPage from '../../components/plans/PlanPage';
import PlanToolbar from '../../components/plans/PlanToolbar';
import EmptyState from '../../components/ui/EmptyState';

// The pointer decides where an exercise lands; between two cards, the nearest one
const collision = (args) => {
  const within = pointerWithin(args);
  return within.length ? within : rectIntersection(args);
};

const addDay = (days) => {
  const day = DAYS.find((d) => !days.some((used) => used.day === d));
  return day ? [...days, { key: newKey(), day, exercises: [] }] : days;
};

function WorkoutEditor({ client }) {
  const { t, lang } = useLanguage();
  const editor = usePlanEditor('workout', client._id, workoutForm);
  const { form, edit, loadFailed } = editor;
  const [dragged, setDragged] = useState(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  if (loadFailed) return <EmptyState title={t('plans.load_failed')} />;
  if (!form) return <Skeleton variant="rounded" height={420} />;

  const changeDay = (key, change) => edit(({ days }) => ({ days: days.map((d) => (d.key === key ? { ...d, ...change } : d)) }));
  const addExercise = (exercise, dayKey) => edit((f) => {
    const days = f.days.length ? f.days : addDay([]);
    const target = dayKey ?? days[0].key;
    return { days: days.map((d) => (d.key === target ? { ...d, exercises: [...d.exercises, newExercise(exercise)] } : d)) };
  });

  const handleDragEnd = ({ active, over }) => {
    setDragged(null);
    if (!over || over.id === active.id) return;
    const { exercise } = active.data.current;
    const { dayKey } = over.data.current;
    if (exercise) { addExercise(exercise, dayKey); return; }
    edit(({ days }) => {
      const moved = days.flatMap((d) => d.exercises).find((e) => e.key === active.id);
      const before = days.find((d) => d.key === dayKey).exercises;
      const overIndex = before.findIndex((e) => e.key === over.id); // -1: dropped on the day itself
      return {
        days: days.map((d) => {
          const exercises = d.exercises.filter((e) => e.key !== active.id);
          if (d.key === dayKey) exercises.splice(overIndex === -1 ? exercises.length : overIndex, 0, moved);
          return { ...d, exercises };
        }),
      };
    });
  };

  const handlePrint = () => {
    const plan = workoutForm.toPlan(form);
    // the Arabic names are only in the form
    const names = new Map(form.days.flatMap((d) => d.exercises).map((e) => [e.exerciseName, e.nameAr]));
    plan.exercises = plan.exercises.map((e) => ({ ...e, nameAr: names.get(e.exerciseName) }));
    if (!printPlan({ type: 'workout', plan, clientName: client.profile?.fullName || client.username, t, lang })) toast.error(t('plans.popup_blocked'));
  };

  return (
    <DndContext sensors={sensors} collisionDetection={collision} onDragStart={({ active }) => setDragged(active.data.current.exercise ?? null)} onDragEnd={handleDragEnd} onDragCancel={() => setDragged(null)}>
      <PlanToolbar type="workout" client={client} editor={editor} isEmpty={workoutForm.isEmpty(form)} onPrint={handlePrint} />
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: '300px minmax(0, 1fr)' }, gap: 2 }}>
        <ExerciseLibrary days={form.days} onAdd={addExercise} />
        <WorkoutPlanner
          days={form.days}
          onChangeDay={changeDay}
          onRemoveDay={(key) => edit(({ days }) => ({ days: days.filter((d) => d.key !== key) }))}
          onAddDay={() => edit(({ days }) => ({ days: addDay(days) }))}
        />
      </Box>
      <DragOverlay>
        {dragged && (
          <Box sx={{ p: 1.5, borderRadius: 2, border: '1px solid', borderColor: 'primary.main', bgcolor: 'background.paper' }}>
            <Typography sx={{ fontWeight: 800, fontSize: '0.82rem' }}>{(lang === 'ar' && dragged.nameAr) || dragged.name}</Typography>
          </Box>
        )}
      </DragOverlay>
    </DndContext>
  );
}

export default function Workouts() {
  return <PlanPage type="workout" Editor={WorkoutEditor} />;
}
