// Run only in the setup container. The app receives a separate database role.
import {openDatabase} from './database.mjs';
const password=process.env.APP_PASSWORD;
if(!/^[a-f0-9]{48}$/.test(password||''))throw Error('Invalid APP_PASSWORD');
const pool=await openDatabase();
const db=await pool.connect();
try{
  await db.query('BEGIN');
  if(!(await db.query("SELECT 1 FROM pg_roles WHERE rolname='wt_app'")).rowCount){
    await db.query("CREATE ROLE wt_app LOGIN PASSWORD '"+password+"'");
  }
  await db.query('GRANT USAGE ON SCHEMA public TO wt_app');
  await db.query('GRANT SELECT,INSERT ON users,states TO wt_app');
  await db.query('GRANT UPDATE ON states TO wt_app');
  await db.query('GRANT UPDATE (salt,hash) ON users TO wt_app');
  await db.query('COMMIT');
} catch(e){await db.query('ROLLBACK');throw e}
finally{db.release();await pool.end()}
