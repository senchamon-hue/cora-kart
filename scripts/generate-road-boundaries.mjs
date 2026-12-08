// Run with node --experimental-strip-types. Generator only: needs Python Shapely
// 2.1.2 (no browser dependency). The generated polygons are committed to source.
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {track} from '../src/track.ts';
const input={points:track.map(p=>[p.x,p.z]),trackHash:createHash('sha256').update(JSON.stringify(track)).digest('hex')};
const result=spawnSync(process.env.ROAD_GEOMETRY_PYTHON||'python3',[fileURLToPath(new URL('./road-boundaries.py',import.meta.url))],{input:JSON.stringify(input),encoding:'utf8',maxBuffer:16*1024*1024});
if(result.status!==0)throw new Error(result.stderr||String(result.error));
const data=JSON.parse(result.stdout);writeFileSync(new URL('../src/road-boundaries.json',import.meta.url),JSON.stringify(data));
console.log(`Generated ${Object.keys(data.layers).length} road layers from ${track.length} centreline samples.`);
