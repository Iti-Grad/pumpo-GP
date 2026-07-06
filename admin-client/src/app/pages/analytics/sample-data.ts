import { AiAnalysis, AnalysisStats } from '../../core/models/admin.models';

/**
 * Shown only when the real /admin/analyses endpoints fail to load (e.g. backend
 * unreachable) — so the page still demonstrates its layout instead of going blank.
 * Always paired with a visible "sample data" banner; never silently swapped in.
 */
export const SAMPLE_ANALYSIS_STATS: AnalysisStats = {
  totalAnalyses: 128,
  averageAdherence: 76.4,
  riskBreakdown: { low: 88, medium: 30, high: 10 },
};

export const SAMPLE_ANALYSES: AiAnalysis[] = [
  {
    _id: 'sample-1',
    checkInId: 'sample-checkin-1',
    userId: 'sample-user-1',
    customer: { _id: 'sample-user-1', fullName: 'Sample Customer A', email: 'sample.a@example.com' },
    workoutAdherence: 92,
    nutritionAdherence: 88,
    adherenceScore: 90,
    summary: 'Sample summary: consistently strong adherence across workout and nutrition targets this period.',
    strengths: ['Completed all scheduled workouts', 'Logged meals every day'],
    weaknesses: ['Protein intake slightly below target on weekends'],
    recommendations: [
      {
        category: 'nutrition',
        title: 'Increase weekend protein intake',
        reason: 'Protein averaged 15% below target on Saturday/Sunday.',
        action: 'Add a post-workout protein shake on weekend training days.',
        priority: 'medium',
      },
    ],
    workoutAdjustment: 'No change needed — keep current split.',
    nutritionAdjustment: 'Add 20g protein on weekend days.',
    riskLevel: 'low',
    generatedAt: new Date(Date.now() - 2 * 86400000).toISOString(),
  },
  {
    _id: 'sample-2',
    checkInId: 'sample-checkin-2',
    userId: 'sample-user-2',
    customer: { _id: 'sample-user-2', fullName: 'Sample Customer B', email: 'sample.b@example.com' },
    workoutAdherence: 58,
    nutritionAdherence: 64,
    adherenceScore: 61,
    summary: 'Sample summary: adherence has dipped over the last two weeks, particularly on workout completion.',
    strengths: ['Nutrition logging remains consistent'],
    weaknesses: ['Missed 3 of 6 scheduled workouts', 'Reported low energy levels'],
    recommendations: [
      {
        category: 'workout',
        title: 'Reduce session count temporarily',
        reason: 'Two consecutive weeks of missed sessions suggest overload or burnout.',
        action: 'Drop to 4 sessions/week for 2 weeks, then reassess.',
        priority: 'high',
      },
      {
        category: 'recovery',
        title: 'Prioritize sleep',
        reason: 'Self-reported energy levels trending down.',
        action: 'Target 7.5+ hours nightly; check in again at next review.',
        priority: 'medium',
      },
    ],
    workoutAdjustment: 'Reduce weekly session count from 6 to 4.',
    nutritionAdjustment: undefined,
    riskLevel: 'medium',
    generatedAt: new Date(Date.now() - 5 * 86400000).toISOString(),
  },
  {
    _id: 'sample-3',
    checkInId: 'sample-checkin-3',
    userId: 'sample-user-3',
    customer: { _id: 'sample-user-3', fullName: 'Sample Customer C', email: 'sample.c@example.com' },
    workoutAdherence: 22,
    nutritionAdherence: 30,
    adherenceScore: 26,
    summary: 'Sample summary: adherence has dropped sharply — customer appears at risk of disengaging.',
    strengths: [],
    weaknesses: ['Missed 5 of 6 scheduled workouts', 'No nutrition logs in 10 days', 'No coach check-in response'],
    recommendations: [
      {
        category: 'lifestyle',
        title: 'Schedule a re-engagement call',
        reason: 'No logged activity in over a week and no response to check-ins.',
        action: 'Coach should reach out directly to understand barriers before the next cycle.',
        priority: 'high',
      },
    ],
    workoutAdjustment: 'Pause current plan pending re-engagement call.',
    nutritionAdjustment: 'Pause current plan pending re-engagement call.',
    riskLevel: 'high',
    generatedAt: new Date(Date.now() - 1 * 86400000).toISOString(),
  },
];
