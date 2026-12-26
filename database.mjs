// Application storage only. Never execute learner SQL on this connection.
const schema = `
  CREATE TABLE IF NOT EXISTS users (
    username TEXT PRIMARY KEY CHECK(username ~ '^[a-z0-9_-]{3,32}$'),
    salt TEXT NOT NULL CHECK(salt ~ '^[a-f0-9]{32}$'),
    hash TEXT NOT NULL CHECK(hash ~ '^[a-f0-9]{64}$')
  );
  CREATE TABLE IF NOT EXISTS states (
    username TEXT NOT NULL REFERENCES users(username) ON DELETE CASCADE,
    task TEXT NOT NULL CONSTRAINT states_task_v41 CHECK(task IN ('analyst','analyst2','ba','ba2','qa','qa2','marketing','marketing2','operations','operations2','da','ds','de','profile','inbox')),
    version BIGINT NOT NULL CHECK(version BETWEEN 1 AND 9007199254740991),
    data JSON NOT NULL CHECK(octet_length(data::text)<=1048576 AND json_typeof(data) IN ('object','null')),
    PRIMARY KEY (username, task)
  );
`;

// Use one dedicated database, UTF8, with CREATE privileges for initial setup.
// JSON preserves the exact byte count of a compact 1 MiB draft at the API limit.
export async function openDatabase(databaseUrl = process.env.WORKTRIAL_DATABASE_URL) {
  if (typeof databaseUrl !== 'string' || !/^postgres(ql)?:\/\//.test(databaseUrl))
    throw Error('Set WORKTRIAL_DATABASE_URL to a PostgreSQL connection URL.');
  const {default:pg} = await import('pg');
  const pool = new pg.Pool({
    connectionString:databaseUrl, max:12, idleTimeoutMillis:30000,
    connectionTimeoutMillis:10000, statement_timeout:15000,
    application_name:'WorkTrial'
  });
  pool.on('error',()=>console.error('WorkTrial lost an idle database connection.'));
  try {
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('SELECT pg_advisory_xact_lock(174258131, 1)');
      if ((await client.query('SHOW server_encoding')).rows[0].server_encoding !== 'UTF8')
        throw Error('The WorkTrial database must use UTF8.');
      const {rows:[tables]} = await client.query(
        "SELECT to_regclass('users') IS NOT NULL AS users, to_regclass('states') IS NOT NULL AS states");
      if (tables.users !== tables.states)
        throw Error('Incomplete WorkTrial schema. Verify the database or restore a backup.');
      if (!tables.users) await client.query(schema);
      else if((await client.query("SELECT 1 FROM pg_constraint WHERE conrelid='states'::regclass AND conname IN ('states_task_check','states_task_v4')")).rowCount){
        await client.query("ALTER TABLE states DROP CONSTRAINT IF EXISTS states_task_check, DROP CONSTRAINT IF EXISTS states_task_v4, ADD CONSTRAINT states_task_v41 CHECK(task IN ('analyst','analyst2','ba','ba2','qa','qa2','marketing','marketing2','operations','operations2','da','ds','de','profile','inbox'))");
      }
      // Fail startup if existing tables lack the required columns.
      await client.query('SELECT u.username,u.salt,u.hash,s.task,s.version,s.data FROM users u JOIN states s USING (username) LIMIT 0');
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK').catch(()=>{});
      throw error;
    } finally { client.release(); }
    return pool;
  } catch (error) {
    await pool.end();
    throw error;
  }
}

export function postgresStore(pool) {
  let closing;
  return {
    close(){ return closing ??= pool.end(); },
    async getAccount(name){
      return (await pool.query('SELECT salt,hash FROM users WHERE username=$1',[name])).rows[0];
    },
    async replacePassword(name,oldHash,salt,hash){
      const result=await pool.query('UPDATE users SET salt=$3,hash=$4 WHERE username=$1 AND hash=$2',[name,oldHash,salt,hash]);
      return result.rowCount===1;
    },
    async createAccount(name,salt,hash){
      const result = await pool.query(
        'INSERT INTO users(username,salt,hash) VALUES($1,$2,$3) ON CONFLICT(username) DO NOTHING',
        [name,salt,hash]);
      return result.rowCount===1;
    },
    async getState(name,task){
      const result = await pool.query('SELECT version,data FROM states WHERE username=$1 AND task=$2',[name,task]);
      const row = result.rows[0];
      return row ? {version:Number(row.version),data:row.data} : null;
    },
    async saveState(name,task,version,json,checkSession=()=>{}){
      // A single conditional statement keeps compare-and-swap atomic across connections.
      // Recheck the session after waiting for a free connection.
      const client = await pool.connect();
      try {
        checkSession();
        const result = version===0
          ? await client.query('INSERT INTO states(username,task,version,data) VALUES($1,$2,1,$3::json) ON CONFLICT(username,task) DO NOTHING',[name,task,json])
          : await client.query('UPDATE states SET data=$3::json, version=version+1 WHERE username=$1 AND task=$2 AND version=$4',[name,task,json,version]);
        return result.rowCount===1;
      } finally { client.release(); }
    }
  };
}
