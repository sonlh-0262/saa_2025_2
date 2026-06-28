/**
 * Reads a required environment variable, throwing a clear error if absent.
 * Shared by all three Supabase client factories (browser / server / proxy).
 */
export function getEnvVar(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required environment variable: ${name}. ` +
        `Add it to .env.local — see .env.example for required keys.`
    );
  }
  return value;
}
