/**
 * Seed script for local development (dev Supabase project only).
 * Run: npx ts-node src/seed.ts
 *
 * Inserts: halls, dishes, and menu_items for today + yesterday.
 * Does NOT touch production — requires .env.local pointing to dev Supabase.
 */

import { createClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error('Missing EXPO_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

const supabase = createClient(url, serviceKey);

const today = new Date().toISOString().split('T')[0];
const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

// ---------------------------------------------------------------------------
// Data definitions
// ---------------------------------------------------------------------------

const HALLS = [
  { name: 'Frary',      campus: 'Pomona' },
  { name: 'Frank',      campus: 'Pomona' },
  { name: 'Oldenborg',  campus: 'Pomona' },
  { name: 'Hoch',       campus: 'HarveyMudd' },
  { name: 'Malott',     campus: 'Scripps' },
  { name: 'McConnell',  campus: 'Pitzer' },
  { name: 'Collins',    campus: 'CMC' },
];

// Dishes per hall: [name, description, allergens, dietary_choices, tags]
const DISHES_BY_HALL: Record<string, Array<{
  name: string;
  description: string;
  allergens: string[];
  dietary_choices: string[];
  tags: string[];
  nutrients: string;
}>> = {
  Frary: [
    {
      name: 'Buttermilk Pancakes',
      description: 'Fluffy pancakes served with maple syrup and butter.',
      allergens: ['Gluten', 'Dairy', 'Eggs'],
      dietary_choices: ['Vegetarian'],
      tags: ['Vegetarian'],
      nutrients: 'Calories (kcal): 320 | Protein (g): 8 | Carbohydrate (g): 52 | Total Lipid/Fat (g): 9',
    },
    {
      name: 'Scrambled Eggs',
      description: 'Classic scrambled eggs with chives.',
      allergens: ['Eggs', 'Dairy'],
      dietary_choices: ['Vegetarian', 'Gluten Free'],
      tags: ['Vegetarian', 'Gluten Free'],
      nutrients: 'Calories (kcal): 180 | Protein (g): 14 | Carbohydrate (g): 2 | Total Lipid/Fat (g): 13',
    },
    {
      name: 'Grilled Chicken Breast',
      description: 'Marinated grilled chicken with herbs.',
      allergens: [],
      dietary_choices: ['Gluten Free'],
      tags: ['Gluten Free', 'Poultry'],
      nutrients: 'Calories (kcal): 250 | Protein (g): 38 | Carbohydrate (g): 0 | Total Lipid/Fat (g): 10',
    },
    {
      name: 'Caesar Salad',
      description: 'Romaine lettuce, parmesan, croutons, Caesar dressing.',
      allergens: ['Gluten', 'Dairy', 'Eggs', 'Fish'],
      dietary_choices: ['Vegetarian'],
      tags: ['Vegetarian'],
      nutrients: 'Calories (kcal): 290 | Protein (g): 9 | Carbohydrate (g): 22 | Total Lipid/Fat (g): 18',
    },
    {
      name: 'Pasta Primavera',
      description: 'Penne with seasonal vegetables in a light tomato sauce.',
      allergens: ['Gluten'],
      dietary_choices: ['Vegan', 'Vegetarian'],
      tags: ['Vegan', 'Vegetarian'],
      nutrients: 'Calories (kcal): 410 | Protein (g): 13 | Carbohydrate (g): 72 | Total Lipid/Fat (g): 8',
    },
  ],
  Frank: [
    {
      name: 'Avocado Toast',
      description: 'Sourdough toast with smashed avocado, everything bagel seasoning.',
      allergens: ['Gluten'],
      dietary_choices: ['Vegan', 'Vegetarian'],
      tags: ['Vegan', 'Vegetarian'],
      nutrients: 'Calories (kcal): 340 | Protein (g): 9 | Carbohydrate (g): 38 | Total Lipid/Fat (g): 18',
    },
    {
      name: 'Beef Burger',
      description: 'Juicy beef patty on a brioche bun with lettuce, tomato, onion.',
      allergens: ['Gluten', 'Dairy'],
      dietary_choices: [],
      tags: ['Beef'],
      nutrients: 'Calories (kcal): 620 | Protein (g): 34 | Carbohydrate (g): 44 | Total Lipid/Fat (g): 32',
    },
    {
      name: 'Lentil Soup',
      description: 'Hearty lentil soup with carrots, celery, and cumin.',
      allergens: [],
      dietary_choices: ['Vegan', 'Vegetarian', 'Gluten Free'],
      tags: ['Vegan', 'Vegetarian', 'Gluten Free'],
      nutrients: 'Calories (kcal): 220 | Protein (g): 14 | Carbohydrate (g): 34 | Total Lipid/Fat (g): 3',
    },
    {
      name: 'Fish Tacos',
      description: 'Battered cod in flour tortillas with slaw and chipotle mayo.',
      allergens: ['Gluten', 'Fish', 'Dairy'],
      dietary_choices: [],
      tags: [],
      nutrients: 'Calories (kcal): 480 | Protein (g): 26 | Carbohydrate (g): 52 | Total Lipid/Fat (g): 18',
    },
  ],
  Oldenborg: [
    {
      name: 'Waffles',
      description: 'Belgian-style waffles with whipped cream and fresh berries.',
      allergens: ['Gluten', 'Dairy', 'Eggs'],
      dietary_choices: ['Vegetarian'],
      tags: ['Vegetarian'],
      nutrients: 'Calories (kcal): 460 | Protein (g): 10 | Carbohydrate (g): 68 | Total Lipid/Fat (g): 17',
    },
    {
      name: 'Tofu Stir Fry',
      description: 'Firm tofu with bok choy, snap peas, and ginger-soy sauce over rice.',
      allergens: ['Soy', 'Gluten'],
      dietary_choices: ['Vegan', 'Vegetarian'],
      tags: ['Vegan', 'Vegetarian'],
      nutrients: 'Calories (kcal): 380 | Protein (g): 18 | Carbohydrate (g): 48 | Total Lipid/Fat (g): 12',
    },
    {
      name: 'BBQ Pulled Pork',
      description: 'Slow-cooked pulled pork with house BBQ sauce on a roll.',
      allergens: ['Gluten'],
      dietary_choices: [],
      tags: ['Pork'],
      nutrients: 'Calories (kcal): 540 | Protein (g): 36 | Carbohydrate (g): 52 | Total Lipid/Fat (g): 16',
    },
  ],
  Hoch: [
    {
      name: 'Veggie Omelette',
      description: 'Three-egg omelette with bell peppers, mushrooms, and spinach.',
      allergens: ['Eggs', 'Dairy'],
      dietary_choices: ['Vegetarian', 'Gluten Free'],
      tags: ['Vegetarian', 'Gluten Free'],
      nutrients: 'Calories (kcal): 280 | Protein (g): 20 | Carbohydrate (g): 6 | Total Lipid/Fat (g): 19',
    },
    {
      name: 'Teriyaki Salmon',
      description: 'Grilled salmon fillet glazed with teriyaki sauce, served with steamed rice.',
      allergens: ['Fish', 'Soy', 'Gluten'],
      dietary_choices: ['Gluten Free'],
      tags: ['Gluten Free'],
      nutrients: 'Calories (kcal): 490 | Protein (g): 42 | Carbohydrate (g): 40 | Total Lipid/Fat (g): 16',
    },
    {
      name: 'Black Bean Burrito',
      description: 'Whole wheat tortilla with black beans, rice, salsa, and guacamole.',
      allergens: ['Gluten'],
      dietary_choices: ['Vegan', 'Vegetarian'],
      tags: ['Vegan', 'Vegetarian'],
      nutrients: 'Calories (kcal): 560 | Protein (g): 22 | Carbohydrate (g): 82 | Total Lipid/Fat (g): 14',
    },
  ],
  Malott: [
    {
      name: 'Greek Yogurt Parfait',
      description: 'Layered Greek yogurt with granola, honey, and fresh fruit.',
      allergens: ['Dairy', 'Gluten'],
      dietary_choices: ['Vegetarian'],
      tags: ['Vegetarian'],
      nutrients: 'Calories (kcal): 310 | Protein (g): 16 | Carbohydrate (g): 48 | Total Lipid/Fat (g): 6',
    },
    {
      name: 'Chicken Tikka Masala',
      description: 'Tender chicken in a rich tomato-cream curry sauce over basmati rice.',
      allergens: ['Dairy'],
      dietary_choices: ['Gluten Free'],
      tags: ['Gluten Free', 'Poultry'],
      nutrients: 'Calories (kcal): 580 | Protein (g): 40 | Carbohydrate (g): 54 | Total Lipid/Fat (g): 20',
    },
    {
      name: 'Caprese Panini',
      description: 'Fresh mozzarella, tomato, and basil pressed on ciabatta.',
      allergens: ['Gluten', 'Dairy'],
      dietary_choices: ['Vegetarian'],
      tags: ['Vegetarian'],
      nutrients: 'Calories (kcal): 420 | Protein (g): 18 | Carbohydrate (g): 46 | Total Lipid/Fat (g): 16',
    },
  ],
  McConnell: [
    {
      name: 'Acai Bowl',
      description: 'Blended acai with banana, topped with granola, coconut, and berries.',
      allergens: ['Gluten'],
      dietary_choices: ['Vegan', 'Vegetarian'],
      tags: ['Vegan', 'Vegetarian'],
      nutrients: 'Calories (kcal): 390 | Protein (g): 8 | Carbohydrate (g): 64 | Total Lipid/Fat (g): 13',
    },
    {
      name: 'Turkey Club Sandwich',
      description: 'Sliced turkey, bacon, lettuce, tomato, and Swiss on sourdough.',
      allergens: ['Gluten', 'Dairy'],
      dietary_choices: [],
      tags: ['Poultry'],
      nutrients: 'Calories (kcal): 550 | Protein (g): 38 | Carbohydrate (g): 42 | Total Lipid/Fat (g): 24',
    },
    {
      name: 'Mushroom Risotto',
      description: 'Creamy arborio rice with wild mushrooms, parmesan, and truffle oil.',
      allergens: ['Dairy'],
      dietary_choices: ['Vegetarian', 'Gluten Free'],
      tags: ['Vegetarian', 'Gluten Free'],
      nutrients: 'Calories (kcal): 480 | Protein (g): 12 | Carbohydrate (g): 64 | Total Lipid/Fat (g): 18',
    },
  ],
  Collins: [
    {
      name: 'French Toast',
      description: 'Thick-cut brioche French toast with cinnamon and powdered sugar.',
      allergens: ['Gluten', 'Dairy', 'Eggs'],
      dietary_choices: ['Vegetarian'],
      tags: ['Vegetarian'],
      nutrients: 'Calories (kcal): 490 | Protein (g): 14 | Carbohydrate (g): 68 | Total Lipid/Fat (g): 18',
    },
    {
      name: 'Lamb Shawarma',
      description: 'Spiced lamb slices in pita with hummus, pickles, and garlic sauce.',
      allergens: ['Gluten', 'Dairy'],
      dietary_choices: [],
      tags: ['Lamb'],
      nutrients: 'Calories (kcal): 610 | Protein (g): 38 | Carbohydrate (g): 52 | Total Lipid/Fat (g): 24',
    },
    {
      name: 'Falafel Bowl',
      description: 'Crispy falafel over tabbouleh with tahini and pita chips.',
      allergens: ['Gluten', 'Sesame'],
      dietary_choices: ['Vegan', 'Vegetarian'],
      tags: ['Vegan', 'Vegetarian'],
      nutrients: 'Calories (kcal): 520 | Protein (g): 18 | Carbohydrate (g): 62 | Total Lipid/Fat (g): 22',
    },
    {
      name: 'Grilled Halibut',
      description: 'Pan-seared halibut with lemon butter and roasted asparagus.',
      allergens: ['Fish', 'Dairy'],
      dietary_choices: ['Gluten Free'],
      tags: ['Gluten Free'],
      nutrients: 'Calories (kcal): 380 | Protein (g): 44 | Carbohydrate (g): 8 | Total Lipid/Fat (g): 18',
    },
  ],
};

// Which meal each dish appears in (by dish name)
const MEAL_ASSIGNMENTS: Record<string, ('breakfast' | 'lunch' | 'dinner')[]> = {
  'Buttermilk Pancakes': ['breakfast'],
  'Scrambled Eggs': ['breakfast'],
  'Grilled Chicken Breast': ['lunch', 'dinner'],
  'Caesar Salad': ['lunch', 'dinner'],
  'Pasta Primavera': ['lunch', 'dinner'],
  'Avocado Toast': ['breakfast'],
  'Beef Burger': ['lunch'],
  'Lentil Soup': ['lunch', 'dinner'],
  'Fish Tacos': ['dinner'],
  'Waffles': ['breakfast'],
  'Tofu Stir Fry': ['lunch', 'dinner'],
  'BBQ Pulled Pork': ['dinner'],
  'Veggie Omelette': ['breakfast'],
  'Teriyaki Salmon': ['dinner'],
  'Black Bean Burrito': ['lunch'],
  'Greek Yogurt Parfait': ['breakfast'],
  'Chicken Tikka Masala': ['dinner'],
  'Caprese Panini': ['lunch'],
  'Acai Bowl': ['breakfast'],
  'Turkey Club Sandwich': ['lunch'],
  'Mushroom Risotto': ['dinner'],
  'French Toast': ['breakfast'],
  'Lamb Shawarma': ['dinner'],
  'Falafel Bowl': ['lunch', 'dinner'],
  'Grilled Halibut': ['dinner'],
};

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function slugify(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

// ---------------------------------------------------------------------------
// Seed function
// ---------------------------------------------------------------------------

async function seed() {
  console.log('🌱 Seeding dev database...\n');

  // 1. Insert halls
  console.log('Inserting halls...');
  const { data: hallRows, error: hallErr } = await supabase
    .from('halls')
    .upsert(HALLS, { onConflict: 'name' })
    .select('id, name');
  if (hallErr) { console.error('Halls error:', hallErr.message); process.exit(1); }
  const hallMap: Record<string, number> = {};
  for (const h of hallRows || []) hallMap[h.name] = h.id;
  console.log(`  ✓ ${Object.keys(hallMap).length} halls`);

  // 2. Insert dishes
  console.log('Inserting dishes...');
  let totalDishes = 0;
  const dishMap: Record<string, number> = {}; // "HallName:DishName" → dish_id

  for (const [hallName, dishes] of Object.entries(DISHES_BY_HALL)) {
    const hallId = hallMap[hallName];
    if (!hallId) continue;
    const rows = dishes.map((d) => ({
      hall_id: hallId,
      name: d.name,
      slug: slugify(d.name),
      description: d.description,
      allergens: d.allergens,
      dietary_choices: d.dietary_choices,
      tags: d.tags,
      nutrients: d.nutrients,
    }));
    const { data: inserted, error: dishErr } = await supabase
      .from('dishes')
      .upsert(rows, { onConflict: 'hall_id,slug' })
      .select('id, name');
    if (dishErr) { console.error(`Dishes error (${hallName}):`, dishErr.message); continue; }
    for (const d of inserted || []) {
      dishMap[`${hallName}:${d.name}`] = d.id;
      totalDishes++;
    }
  }
  console.log(`  ✓ ${totalDishes} dishes`);

  // 3. Insert menu_items for today and yesterday
  console.log('Inserting menu items for today and yesterday...');
  const menuRows: any[] = [];

  for (const date of [today, yesterday]) {
    for (const [hallName, dishes] of Object.entries(DISHES_BY_HALL)) {
      const hallId = hallMap[hallName];
      if (!hallId) continue;
      for (const dish of dishes) {
        const dishId = dishMap[`${hallName}:${dish.name}`];
        if (!dishId) continue;
        const meals = MEAL_ASSIGNMENTS[dish.name] || ['lunch'];
        for (const meal of meals) {
          menuRows.push({
            hall_id: hallId,
            dish_id: dishId,
            date_served: date,
            meal,
            dish_name: dish.name,
            section: meal === 'breakfast' ? 'Breakfast Grill' : meal === 'lunch' ? 'Main Line' : 'Dinner Service',
            description: dish.description,
            allergens: dish.allergens,
            dietary_choices: dish.dietary_choices,
            tags: dish.tags,
            nutrients: dish.nutrients,
          });
        }
      }
    }
  }

  const { error: menuErr } = await supabase
    .from('menu_items')
    .upsert(menuRows, { onConflict: 'hall_id,dish_id,date_served,meal,section' });
  if (menuErr) { console.error('Menu items error:', menuErr.message); }
  else console.log(`  ✓ ${menuRows.length} menu item entries`);

  console.log('\n✅ Done! Static data seeded.');
  console.log('\nNext step: Sign up at http://localhost:8081, then run:');
  console.log('  USER_ID=<your-uuid> npx ts-node src/seed-ratings.ts');
  console.log('\nFind your UUID at: Supabase dashboard → Authentication → Users\n');
}

seed().catch(console.error);
