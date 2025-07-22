import { db } from "./db";
import { sql } from "drizzle-orm";

async function migrateWorkoutDays() {
  try {
    console.log('Starting workout days migration...');
    
    // First, create the new workout_days table
    await db.execute(sql`
      CREATE TABLE IF NOT EXISTS workout_days (
        id SERIAL PRIMARY KEY,
        workout_id INTEGER NOT NULL,
        day INTEGER NOT NULL,
        created_at TIMESTAMP DEFAULT NOW() NOT NULL
      )
    `);
    
    // Get all existing workouts with their day assignments
    const existingWorkouts = await db.execute(sql`
      SELECT id, day FROM workouts WHERE day IS NOT NULL
    `);
    
    console.log(`Found ${existingWorkouts.length} workouts to migrate`);
    
    // Insert workout-day assignments into the new table
    for (const workout of existingWorkouts) {
      await db.execute(sql`
        INSERT INTO workout_days (workout_id, day)
        VALUES (${workout.id}, ${workout.day})
        ON CONFLICT DO NOTHING
      `);
    }
    
    // Now we can safely remove the day column from workouts table
    await db.execute(sql`ALTER TABLE workouts DROP COLUMN IF EXISTS day`);
    
    console.log('Migration completed successfully!');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
}

// Run migration if called directly
if (require.main === module) {
  migrateWorkoutDays()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

export { migrateWorkoutDays };