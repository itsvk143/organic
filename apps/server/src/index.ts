import 'dotenv/config';
import { app } from './app';
import { dbAdapter } from './database/adapter';

const PORT = Number(process.env.PORT ?? 4000);

// Ensure lightweight indexes are initialized on boot
dbAdapter.getReactionIndex();

app.listen(PORT, () => {
  console.log(`@organic/server listening on http://localhost:${PORT}`);
});
