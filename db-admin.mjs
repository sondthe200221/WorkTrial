import {isDeepStrictEqual} from 'node:util';
import {join, resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {lstatSync, readdirSync, readFileSync} from 'node:fs';
import {mkdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {openDatabase} from './database.mjs';

class AdminError extends Error {}
const userFile = /^user-([a-z0-9_-]{3,32})\.json$/;
const stateFile = /^state-([a-z0-9_-]{3,32})\.((?:analyst|ba|qa|marketing|operations)2?|da|de|ds|profile|inbox)\.json$/;
const isRecord = x => !!x && typeof x==='object' && !Array.isArray(x);
const requireValid = (ok,message) => { if(!ok) throw new AdminError(message); };
const stat = path => lstatSync(path,{throwIfNoEntry:false});
const safe = (v,depth=0) => depth<=32 && (v && typeof v==='object' ?
  Object.keys(v).every(k=>!['constructor','prototype','__proto__'].includes(k) && safe(v[k],depth+1)) :
  typeof v!=='number' || Number.isFinite(v));
function credential({username,salt,hash}) {
  requireValid(userFile.test('user-'+username+'.json') && typeof salt==='string' && /^[a-f0-9]{32}$/.test(salt) &&
    typeof hash==='string' && /^[a-f0-9]{64}$/.test(hash),'Thông tin tài khoản sai định dạng.');
}
function state({username,task,version,data}) {
  requireValid(stateFile.test('state-'+username+'.'+task+'.json') && Number.isSafeInteger(version) && version>=1 &&
    typeof data==='string' && Buffer.byteLength(data)<=1048576,'Ca hoặc phiên bản không hợp lệ.');
  const value=JSON.parse(data);
  requireValid(value===null || (isRecord(value) && safe(value)),'Cấu trúc bài không hợp lệ.');
}
function legacyFiles(dir) {
  const files=readdirSync(dir).sort();
  requireValid(files.some(f=>userFile.test(f)) && files.every(f=>userFile.test(f)||stateFile.test(f)),
    'Cần thư mục chỉ chứa tài khoản và bài dạng JSON. Kiểm tra cả tệp lạ và tệp tạm.');
  return [...files.filter(f=>userFile.test(f)),...files.filter(f=>stateFile.test(f))];
}
function parseLegacy(dir,file) {
  const path=join(dir,file), info=stat(path);
  requireValid(info?.isFile() && info.size<=1048704,'Tệp nguồn phải là tệp thường trong giới hạn dung lượng.');
  const raw=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(readFileSync(path)));
  requireValid(isRecord(raw) && Object.keys(raw).length===2,'Tệp nguồn không đúng cấu trúc.');
  if(userFile.test(file)){
    const row={username:userFile.exec(file)[1],salt:raw.salt,hash:raw.hash};
    credential(row);
    return row;
  }
  const [,username,task]=stateFile.exec(file);
  const row={username,task,version:raw.version,data:JSON.stringify(raw.data)};
  state(row);
  return row;
}

async function inspect(client) {
  requireValid((await client.query('SHOW server_encoding')).rows[0].server_encoding==='UTF8','Cơ sở dữ liệu cần dùng UTF8.');
  const {rows:[counts]}=await client.query(`
    SELECT (SELECT count(*) FROM users) AS users, (SELECT count(*) FROM states) AS states,
      NOT EXISTS(SELECT 1 FROM states s LEFT JOIN users u USING(username) WHERE u.username IS NULL) AS linked,
      NOT EXISTS(SELECT 1 FROM users WHERE username IS NULL OR username !~ '^[a-z0-9_-]{3,32}$'
        OR salt IS NULL OR salt !~ '^[a-f0-9]{32}$' OR hash IS NULL OR hash !~ '^[a-f0-9]{64}$') AS credentials,
      NOT EXISTS(SELECT 1 FROM states WHERE task IS NULL OR task !~ '^((analyst|ba|qa|marketing|operations)2?|da|de|ds|profile|inbox)$'
        OR version IS NULL OR version NOT BETWEEN 1 AND 9007199254740991
        OR data IS NULL OR json_typeof(data) NOT IN ('object','null') OR octet_length(data::text)>1048576) AS valid`);
  requireValid(counts.linked && counts.credentials && counts.valid,'Tài khoản, bài hoặc liên kết không hợp lệ.');
  return {users:Number(counts.users),states:Number(counts.states)};
}
function fingerprint(dir){
  const names=legacyFiles(dir),hash=createHash('sha256');
  for(const name of names){
    const row=parseLegacy(dir,name);
    hash.update(JSON.stringify(row)+'\n');
  }
  return hash.digest('hex');
}
async function backup(client,folder){
  const expected=await inspect(client);
  requireValid(expected.users>0,'Lớp chưa có tài khoản.');
  mkdirSync(folder,{mode:0o700});
  const dir=join(folder,'records');
  mkdirSync(dir,{mode:0o700});
  const opts={mode:0o600,flag:'wx',flush:true};
  let users=0,states=0;
  for(const {username,salt,hash} of (await client.query('SELECT username,salt,hash FROM users')).rows){
    credential({username,salt,hash});
    writeFileSync(join(dir,'user-'+username+'.json'),JSON.stringify({salt,hash}),opts);
    users++;
  }
  await client.query('DECLARE worktrial_rows CURSOR FOR SELECT username,task,version,data::text AS data FROM states');
  for(;;){
    const {rows}=await client.query('FETCH 16 FROM worktrial_rows');
    if(!rows.length)break;
    for(const {username,task,data,version:v} of rows){
      const version=Number(v);
      state({username,task,data,version});
      writeFileSync(join(dir,'state-'+username+'.'+task+'.json'),JSON.stringify({version,data:JSON.parse(data)}),opts);
      states++;
    }
  }
  requireValid(expected.users===users&&expected.states===states,'Số lượng bản ghi sai.');
  writeFileSync(join(folder,'manifest.json'),JSON.stringify({format:1,users,states,sha256:fingerprint(dir)}),opts);
  return expected;
}
async function migrate(client,source) {
  const files=legacyFiles(source);
  await client.query('LOCK TABLE users, states IN ACCESS EXCLUSIVE MODE NOWAIT');
  const before=await inspect(client);
  requireValid(before.users===0 && before.states===0,'Chỉ chuyển vào hai bảng WorkTrial trống.');
  for(const file of files){
    const {username,task,version,data,salt,hash}=parseLegacy(source,file);
    if(task) await client.query('INSERT INTO states(username,task,version,data) VALUES($1,$2,$3,$4::json)',[username,task,version,data]);
    else await client.query('INSERT INTO users(username,salt,hash) VALUES($1,$2,$3)',[username,salt,hash]);
  }
  const result=await inspect(client);
  for(const file of files){
    const row=parseLegacy(source,file);
    const {rows:[copy]}=row.task?
      await client.query('SELECT username,task,version,data::text AS data FROM states WHERE username=$1 AND task=$2',[row.username,row.task]):
      await client.query('SELECT username,salt,hash FROM users WHERE username=$1',[row.username]);
    if(copy && row.task) copy.version=Number(copy.version);
    requireValid(isDeepStrictEqual(copy,row),'Nguồn thay đổi hoặc đối chiếu từng dòng thất bại.');
  }
  requireValid(result.users+result.states===files.length && isDeepStrictEqual(files,legacyFiles(source)),
    'Số tệp hoặc tên tệp đã thay đổi.');
  return result;
}
// Use one client for the entire transaction, including the read-back comparison.
export async function runAdmin(client,source,action,manifest) {
  const copy=action==='backup';
  await client.query(copy?'BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY':source?'BEGIN':'BEGIN READ ONLY');
  try {
    const result=copy?await backup(client,source):source?await migrate(client,source):await inspect(client);
    if(manifest)requireValid(result.users===manifest.users&&result.states===manifest.states&&
      fingerprint(source)===manifest.sha256,'Bản sao đã thay đổi khi khôi phục.');
    await client.query('COMMIT');
    return result;
  } catch(error) {
    await client.query('ROLLBACK').catch(()=>{});
    throw error;
  }
}
async function main([action,src,...extra]) {
  requireValid(!extra.length && (action==='check'?!src:['backup','restore','migrate'].includes(action) && src),
    'Dùng node db-admin.mjs check hoặc backup, restore, migrate kèm thư mục.');
  let source=src && resolve(src),manifest;
  if(action==='restore'){
    manifest=JSON.parse(readFileSync(join(source,'manifest.json'),'utf8'));
    source=join(source,'records');
    requireValid(manifest?.format===1&&manifest.sha256===fingerprint(source),'Bản sao bị thiếu hoặc thay đổi.');
  }
  if(source&&action!=='backup'){
    requireValid(stat(source)?.isDirectory(),'Không tìm thấy thư mục nguồn hợp lệ.');
    for(const file of legacyFiles(source))parseLegacy(source,file);
  }
  const connectionString=process.env.WORKTRIAL_DATABASE_URL;
  requireValid(/^postgres(ql)?:\/\//.test(connectionString),'Cần đặt WORKTRIAL_DATABASE_URL.');
  const {default:pg}=await import('pg');
  const pool=source&&action!=='backup'?await openDatabase(connectionString):new pg.Pool({connectionString,max:1,connectionTimeoutMillis:10000,statement_timeout:30000});
  try {
    const client=await pool.connect();
    try {
      const result=await runAdmin(client,source,action,manifest);
      console.log(JSON.stringify({action,ok:true,...result}));
    } finally { client.release(); }
  } finally { await pool.end(); }
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) main(process.argv.slice(2)).catch(error=>{
  // Database diagnostics may contain learner content, credentials or connection strings.
  const why=error instanceof AdminError?error.message:
    error instanceof SyntaxError || error.code==='ERR_ENCODING_INVALID_ENCODED_DATA'?'JSON hoặc UTF-8 không hợp lệ.':
    'Kiểm tra kết nối PostgreSQL, quyền, khóa bảng và dữ liệu nguồn. Mã '+(error.code||'không xác định');
  console.error('Không hoàn tất. '+why);
  process.exitCode=1;
});
