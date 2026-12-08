import * as THREE from 'three';

export function makeSunnySky(){
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=512;
 const ctx=canvas.getContext('2d')!;
 const gradient=ctx.createLinearGradient(0,0,0,512);
 gradient.addColorStop(0,'#398ddd');gradient.addColorStop(.55,'#83c7ef');gradient.addColorStop(1,'#d4ecee');
 ctx.fillStyle=gradient;ctx.fillRect(0,0,1024,512);
 const glow=ctx.createRadialGradient(760,110,5,760,110,180);
 glow.addColorStop(0,'rgba(255,250,209,1)');glow.addColorStop(.18,'rgba(255,246,186,.93)');glow.addColorStop(.48,'rgba(255,244,196,.34)');glow.addColorStop(1,'rgba(255,244,196,0)');
 ctx.fillStyle=glow;ctx.fillRect(570,0,380,300);
 ctx.beginPath();ctx.arc(760,110,27,0,Math.PI*2);ctx.fillStyle='#fff9d9';ctx.fill();
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;return texture;
}
