import {writeFileSync} from 'node:fs';
import {randomBytes} from 'node:crypto';
const domain=process.argv[2]?.toLowerCase();
if(!domain||domain.length>253||!/^([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(domain))throw Error('Provide your DNS name without https:// or port.');
const secret=()=>randomBytes(24).toString('hex');
writeFileSync(new URL('.env',import.meta.url),[
  'WORKTRIAL_DOMAIN='+domain,
  'POSTGRES_PASSWORD='+secret(),
  'APP_PASSWORD='+secret(),
  'WORKTRIAL_INVITE='+randomBytes(12).toString('hex'),''
].join('\n'),{flag:'wx',mode:0o600});
console.log('Created .env. Share only WORKTRIAL_INVITE with your class.');
