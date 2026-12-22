import "server-only";
import { MongoClient, type Db } from "mongodb";
import { config } from "@/server/config/env";
import { ConfigurationError } from "@/server/core/errors";

/**
 * One shared MongoDB connection pool per server process.
 *
 * Production needs MONGODB_URI. Without it, local development starts a private MongoDB that
 * keeps its data in .data/mongodb, so `npm run dev` works with nothing installed.
 */

interface Connection {
  client: MongoClient;
  db: Db;
}

async function startLocalServer(): Promise<string> {
  const { MongoMemoryServer } = await import("mongodb-memory-server");
  const { mkdir } = await import("node:fs/promises");
  const dbPath = `${process.cwd()}/.data/mongodb`;
  await mkdir(dbPath, { recursive: true });
  const server = await MongoMemoryServer.create({ instance: { dbPath, storageEngine: "wiredTiger" } });
  console.info(`Using a local development database in ${dbPath}`);
  return server.getUri();
}

async function connect(): Promise<Connection> {
  const settings = config();
  let uri = settings.database.uri;
  if (!uri) {
    if (settings.isProduction) throw new ConfigurationError("MONGODB_URI");
    uri = await startLocalServer();
  }
  const client = new MongoClient(uri, {
    appName: "kuyash-place-web",
    maxPoolSize: 20,
    serverSelectionTimeoutMS: 8_000,
    // Money and status changes must survive a server failing over
    writeConcern: { w: "majority" },
  });
  await client.connect();
  return { client, db: client.db(settings.database.name) };
}

// Kept on globalThis so hot reloads in development reuse one connection and one local server
const holder = globalThis as unknown as { kuyashMongo?: Promise<Connection> };

export async function database(): Promise<Db> {
  holder.kuyashMongo ??= connect().catch((err) => {
    holder.kuyashMongo = undefined; // try again on the next request
    throw err;
  });
  return (await holder.kuyashMongo).db;
}
