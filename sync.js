'use strict';
// The account cookie stays in the browser. Signed-in answers live in memory until saved.
window.Progress=(()=>{
 const web=/^https?:$/.test(location.protocol);
 const shared=web&&location.protocol==='https:';
 const records=new Map();
 // Match platform.mjs's per-state UTF-8 JSON limit. Guest storage has a browser-specific quota.
 const stateLimit=1024*1024;
 const size=raw=>new TextEncoder().encode(raw).byteLength;
 const channel=web&&'BroadcastChannel' in window?new BroadcastChannel('worktrial-session'):null;
 let user=null,available=false,blocked=false;
 const messages={
  invalid_credentials:'Tên hoặc mật khẩu chưa đúng.',invalid_input:'Kiểm tra lại tên và độ dài mật khẩu.',
  username_taken:'Tên này đã có người dùng.',invite_required:'Hãy kiểm tra mã tham gia lớp.',
  rate_limited:'Bạn đã thử nhiều lần. Hãy đợi một phút.',busy:'Máy chủ bận. Hãy thử lại.',
  conflict:'Bài đã được sửa ở cửa sổ khác. Tải bản của bạn trước khi mở lại bản mới.',
  unauthorized:'Phiên đăng nhập đã thay đổi. Tải bài trước khi đăng nhập lại.',
  too_large:'Chưa lưu vì vượt dung lượng. Giữ trang mở và rút gọn nội dung để tự động thử lại.'
 };
 const path=k=>k==='operations'?'worktrial-practice-1':'worktrial.v2.'+k;
 const pending=()=>[...records.values()].some(r=>r.pending||r.writing);
 async function request(url,method='GET',body){
  const response=await fetch('/api/account/'+url,{method,headers:{'Content-Type':'application/json',...(user?{'X-WorkTrial-User':user}:{})},body:body&&JSON.stringify(body),signal:AbortSignal.timeout(22000)});
  const value=await response.json();
  if(!response.ok)throw Object.assign(Error(value.error),{code:value.error});
  return value;
 }
 function status(){
  const label=document.getElementById('saved');
  const error=[...records.values()].find(r=>r.failed)?.failed;
  if(label){
   const bytes=records.get('profile')?.bytes||0;
   const warning=user&&bytes>=stateLimit*.8?' · Hồ sơ đã dùng '+Math.floor(bytes*100/stateLimit)+'% của 1 MiB':'';
   label.textContent=(error?'Chưa lưu':pending()?'Đang lưu…':user?'Đã đồng bộ':'Lưu trên máy')+warning;
  }
  let banner=document.getElementById('syncError');
  if(!error){banner?.remove();return}
  if(!banner){
   banner=document.createElement('div');banner.id='syncError';banner.setAttribute('role','alert');
   banner.style.cssText='position:fixed;bottom:0;left:0;right:0;z-index:200;background:#fff1cc;padding:12px;text-align:center;color:#613600';
   document.body.append(banner);
  }
  banner.textContent=messages[error]||'Chưa lưu được. Kiểm tra kết nối và thử lại.';
  if(error==='too_large'){
   const excess=Math.max(...[...records.values()].map(r=>(r.bytes||0)-stateLimit));
   if(excess>0)banner.append(' Cần giảm ít nhất '+Math.ceil(excess/1024)+' KiB.');
   return;
  }
  if(!['conflict','unauthorized'].includes(error)){
   const retry=document.createElement('button');retry.textContent='Thử lưu lại';retry.onclick=()=>flush();banner.append(' ',retry);
  }
  const reload=document.createElement('button');reload.textContent='Tải lại trang';reload.onclick=()=>location.reload();banner.append(' ',reload);
 }
 async function write(k,r){
  clearTimeout(r.timer);
  if(r.writing)return r.writing;
  if(!r.pending)return;
  if(r.bytes>stateLimit)return;
  r.writing=(async()=>{
   try{
    while(r.pending){
     if(r.bytes>stateLimit){r.failed='too_large';break}
     const snapshot=r.pending;
     let result;
     try{result=await request('state/'+k,'PUT',{version:r.version,data:JSON.parse(snapshot)})}
     catch(e){
      // A smaller edit may have arrived while the rejected request was in flight.
      if(e.code==='too_large'&&snapshot!==r.pending)continue;
      throw e
     }
     r.version=result.version;r.failed=null;
     if(snapshot===r.pending)r.pending=null;
    }
   }catch(e){r.failed=e.code||'network'}
   finally{r.writing=null;status()}
  })();
  return r.writing;
 }
 async function flush(){
  if(user)await Promise.all([...records].map(([k,r])=>write(k,r)));
  else for(const [k,r] of records)if(r.pending)save(k,r.data);
  return !pending();
 }
 function record(k){
  if(records.has(k))return records.get(k);
  if(user)throw Error('Unloaded account');
  let raw=null,data={};
  try{raw=localStorage.getItem(path(k));data=JSON.parse(raw)||{}}catch{}
  records.set(k,{raw,data});return records.get(k)
 }
 function save(k,data,now=false){
  const r=record(k),raw=JSON.stringify(data);
  if(r.raw===raw&&!r.failed)return;
  r.data=data;r.pending=raw;
  if(!user){
   try{
    const current=localStorage.getItem(path(k));
    if(current!==r.raw&&current!==raw)r.failed='conflict';
    else{localStorage.setItem(path(k),raw);r.raw=raw;r.pending=null;r.failed=null}
   }catch{r.failed='storage'}
  }else{
   r.raw=raw;r.bytes=size(raw);clearTimeout(r.timer);
   if(!r.failed||r.failed==='network'||r.failed==='too_large'){
    if(r.bytes>stateLimit)r.failed='too_large';
    else{
     if(r.failed==='too_large')r.failed=null;
     r.timer=setTimeout(()=>write(k,r),now?0:350);
    }
   }
  }
  status()
 }
 async function init(keys){
  if(!web)return;
  try{
   const me=await request('me');user=me.user;available=true;
   if(user){
    const queue=[...keys];
    async function readNext(){
     while(queue.length){
      const k=queue.shift();
      const {version,data}=await request('state/'+k);
      const raw=JSON.stringify(data||{});
      records.set(k,{version,data:data||{},raw,bytes:size(raw)})
     }
    }
    await Promise.all([readNext(),readNext()]);
   }
   if(shared&&!user)blocked=true;
  }catch(e){
   if(user||shared||e.name!=='SyntaxError')throw e;
  }
 }
 function failed(){
  document.body.innerHTML='<main style="padding:30px"><h2>Chưa tải được tiến độ</h2><p>Kiểm tra kết nối trước khi mở bài.</p><button onclick="location.reload()">Thử lại</button></main>';
 }
 async function account(action,body){
  if(!await flush())throw Error('Hãy tải bản chưa lưu trước khi đổi phiên.');
  try{await request(action,'POST',body)}catch(e){throw Error(messages[e.code]||'Chưa kết nối được với máy chủ.')}
  channel?.postMessage('change');location.reload()
 }
 if(channel)channel.onmessage=()=>{
  if(!pending())location.reload();
  else{for(const r of records.values())if(r.pending)r.failed='unauthorized';status()}
 };
 addEventListener('pageshow',e=>{if(web&&e.persisted)location.reload()});
 addEventListener('beforeunload',e=>{if(pending()){e.preventDefault();e.returnValue=''}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&pending())flush()});
 document.addEventListener('click',async e=>{
  const a=e.target.closest('a[href]');if(!a||!pending()||a.target==='_blank')return;
  e.preventDefault();if(await flush())location.href=a.href;
 });
 addEventListener('online',flush);
 function refreshGuest(k){if(!user&&!records.get(k)?.pending)records.delete(k)}
 return {init,save,flush,failed,status,account,pending,refreshGuest,team:body=>request('team',body?'POST':'GET',body),read:k=>structuredClone(record(k).data),
  get user(){return user},get available(){return available},get blocked(){return blocked}};
})();
