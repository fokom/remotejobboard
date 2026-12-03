import 'dotenv/config';
import { initializeSchema, seedDefaultAdmin } from '../lib/db';

async function main() {
  try {
    console.log('Initializing database schema...');
    await initializeSchema();
    console.log('Seeding default admin...');
    await seedDefaultAdmin();
    console.log('Database initialization complete!');
  } catch (error) {
    console.error('Database initialization failed:', error);
    process.exit(1);
  }
}

main();