import * as THREE from 'three';
type Finish='brick'|'slate'|'render'|'paving';
const finishes:Record<string,Finish>={965741:'brick',a75d48:'brick','9e5947':'brick',a6604d:'brick','615b4a':'slate','655d4d':'slate','66706a':'slate','4d504b':'slate',e9e5d5:'render',e9e8dd:'render',e7e4d6:'render',e9deca:'render',c9d1ca:'render',b0aca0:'paving',aba99a:'paving',b6b7aa:'paving'};
const textures=new Map<Finish,THREE.CanvasTexture>();
function texture(finish:Finish){
 const cached=textures.get(finish);if(cached)return cached;
 const canvas=document.createElement('canvas');canvas.width=canvas.height=256;const c=canvas.getContext('2d');if(!c)return null;
 c.fillStyle='#e3e0d8';c.fillRect(0,0,256,256);
 let seed=173;const random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};
 if(finish==='brick'){
  c.fillStyle='#aaa49b';c.fillRect(0,0,256,256);
  for(let row=0;row<8;row++)for(let col=-1;col<5;col++){const value=198+Math.floor(random()*38);c.fillStyle=`rgb(${value},${value-5},${value-10})`;c.fillRect(col*64+(row%2)*32+1,row*32+1,62,30);}
 }else if(finish==='slate'){
  c.fillStyle='#c3c2bb';c.fillRect(0,0,256,256);
  for(let row=0;row<8;row++)for(let col=-1;col<9;col++){const value=187+Math.floor(random()*55);c.fillStyle=`rgb(${value},${value},${value})`;c.fillRect(col*32+(row%2)*16+1,row*32+1,30,29);c.fillStyle='#aaa9a1';c.fillRect(col*32+(row%2)*16+1,row*32+29,30,2);}
 }else if(finish==='paving'){
  c.strokeStyle='#a9a89f';c.lineWidth=2;for(let i=0;i<=4;i++){c.beginPath();c.moveTo(i*64,0);c.lineTo(i*64,256);c.moveTo(0,i*64);c.lineTo(256,i*64);c.stroke();}
 }
 for(let i=0;i<6500;i++){const v=random()>.5?255:80;c.fillStyle=`rgba(${v},${v},${v},${finish==='render'?.12:.06})`;c.fillRect(random()*256,random()*256,1+random()*1.5,1);}
 const t=new THREE.CanvasTexture(canvas);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;textures.set(finish,t);return t;
}
// World-scale UVs keep brick courses consistent across merged walls and small details.
export function addSurfaceDetail(root:THREE.Object3D){
 if(typeof document==='undefined')return;
 root.traverse(o=>{
  if(!(o instanceof THREE.Mesh)||!(o.material instanceof THREE.MeshStandardMaterial))return;
  const finish=finishes[o.material.color.getHexString()];if(!finish)return;
  const map=texture(finish);if(!map)return;
  const p=o.geometry.getAttribute('position'),n=o.geometry.getAttribute('normal');if(!p||!n)return;
  const uv=new Float32Array(p.count*2),scale=finish==='brick'?1.28:finish==='slate'?1.8:finish==='render'?1:2.4;
  for(let i=0;i<p.count;i++){
   const nx=Math.abs(n.getX(i)),ny=Math.abs(n.getY(i)),nz=Math.abs(n.getZ(i));
   uv[i*2]=(nx>nz&&nx>ny?p.getZ(i):p.getX(i))/scale;
   uv[i*2+1]=(ny>nx&&ny>nz?p.getZ(i):p.getY(i))/scale;
  }
  o.geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));o.material.map=map;o.material.needsUpdate=true;
 });
}
