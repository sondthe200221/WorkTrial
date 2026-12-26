import {readFileSync,writeFileSync} from 'node:fs';
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8');
const inline=file=>'<script>'+read(file).replace(/<\/script/gi,'<\\/script')+'</script>';
let html=read('lab.html'),scripts=inline('dist/sql-asm.js');
html=html.replace(/<script defer src="([^"]+)"><\/script>/g,(_,file)=>{scripts+=inline(file);return ''});
html=html.replace('<link rel="stylesheet" href="lab.css">',()=>'<style>'+read('lab.css')+'</style>');
writeFileSync(process.argv[2]||'WorkTrial.html',html.replace('</body>',()=>scripts+'<!--'+read('LICENSE-sql.js.txt').replaceAll('--','—')+'--></body>'));
