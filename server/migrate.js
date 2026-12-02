import mongoose from 'mongoose';
import { connectDB } from './src/config/db.js';
import { migrateLegacyData } from './src/seed/migrate.js';
import { updateDepartmentPhotos } from './src/seed/updateDepartmentPhotos.js';

try {
  await connectDB();
  await Promise.all(Object.values(mongoose.models).map(model => model.init()));
  console.log(JSON.stringify(await migrateLegacyData(), null, 2));
  console.log(JSON.stringify({ departmentPhotos: await updateDepartmentPhotos() }));
} catch (error) {
  console.error(JSON.stringify({ event: 'migration_failed', type: error.name, code: error.code }));
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
