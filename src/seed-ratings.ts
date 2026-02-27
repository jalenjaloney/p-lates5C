/**
 * Seeds fake dish ratings and hall visits for a specific user.
 * Run AFTER signing up at http://localhost:8081 and running seed.ts.
 *
 * Usage (by email — easiest):
 *   USER_EMAIL=epve2024@mymail.pomona.edu npx ts-node src/seed-ratings.ts
 *
 * Usage (by UUID fallback):
 *   USER_ID=<your-uuid> npx ts-node src/seed-ratings.ts
 *
 * Find your UUID: Supabase dashboard → Authentication → Users
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const userEmail = process.env.USER_EMAIL;
const userId = process.env.USER_ID;

if (!url || !serviceKey) {
  console.error('Missing EXPO_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}
if (!userEmail && !userId) {
  console.error('Missing USER_EMAIL or USER_ID. Run as:');
  console.error('  USER_EMAIL=epve2024@mymail.pomona.edu npx ts-node src/seed-ratings.ts');
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

function daysAgo(n: number): string {
  return new Date(Date.now() - n * 86400000).toISOString();
}

function dateAgo(n: number): string {
  return new Date(Date.now() - n * 86400000).toISOString().split('T')[0];
}

// ---------------------------------------------------------------------------
// 36 ratings spread across 14 days and all dining halls
// ---------------------------------------------------------------------------
const RATINGS_TO_SEED: Array<{
  name: string;
  rating: number;
  comment: string | null;
  daysBack: number;
}> = [
  // Day 0 – today
  { name: 'Grilled Chicken Breast', rating: 5, comment: 'Perfectly seasoned and juicy. Best chicken they\'ve served!', daysBack: 0 },
  { name: 'Caesar Salad',           rating: 3, comment: 'Decent, dressing was a bit heavy today.',                    daysBack: 0 },
  { name: 'Buttermilk Pancakes',    rating: 4, comment: 'Fluffy and warm, great start to the morning.',               daysBack: 0 },

  // Day 1
  { name: 'Pasta Primavera',        rating: 5, comment: 'Best pasta on campus. Perfectly al dente, great sauce.',     daysBack: 1 },
  { name: 'Beef Burger',            rating: 4, comment: null,                                                          daysBack: 1 },
  { name: 'Lentil Soup',            rating: 5, comment: 'So hearty and warm. Perfect for a cold day.',                daysBack: 1 },

  // Day 2
  { name: 'Teriyaki Salmon',        rating: 4, comment: 'Great glaze, cooked perfectly.',                             daysBack: 2 },
  { name: 'Veggie Omelette',        rating: 3, comment: 'Good but could use more seasoning.',                         daysBack: 2 },
  { name: 'Avocado Toast',          rating: 5, comment: 'Fresh avocado, great everything bagel seasoning. Always solid.', daysBack: 2 },

  // Day 3
  { name: 'Chicken Tikka Masala',   rating: 5, comment: 'Best curry on campus, no contest.',                          daysBack: 3 },
  { name: 'Falafel Bowl',           rating: 4, comment: 'Crispy and fresh. Love the tahini.',                         daysBack: 3 },
  { name: 'Mushroom Risotto',       rating: 3, comment: 'A bit underseasoned but good texture.',                      daysBack: 3 },

  // Day 4
  { name: 'Lamb Shawarma',          rating: 5, comment: 'Incredible. Would eat every day if I could.',                daysBack: 4 },
  { name: 'French Toast',           rating: 4, comment: 'Thick cut, perfectly crisp. Great syrup.',                   daysBack: 4 },
  { name: 'Tofu Stir Fry',          rating: 4, comment: 'Really good ginger-soy sauce, tofu had great texture.',      daysBack: 4 },

  // Day 5
  { name: 'Fish Tacos',             rating: 5, comment: 'The batter was so crispy. Chipotle sauce was fire.',         daysBack: 5 },
  { name: 'Scrambled Eggs',         rating: 3, comment: 'A bit overcooked today but still solid.',                    daysBack: 5 },
  { name: 'BBQ Pulled Pork',        rating: 5, comment: 'The BBQ sauce is house-made and it shows.',                  daysBack: 5 },

  // Day 6
  { name: 'Black Bean Burrito',     rating: 4, comment: 'Filling and flavorful. Good guac!',                          daysBack: 6 },
  { name: 'Greek Yogurt Parfait',   rating: 4, comment: 'Fresh fruit and great granola crunch.',                      daysBack: 6 },
  { name: 'Acai Bowl',              rating: 5, comment: 'The toppings were so fresh. Could eat this every day.',      daysBack: 6 },

  // Day 7
  { name: 'Grilled Halibut',        rating: 5, comment: 'Perfectly cooked, lemon butter was incredible.',             daysBack: 7 },
  { name: 'Caprese Panini',         rating: 4, comment: 'Fresh mozzarella and good ciabatta. Solid lunch.',           daysBack: 7 },
  { name: 'Waffles',                rating: 5, comment: 'Crispy outside, fluffy inside. Top tier waffle.',            daysBack: 7 },

  // Day 8
  { name: 'Turkey Club Sandwich',   rating: 3, comment: 'Bread was a little stale but the filling was good.',         daysBack: 8 },
  { name: 'Grilled Chicken Breast', rating: 4, comment: 'Consistently good. Reliable protein.',                       daysBack: 8 },
  { name: 'Lentil Soup',            rating: 4, comment: 'Warming and filling. Good cumin flavor.',                    daysBack: 8 },

  // Day 9
  { name: 'Pasta Primavera',        rating: 4, comment: 'Veggies were fresh and the sauce was light.',                daysBack: 9 },
  { name: 'Falafel Bowl',           rating: 5, comment: 'The falafel was extra crispy today!',                        daysBack: 9 },
  { name: 'Caesar Salad',           rating: 4, comment: 'Good croutons, fresh romaine. Better than last time.',       daysBack: 9 },

  // Day 10
  { name: 'Beef Burger',            rating: 5, comment: 'Perfectly cooked medium, great brioche bun.',                daysBack: 10 },
  { name: 'Chicken Tikka Masala',   rating: 4, comment: 'Rich curry, great with the basmati rice.',                   daysBack: 10 },

  // Day 12
  { name: 'Mushroom Risotto',       rating: 4, comment: 'Better than last time — much more seasoned.',                daysBack: 12 },
  { name: 'Scrambled Eggs',         rating: 4, comment: 'Just right today. Chives were a nice touch.',                daysBack: 12 },

  // Day 14
  { name: 'Lamb Shawarma',          rating: 4, comment: 'Always reliable. Great garlic sauce.',                       daysBack: 14 },
  { name: 'Teriyaki Salmon',        rating: 5, comment: 'The fish was so fresh today. Perfect glaze ratio.',          daysBack: 14 },
];

// ---------------------------------------------------------------------------
// 33 hall visits spread across 14 days
// ---------------------------------------------------------------------------
const VISITS_TO_SEED: Array<{
  hallName: string;
  meal: 'breakfast' | 'lunch' | 'dinner' | 'late_night';
  daysBack: number;
}> = [
  { hallName: 'Frary',     meal: 'breakfast', daysBack: 0  },
  { hallName: 'Frank',     meal: 'lunch',     daysBack: 0  },
  { hallName: 'Collins',   meal: 'dinner',    daysBack: 1  },
  { hallName: 'Frank',     meal: 'breakfast', daysBack: 1  },
  { hallName: 'Malott',    meal: 'dinner',    daysBack: 1  },
  { hallName: 'Hoch',      meal: 'dinner',    daysBack: 2  },
  { hallName: 'Frary',     meal: 'breakfast', daysBack: 2  },
  { hallName: 'Frank',     meal: 'lunch',     daysBack: 2  },
  { hallName: 'Malott',    meal: 'dinner',    daysBack: 3  },
  { hallName: 'Collins',   meal: 'dinner',    daysBack: 3  },
  { hallName: 'McConnell', meal: 'lunch',     daysBack: 3  },
  { hallName: 'Oldenborg', meal: 'dinner',    daysBack: 4  },
  { hallName: 'Frank',     meal: 'breakfast', daysBack: 4  },
  { hallName: 'Hoch',      meal: 'lunch',     daysBack: 4  },
  { hallName: 'Frank',     meal: 'lunch',     daysBack: 5  },
  { hallName: 'Oldenborg', meal: 'dinner',    daysBack: 5  },
  { hallName: 'Frary',     meal: 'breakfast', daysBack: 5  },
  { hallName: 'McConnell', meal: 'dinner',    daysBack: 6  },
  { hallName: 'Frank',     meal: 'breakfast', daysBack: 6  },
  { hallName: 'McConnell', meal: 'breakfast', daysBack: 6  },
  { hallName: 'Collins',   meal: 'dinner',    daysBack: 7  },
  { hallName: 'Malott',    meal: 'breakfast', daysBack: 7  },
  { hallName: 'Frary',     meal: 'lunch',     daysBack: 7  },
  { hallName: 'Frank',     meal: 'lunch',     daysBack: 8  },
  { hallName: 'Frary',     meal: 'dinner',    daysBack: 8  },
  { hallName: 'Hoch',      meal: 'dinner',    daysBack: 9  },
  { hallName: 'Collins',   meal: 'lunch',     daysBack: 9  },
  { hallName: 'Frank',     meal: 'dinner',    daysBack: 10 },
  { hallName: 'Malott',    meal: 'dinner',    daysBack: 10 },
  { hallName: 'McConnell', meal: 'dinner',    daysBack: 12 },
  { hallName: 'Frary',     meal: 'breakfast', daysBack: 12 },
  { hallName: 'Collins',   meal: 'dinner',    daysBack: 14 },
  { hallName: 'Hoch',      meal: 'dinner',    daysBack: 14 },
];

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------
async function seedRatings() {
  // Resolve user ID — look up by email if provided
  let resolvedUserId = userId;

  if (!resolvedUserId && userEmail) {
    console.log(`Looking up user by email: ${userEmail}...`);
    const { data: { users }, error } = await supabase.auth.admin.listUsers();
    if (error) { console.error('Could not list users:', error.message); process.exit(1); }
    const found = users.find((u) => u.email === userEmail);
    if (!found) {
      console.error(`No user found with email: ${userEmail}`);
      console.error('Make sure you have signed up at http://localhost:8081 first.');
      process.exit(1);
    }
    resolvedUserId = found.id;
    console.log(`Found user ID: ${resolvedUserId}\n`);
  }

  console.log(`🌱 Seeding ratings and visits for user ${resolvedUserId}...\n`);

  // Fetch all dishes with their hall info
  const { data: dishes, error: dishErr } = await supabase
    .from('dishes')
    .select('id, name, hall_id, halls(name, campus)');
  if (dishErr || !dishes?.length) {
    console.error('Could not fetch dishes. Did you run seed.ts first?', dishErr?.message);
    process.exit(1);
  }

  // Fetch halls for visit records
  const { data: halls } = await supabase.from('halls').select('id, name');
  const hallMap: Record<string, number> = {};
  for (const h of halls || []) hallMap[h.name] = h.id;

  // Build ratings rows
  const ratingRows: any[] = [];
  for (const r of RATINGS_TO_SEED) {
    const dish = dishes.find((d: any) => d.name === r.name);
    if (!dish) { console.warn(`  Dish not found: ${r.name}`); continue; }
    ratingRows.push({
      dish_id:      dish.id,
      user_id:      resolvedUserId,
      rater_handle: '@epve2024',
      rating:       r.rating,
      comment:      r.comment,
      image_url:    null,
      created_at:   daysAgo(r.daysBack),
    });
  }

  const { error: ratingErr } = await supabase
    .from('dish_ratings')
    .upsert(ratingRows, { onConflict: 'dish_id,user_id' });
  if (ratingErr) { console.error('Ratings error:', ratingErr.message); }
  else console.log(`✓ ${ratingRows.length} dish ratings`);

  // Build hall visits
  const visitRows = VISITS_TO_SEED
    .map((v) => ({
      user_id:    resolvedUserId,
      hall_id:    hallMap[v.hallName],
      meal:       v.meal,
      visit_date: dateAgo(v.daysBack),
      visited_at: daysAgo(v.daysBack),
    }))
    .filter((v) => v.hall_id != null);

  const { error: visitErr } = await supabase
    .from('hall_visits')
    .upsert(visitRows, { onConflict: 'user_id,hall_id,meal,visit_date', ignoreDuplicates: true });
  if (visitErr) { console.error('Visits error:', visitErr.message); }
  else console.log(`✓ ${visitRows.length} hall visits`);

  console.log('\n✅ Done! Reload http://localhost:8081 and check the profile and dish pages.\n');
}

seedRatings().catch(console.error);
