import fs from 'node:fs';
import path from 'node:path';
import { LocalJsonDatabaseAdapter } from '../../apps/server/src/database/adapter';

function seed() {
  const dataDir =
    process.env.LOCAL_DB_DIR ||
    path.resolve(process.cwd(), 'apps/server/.data');
  process.env.LOCAL_DB_DIR = dataDir;

  // Remove old monolithic organic-db.json if present
  const legacyFile = path.join(dataDir, 'organic-db.json');
  if (fs.existsSync(legacyFile)) {
    fs.unlinkSync(legacyFile);
  }

  const adapter = new LocalJsonDatabaseAdapter();
  const counts = adapter.resetWithSeed();
  console.log(
    `Local per-item JSON database seeded in ${dataDir}: ${counts.reactions} reaction files, ${counts.reagents} reagent files, ${counts.mechanisms} mechanisms, ${counts.conversions} conversions, ${counts.questions} questions.`
  );
}

seed();
