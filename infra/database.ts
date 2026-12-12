import { Client, type QueryConfig } from "pg";

async function query<T extends Record<string, unknown>>(
  queryObject: string | QueryConfig,
) {
  const client = new Client({
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  });

  await client.connect();
  try {
    return await client.query<T>(queryObject);
  } finally {
    await client.end();
  }
}

const database = { query };

export default database;
