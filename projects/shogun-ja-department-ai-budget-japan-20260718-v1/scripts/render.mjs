import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
const id=path.basename(process.cwd()); const out=path.join('out','youtube-publish',id); fs.mkdirSync(out,{recursive:true}); const cli=path.join('node_modules','.bin','remotion');
const run=(args)=>{const r=spawnSync(cli,args,{stdio:'inherit'}); if(r.status!==0)process.exit(r.status??1);};
run(['render','src/index.ts','ShogunJa',path.join(out,`${id}.mp4`),'--codec=h264','--audio-codec=aac','--pixel-format=yuv420p','--concurrency=2']);
run(['still','src/index.ts','ShogunThumbnail',path.join(out,`${id}-youtube-thumbnail-ja.png`),'--frame=0']);
