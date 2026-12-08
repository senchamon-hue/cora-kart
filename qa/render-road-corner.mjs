// Top-down projection of actual road polygons for QA without a WebGL context.
import {readFileSync,writeFileSync} from 'node:fs';
import {curve,circuitLength} from '../src/track.ts';
const data=JSON.parse(readFileSync(new URL('../src/road-boundaries.json',import.meta.url)));
const size=560,scale=12,centre={x:-101,z:259};
const xy=([x,z])=>[(x-centre.x)*scale+size/2,(z-centre.z)*scale+size/2+50];
const path=ring=>ring.map((p,i)=>`${i?'L':'M'}${xy(p).map(v=>v.toFixed(2)).join(',')}`).join(' ')+'Z';
const polygon=(points,color)=>`<path d="${path(points)}" fill="${color}"/>`;
const layer=(name,color)=>data.layers[name].map(p=>`<path d="${path(p.outer)} ${p.holes.map(path).join(' ')}" fill="${color}" fill-rule="evenodd"/>`).join('');
let svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1120" height="650"><defs><clipPath id="panel"><rect x="0" y="65" width="560" height="550"/></clipPath></defs>`;
for(const fixed of [false,true]){
 svg+=`<g transform="translate(${fixed?560:0},0)"><rect width="560" height="650" fill="#dbe4cb"/><text x="24" y="38" font-family="Arial" font-size="23" fill="#173b3f">${fixed?'Corrected boundary polygons':'Previous barrier placement'}</text><g clip-path="url(#panel)">`;
 svg+=layer('asphalt','#657469');
 for(const side of ['Left','Right'])svg+=layer(`pavement${side}`,'#bbc0af')+layer(`verge${side}`,'#9cae8a')+layer(`shoulder${side}`,'#d5e2c4')+layer(`edge${side}`,'#fff4dc');
 if(fixed)for(const side of ['Left','Right'])svg+=layer(`barrier${side}`,side==='Left'?'#173b3f':'#afc4a7')+layer(`curbs${side}`,'#ee9873');
 else for(const [offset,width,length,spacing,color] of [[-9.4,.45,2.05,1.8,'#173b3f'],[9.4,.45,2.05,1.8,'#afc4a7'],[6.94,.78,1.6,3.5,'#ee9873'],[-6.94,.78,1.6,3.5,'#ee9873']]){
  const count=Math.ceil(circuitLength/spacing);
  for(let i=0;i<count;i++){const p=curve.getPointAt(i/count),v=curve.getTangentAt(i/count),x=p.x-v.z*offset,z=p.z+v.x*offset;if(Math.hypot(x-centre.x,z-centre.z)>50)continue;
   svg+=polygon([[-1,-1],[-1,1],[1,1],[1,-1]].map(([u,w])=>[x+v.x*u*length/2-v.z*w*width/2,z+v.z*u*length/2+v.x*w*width/2]),color);
  }
 }
 svg+='</g></g>';
}
svg+='<text x="24" y="637" font-family="Arial" font-size="16" fill="#173b3f">Sarto Park / school turn · actual geometry projection, not a gameplay screenshot</text></svg>';
writeFileSync(process.argv[2],svg);
