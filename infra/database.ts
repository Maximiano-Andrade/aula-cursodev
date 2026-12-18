import { Client, type ClientConfig, type QueryConfig } from "pg";

function getClientConfig(): ClientConfig {
  if (process.env.DATABASE_URL) {
    return {
      connectionString: process.env.DATABASE_URL,
      // Default to verified SSL; an explicit `sslmode` in the URL wins.
      ssl: true,
    };
  }

  return {
    host: process.env.POSTGRES_HOST,
    port: Number(process.env.POSTGRES_PORT),
    user: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
  };
}

async function query<T extends Record<string, unknown>>(
  queryObject: string | QueryConfig,
) {
  const client = new Client(getClientConfig());

  await client.connect();
  try {
    return await client.query<T>(queryObject);
  } finally {
    await client.end();
  }
}

const database = { query };

export default database;
