import { config } from 'dotenv';
import { spawnSync } from 'child_process';
import path from 'path';

config({ path: path.resolve(process.cwd(), '.env') });
const useProd = process.env.USE_PROD_DB === 'true';
const configFile = useProd ? 'drizzle-prod.config.ts' : 'drizzle-dev.config.ts';

console.log(`Running migration with ${configFile}...`);
const result = spawnSync('npx', ['drizzle-kit', 'push', `--config=${configFile}`], { stdio: 'inherit', shell: true });
process.exit(result.status);
