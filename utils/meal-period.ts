export type MealPeriod = 'breakfast' | 'lunch' | 'dinner' | 'late_night';

/**
 * Infers the current meal period from the local hour.
 * Breakfast: 7am–10:59am
 * Lunch:    11am–2:59pm
 * Dinner:    3pm–8:59pm
 * Late night: all other hours
 */
export function inferMealPeriod(): MealPeriod {
  const hour = new Date().getHours();
  if (hour >= 7 && hour < 11) return 'breakfast';
  if (hour >= 11 && hour < 15) return 'lunch';
  if (hour >= 15 && hour < 21) return 'dinner';
  return 'late_night';
}

// Canonical local hour for each meal period (used for visited_at timestamps)
const MEAL_HOUR: Record<MealPeriod, number> = {
  breakfast: 9,   // 9:00 AM
  lunch: 12,      // 12:00 PM
  dinner: 18,     // 6:00 PM
  late_night: 22, // 10:00 PM
};

/**
 * Returns an ISO timestamp representing the canonical start time of the given
 * meal on today's date (local time). Used so visit records reflect the meal
 * period rather than the exact moment the review was submitted.
 */
export function mealStartTime(meal: MealPeriod): string {
  const d = new Date();
  d.setHours(MEAL_HOUR[meal], 0, 0, 0);
  return d.toISOString();
}
