import { Pool, type PoolClient, type PoolConfig, type QueryResult } from "pg"

let pool: Pool | null = null

function buildPoolConfig(): PoolConfig {
  const connectionString =
    process.env.DATABASE_URL || process.env.POSTGRES_URL_NON_POOLING || process.env.POSTGRES_URL

  if (connectionString) {
    return { connectionString }
  }

  return {
    host: process.env.PGHOST || process.env.POSTGRES_HOST,
    user: process.env.PGUSER || process.env.POSTGRES_USER,
    password: process.env.PGPASSWORD || process.env.POSTGRES_PASSWORD,
    database: process.env.PGDATABASE || process.env.POSTGRES_DATABASE,
    port: process.env.PGPORT ? Number(process.env.PGPORT) : undefined,
  }
}

function getPool() {
  if (!pool) {
    pool = new Pool(buildPoolConfig())
  }

  return pool
}

export async function query<T = any>(text: string, params: any[] = []) {
  const result: QueryResult<T> = await getPool().query(text, params)
  return result
}

export async function withClient<T>(fn: (client: PoolClient) => Promise<T>) {
  const client = await getPool().connect()
  try {
    return await fn(client)
  } finally {
    client.release()
  }
}
