// Bundle the learner edition with no network or filesystem dependencies.
import {readFileSync, writeFileSync} from 'node:fs';
const read=name=>readFileSync(new URL(name,import.meta.url),'utf8');
const literal=text=>JSON.stringify(text).replaceAll('<','\\u003c');
const script=name=>'<script>'+read(name).replace(/<\/script/gi,'<\\/script')+'</script>';
const operations=read('operations.html')
  .replace('<link rel="stylesheet" href="styles.css">',()=>'<style>'+read('styles.css')+'</style>')
  .replaceAll('href="index.html#operations2"','href="#operations2" target="_parent"')
  .replaceAll('href="index.html"','href="#" target="_parent"')
  .replace(/<script src="[^"]+" defer><\/script>/g,'')
  .replace('</body>',()=>script('sync.js')+script('engine.js')+script('app.js')+'</body>');
const studio=read('studio.js');
const bundle=read('index.html')
  .replace('<link rel="stylesheet" href="studio.css">',()=>'<style>'+read('studio.css')+'</style>')
  .replace(/<script defer src="[^"]+"><\/script>/g,'')
  .replace('</body>',()=>['analyst','ba','qa','marketing','followups'].map(role=>script('roles/'+role+'.js')).join('')+
    '<!-- sql.js license\n'+read('LICENSE-sql.js.txt').replaceAll('--','—')+'-->'+
    script('sync.js')+script('mentor.js')+script('review.js')+script('classroom.js')+script('dist/sql-asm.js')+'<script>window.embeddedOps='+literal(operations)+';'+studio+'</script></body>');
writeFileSync(process.argv[2]||'WorkTrial.html',bundle);
