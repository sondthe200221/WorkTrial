import {test} from 'node:test';
import assert from 'node:assert/strict';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {mkdtempSync,rmSync,mkdirSync,writeFileSync,readdirSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
const url=process.env.WORKTRIAL_TEST_DATABASE_URL;
const skip=!url && 'Cần đặt WORKTRIAL_TEST_DATABASE_URL trỏ đến PostgreSQL thử nghiệm.';
const script=fileURLToPath(new URL('../db-admin.mjs',import.meta.url));
const salt='f1'.repeat(16),hash='a2'.repeat(32);
const memo='Đối soát ngày 2 / 漢字';
function cli(connectionString,expect,...args){
  const result=spawnSync(process.execPath,[script,...args],{encoding:'utf8',timeout:20000,env:{...process.env,WORKTRIAL_DATABASE_URL:connectionString}});
  assert.equal(result.status,expect,result.stderr || result.stdout);
  assert.ok(![salt,hash,memo].some(s=>(result.stdout+result.stderr).includes(s)));
  return expect?result.stderr:JSON.parse(result.stdout);
}
function fixture(t){
  const root=mkdtempSync(join(tmpdir(),'worktrial db test-'));
  t.after(()=>rmSync(root,{recursive:true,force:true,maxRetries:3}));
  const src=join(root,'hồ sơ');
  mkdirSync(src);
  const write=(name,value)=>writeFileSync(join(src,name),JSON.stringify(value));
  write('user-anh_01.json',{salt,hash});
  write('state-anh_01.qa2.json',{version:5,data:{memo}});
  write('state-anh_01.analyst.json',{version:4,data:null});
  return {src,write};
}

test('JSON hỏng, thiếu kết nối và tệp lạ đều bị từ chối trước khi kết nối',t=>{
  const {src,write}=fixture(t);
  assert.match(cli('',1,'check'),/WORKTRIAL_DATABASE_URL/);
  assert.match(cli('',1,'migrate',src),/WORKTRIAL_DATABASE_URL/);
  write('state-anh_01.qa2.json',{version:0,data:null});
  assert.match(cli('',1,'migrate',src),/phiên bản/);
  write('state-anh_01.qa2.json',{version:1,data:null});
  write('other.json',{});
  assert.match(cli('',1,'migrate',src),/tệp lạ/);
  assert.equal(readdirSync(src).length,4);
});

test('PostgreSQL từ chối bài mồ côi, hoàn tác, giữ salt/hash và phiên bản xóa, ngăn nhập lại',{skip},async t=>{
  const {src,write}=fixture(t);
  const {default:pg}=await import('pg');
  const schema='admin_test_'+randomBytes(12).toString('hex');
  const admin=new pg.Pool({connectionString:url,max:1});
  const dst=new URL(url);
  dst.searchParams.set('options','-c search_path='+schema);
  try {
    await admin.query('CREATE SCHEMA '+schema);
    try {
      cli(dst.href,1,'check');
      write('state-binh.ba2.json',{version:1,data:null});
      cli(dst.href,1,'migrate',src);
      assert.deepEqual(cli(dst.href,0,'check'),{action:'check',ok:true,users:0,states:0});
      write('user-binh.json',{salt,hash});
      assert.deepEqual(cli(dst.href,0,'migrate',src),{action:'migrate',ok:true,users:2,states:3});
      assert.equal(readdirSync(src).length,5);
      assert.deepEqual((await admin.query("SELECT salt,hash FROM "+schema+".users WHERE username='anh_01'")).rows[0],{salt,hash});
      assert.deepEqual((await admin.query("SELECT version::int,data FROM "+schema+".states WHERE username='anh_01' ORDER BY task")).rows,
        [{version:4,data:null},{version:5,data:{memo}}]);
      cli(dst.href,1,'migrate',src);
      assert.deepEqual(cli(dst.href,0,'check'),{action:'check',ok:true,users:2,states:3});
      const backup=join(src,'..','snapshot');
      assert.deepEqual(cli(dst.href,0,'backup',backup),{action:'backup',ok:true,users:2,states:3});
      cli(dst.href,1,'backup',backup);
      cli(dst.href,1,'restore',backup);
      const other=schema+'_restored';
      await admin.query('CREATE SCHEMA '+other);
      try{
        const restored=new URL(url);
        restored.searchParams.set('options','-c search_path='+other);
        assert.deepEqual(cli(restored.href,0,'restore',backup),{action:'restore',ok:true,users:2,states:3});
        for(const table of ['users','states']){
          const read=async scope=>(await admin.query('SELECT * FROM '+scope+'.'+table+' ORDER BY username'+(table==='states'?',task':''))).rows;
          assert.deepEqual(await read(other),await read(schema));
        }
        writeFileSync(join(backup,'records','state-anh_01.qa2.json'),JSON.stringify({version:5,data:{memo:'edited'}}));
        assert.match(cli(restored.href,1,'restore',backup),/thay đổi/);
      }finally{await admin.query('DROP SCHEMA '+other+' CASCADE')}
    } finally { await admin.query('DROP SCHEMA '+schema+' CASCADE'); }
  } finally { await admin.end(); }
});
