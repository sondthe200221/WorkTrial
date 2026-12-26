import assert from 'node:assert/strict';
import {init} from 'z3-solver';
import {createRequire} from 'node:module';

const load=createRequire(import.meta.url);
const {da}=load('../roles/da.js'),{de}=load('../roles/de.js'),{ds}=load('../roles/ds.js');
const {Context}=await init();
const {Solver, Int, Real, If, And, Or, Not, Implies}=new Context('worktrial');
let proofs=0, examples=0;
// Avoid vacuous proofs. Each counterexample must be SAT for the negated claim.
async function check(id,premises,claim,witness){
  const s=new Solver();
  s.set('timeout',8000);
  s.add(...premises);
  assert.equal(await s.check(),'sat',id+' inconsistent premises or timeout');
  s.add(Not(claim));
  const result=await s.check();
  assert.equal(result,witness?'sat':'unsat',id);
  if(witness){
    const m=s.model();
    const values=Object.fromEntries(Object.entries(witness).map(([k,v])=>[k,m.eval(v,true).toString()]));
    console.log(id,'SAT',JSON.stringify(values));examples++;
  } else {console.log(id,'UNSAT');proofs++}
}
const table=(role,name)=>role.tables.find(t=>t.name===name).rows;
// Recompute the two fee gaps from posted W2 entries, independently of stage.check().
const posted=new Map();
for(const [,id,kind,value,date] of table(da,'wallet')){
  if(!date)continue;
  const row=posted.get(id)??{merchandise:0,commission:0};
  if(kind in row)row[kind]+=value;
  posted.set(id,row);
}
const orders=table(da,'orders').filter(([, ,date,,status])=>status==='delivered'&&date>='2026-11-09'&&date<='2026-11-15');
const gaps=orders.flatMap(([id])=>{
  const row=posted.get(id);
  return row?[row.commission+row.merchandise*8/100]:[];
});
assert.deepEqual([orders.length,gaps.length,...gaps.filter(Boolean)],[537,520,7000,-7000]);
const x=Int.const('x'),y=Int.const('y'),abs=v=>If(v.ge(0),v,v.neg());
const zero=And(x.eq(0),y.eq(0)),gross=abs(x).add(abs(y));
await check('M1',[],gross.eq(0).eq(zero));
await check('M2',[],abs(x.add(y)).le(gross));
await check('M3',[x.eq(gaps.find(v=>v>0)),y.eq(gaps.find(v=>v<0))],Implies(x.add(y).eq(0),zero),{x,y,gross});
const paid=Int.const('paid'),refunded=Int.const('refunded'),fee=Int.const('fee');
const wallet=paid.sub(refunded).sub(fee);
await check('M4',[paid.gt(0),refunded.eq(paid),fee.mul(100).eq(paid.mul(8))],wallet.lt(0));

// CDC: one non-null (shop, order_id), one snapshot. Payload includes operation.
const event=k=>[Int.const(k+'Seq'),Int.const(k+'Offset'),Int.const(k+'Payload')];
const [a,b,c]=['a','b','c'].map(event);
const valid=([s,o])=>And(s.ge(1),o.ge(1));
const consistent=([s,,p],[t,,q])=>Implies(s.eq(t),p.eq(q));
function pick([s,o,p],[t,n,q]){
  const ahead=Or(s.gt(t),And(s.eq(t),o.ge(n)));
  return [If(ahead,s,t),If(ahead,o,n),If(ahead,p,q)];
}
const equal=(left,right)=>And(...left.map((v,i)=>v.eq(right[i])));
const ab=[valid(a),valid(b),consistent(a,b)];
await check('C1',ab,equal(pick(a,b),pick(b,a)));
await check('C2',[...ab,valid(c),consistent(a,c),consistent(b,c)],equal(pick(pick(a,b),c),pick(a,pick(b,c))));
await check('C3',[valid(a)],equal(pick(a,a),a));
const replay=[a[0],a[1].add(b[1]).add(1),a[2]];
const final=pick(a,b),after=pick(final,replay);
await check('C4',ab,And(after[0].eq(final[0]),after[2].eq(final[2])));
await check('C5',[...ab,a[0].lt(b[0]),a[1].gt(b[1])],final[0].eq(a[0]),
  {lastSeq:a[0],lastOffset:a[1],correctSeq:b[0],otherOffset:b[1]});
await check('C6',[valid(a),valid(b),a[0].eq(b[0]),a[1].lt(b[1])],final[2].eq(a[2]),
  {seq:a[0],firstPayload:a[2],lastPayload:b[2]});
const byKey=new Map();
for(const row of table(de,'order_cdc')){
  const [, ,shop,id,seq,,,,time]=row;
  if(id===null||time>='2026-11-18 07:00:00')continue;
  const k=shop+':'+id,pair=byKey.get(k)??{latest:row,max:seq};
  pair.max=Math.max(pair.max,seq);
  if(row[0]>pair.latest[0])pair.latest=row;
  byKey.set(k,pair);
}
assert.equal([...byKey.values()].filter(v=>v.latest[4]!==v.max).length,93);

// DS: count users in [start, start + 48h). No conditioning on screen logs.
function counts(arm){
  const users=new Map(table(ds,'allocation').filter(r=>r[1]===arm).map(([id,,,start])=>[id,start]));
  const paid=new Set(),error=new Set();
  for(const [,id,outcome,time] of table(ds,'payment_log')){
    const start=users.get(id);
    if(start===undefined||time<start||time>=start+2880)continue;
    if(outcome==='paid')paid.add(id);
    if(outcome==='technical_error')error.add(id);
  }
  return [users.size,paid.size,error.size];
}
const A=counts('A'),B=counts('B');
assert.deepEqual([A,B],[[1000,200,20],[1000,250,32]]);
// SE in percentage points. Represent square roots as exact nonnegative reals.
const sePay=Real.const('sePay'),seErr=Real.const('seErr');
const se=(z,i)=>And(z.ge(0),z.mul(z).mul(100000).eq(A[i]*(1000-A[i])+B[i]*(1000-B[i])));
const diff=i=>Real.val(B[i]-A[i]).div(10);
const lower=diff(1).sub(sePay.mul(Real.val('1.96')));
const upper=diff(2).add(seErr.mul(Real.val('1.645')));
const net=diff(1).mul(5000).sub(diff(2).mul(15000)).mul(200);
const observed=[se(sePay,1),se(seErr,2)];
await check('D1',observed,And(lower.gt(Real.val('1.345')),lower.lt(Real.val('1.355')),
  upper.gt(Real.val('2.365')),upper.lt(Real.val('2.375')),net.eq(1400000)));
const gate=(l,u)=>And(l.gt(1),u.lt(2));
await check('D2',observed,Implies(And(lower.gt(1),net.gt(0)),gate(lower,upper)),
  {net,conversionPass:lower.gt(1),riskPass:upper.lt(2)});
const l=Real.const('l'),u=Real.const('u');
await check('D3',[Or(l.eq(1),u.eq(2))],Not(gate(l,u)));

// One account and task. Sequential atomic conditional writes, deletion also advances version.
const v=Int.const('version'),max=Int.val(String(Number.MAX_SAFE_INTEGER));
const allowed=(base,current)=>And(base.ge(0),base.lt(max),base.eq(current));
const live=[v.ge(0),v.lt(max)];
const firstOK=allowed(v,v),post=If(firstOK,v.add(1),v);
await check('V1',live,Not(And(firstOK,allowed(v,post))));
await check('V2',live,And(post.le(max),post.gt(v),Not(allowed(Int.val(0),post))));
// An empty tab reads v0. A second tab saves at v1, then deletes.
const reset=Int.val(0),deleted=post.add(1);
await check('V3',[...live,v.eq(0)],Not(allowed(v,reset)),{stale:v,written:post,tombstone:deleted,hardDelete:reset});
const start=Int.const('start'),end=Int.const('end'),expiry=Int.const('expiry');
await check('V4',[start.ge(0),start.lt(end),start.lt(expiry)],end.lt(expiry),{start,end,expiry});
console.log({proofs,examples,fixtureChecks:3});
