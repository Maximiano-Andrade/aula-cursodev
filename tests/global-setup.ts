import { spawn, type ChildProcess } from "node:child_process";
import { once } from "node:events";
import { Client } from "pg";
import type { TestProject } from "vitest/node";

// `next start` runs in production mode and does not read .env.development,
// so load it here; the spawned server inherits process.env.
process.loadEnvFile(".env.development");

const PORT = Number(process.env.TEST_PORT ?? 3100);
const BASE_URL = `http://localhost:${PORT}`;
const STARTUP_TIMEOUT_MS = 30_000;

declare module "vitest" {
  export interface ProvidedContext {
    baseUrl: string;
  }
}

async function waitForDatabase() {
  const deadline = Date.now() + STARTUP_TIMEOUT_MS;

  while (true) {
    const client = new Client({
      host: process.env.POSTGRES_HOST,
      port: Number(process.env.POSTGRES_PORT),
      user: process.env.POSTGRES_USER,
      password: process.env.POSTGRES_PASSWORD,
      database: process.env.POSTGRES_DB,
    });

    try {
      await client.connect();
      await client.query("SELECT 1;");
      return;
    } catch (error) {
      if (Date.now() >= deadline) {
        throw new Error(
          "Postgres is not accepting connections. Start it with `npm run services:up`.",
          { cause: error },
        );
      }
      await new Promise((resolve) => setTimeout(resolve, 250));
    } finally {
      await client.end().catch(() => {});
    }
  }
}

async function waitForServer(server: ChildProcess) {
  const deadline = Date.now() + STARTUP_TIMEOUT_MS;

  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(`next start exited with code ${server.exitCode}`);
    }

    try {
      await fetch(BASE_URL);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
  }

  throw new Error(`Server did not start within ${STARTUP_TIMEOUT_MS}ms`);
}

export default async function setup(project: TestProject) {
  await waitForDatabase();

  const server = spawn(
    process.execPath,
    [require.resolve("next/dist/bin/next"), "start", "-p", String(PORT)],
    { stdio: "inherit" },
  );

  try {
    await waitForServer(server);
  } catch (error) {
    server.kill("SIGTERM");
    throw error;
  }

  project.provide("baseUrl", BASE_URL);

  return async () => {
    if (server.exitCode !== null) return;
    server.kill("SIGTERM");
    await once(server, "exit");
  };
}
