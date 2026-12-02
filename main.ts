import { buildDossier } from './vendor/makefun-game.ts';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { relative, resolve, sep } from 'node:path';

import { fileURLToPath } from 'node:url';

const root=resolve(fileURLToPath(new URL('.',import.meta.url)));
const target=resolve(process.env.MAKEFUN_OUTPUT_DIR||'/output');
const within=(parent,path)=>{const part=relative(parent,path);return part===''||(part!=='..'&&!part.startsWith(`..${sep}`));};
if(target==='/'||['game','screenshots'].some(name=>within(target,resolve(root,name))||within(resolve(root,name),target)))throw new Error('Refusing output directory that overlaps shipped source.');
mkdirSync(target,{recursive:true});
for(const name of ['game','screenshots'])rmSync(resolve(target,name),{recursive:true,force:true});
cpSync(resolve(root,'game'),resolve(target,'game'),{recursive:true});
cpSync(resolve(root,'screenshots'),resolve(target,'screenshots'),{recursive:true});
const caps={text_max_bytes:163840,screenshots:{max:4,max_bytes:262144},game_max_files:993,game_max_bytes:50331648,game_path_max_bytes:1000};
writeFileSync(resolve(target,'dossier.json'),buildDossier(target,caps));
process.stdout.write(`IONWAKE dossier written to ${target}\n`);
