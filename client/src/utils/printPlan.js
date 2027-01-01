import { html } from './escapeHtml';
import { groupByDay, MEAL_NUMBERS, TARGETS } from './planForms';

const workoutBody = (plan, t, lang) => groupByDay(plan.exercises).map(({ day, exercises }) => html`
  <section><h2>${t(`plans.days.${day ?? 'any'}`)}</h2>
  <table><tr>${['exercise', 'sets', 'reps', 'weight', 'rpe', 'notes'].map((key) => html`<th>${t(`plans.${key}`)}</th>`)}</tr>
  ${exercises.map((e) => html`<tr><td>${(lang === 'ar' && e.nameAr) || e.exerciseName}</td><td>${e.sets}</td><td dir="ltr">${e.reps}</td><td>${e.targetWeight}</td><td>${e.rpe}</td><td>${e.notes}</td></tr>`)}
  </table></section>`);

const nutritionBody = (plan, t) => html`
  <p>${TARGETS.filter((key) => plan[key] != null).map((key) => html`<b>${t(`plans.${key}`)}:</b> ${t(`plans.unit_${key}`, { value: plan[key] })} &nbsp; `)}</p>
  ${plan.meals.map((meal) => html`
    <section><h2>${meal.mealName} ${meal.time ? html`<small>${meal.time}</small>` : ''}</h2>
    <ul>${meal.foods.map((food) => html`<li>${food}</li>`)}</ul>
    <p>${MEAL_NUMBERS.filter((key) => meal[key]).map((key) => `${t(`plans.${key}`)}: ${meal[key]}`).join(' · ')}</p></section>`)}`;

/** Opens a clean page with the plan and the browser's print window, where it can also be saved as a PDF. */
export const printPlan = ({ type, plan, clientName, t, lang }) => {
  const title = plan.title || t(`plans.default_title_${type}`);
  const page = html`<!DOCTYPE html><html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}"><head><meta charset="UTF-8"><title>${title} - ${clientName}</title>
<style>
  body { font-family: Arial, Helvetica, sans-serif; color: #111; font-size: 13px; padding: 24px; }
  h1 { margin: 0 0 4px; } h2 { font-size: 16px; border-bottom: 2px solid #111; padding-bottom: 4px; } small { font-weight: normal; }
  section { break-inside: avoid; margin-top: 20px; } table { width: 100%; border-collapse: collapse; }
  th, td { text-align: start; padding: 6px; border-bottom: 1px solid #ddd; } .text { white-space: pre-line; }
</style></head><body><h1>${title}</h1><p>${clientName}</p><p class="text">${plan.description}</p>
${type === 'workout' ? workoutBody(plan, t, lang) : nutritionBody(plan, t)}</body></html>`;

  const win = window.open('', '_blank', 'width=860,height=700');
  if (!win) return false; // the browser blocked the window
  win.document.write(page.__html);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 400);
  return true;
};
