import { attachDatabasePool } from "@vercel/functions";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// Close idle connections before Vercel suspends the function.
attachDatabasePool(pool);

export const db = drizzle(pool, { schema });
