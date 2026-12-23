/** Loads .env the same way the website does. Import this before anything that reads settings. */
import nextEnv from "@next/env";

nextEnv.loadEnvConfig(process.cwd());
