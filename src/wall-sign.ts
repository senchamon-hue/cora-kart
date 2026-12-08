import * as THREE from 'three';
export function makeWallSign(title:string,subtitle:string,width:number,height:number){
 const root=new THREE.Group();root.name=`wall sign: ${title}`;
 const backing=new THREE.Mesh(new THREE.BoxGeometry(width,height,.14),new THREE.MeshStandardMaterial({color:'#173b3f',roughness:.8}));root.add(backing);
 if(typeof document==='undefined')return root;
 const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=384;const ctx=canvas.getContext('2d')!;
 ctx.fillStyle='#173b3f';ctx.fillRect(0,0,1536,384);ctx.strokeStyle='#f7d67a';ctx.lineWidth=12;ctx.strokeRect(12,12,1512,360);
 ctx.fillStyle='#fff4d9';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 94px Arial';
 ctx.fillText(title,768,subtitle?148:192,1430);if(subtitle){ctx.font='bold 48px Arial';ctx.fillStyle='#f7d67a';ctx.fillText(subtitle,768,266,1430);}
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 const face=new THREE.Mesh(new THREE.PlaneGeometry(width-.035,height-.035),new THREE.MeshBasicMaterial({map:texture}));face.position.z=-.081;face.rotation.y=Math.PI;root.add(face);return root;
}
