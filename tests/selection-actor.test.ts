import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {makeSelectionActor} from '../src/selection-actor.ts';
import {makePeanutHotdog} from '../src/peanut.ts';
import {makeCarolineLeaf} from '../src/caroline.ts';
import {makeSeanRangeRover} from '../src/sean.ts';
import {makeKeelinJeep} from '../src/keelin.ts';
import {makeEllieDonut} from '../src/ellie.ts';
import {makeSaoirseBus} from '../src/saoirse.ts';
import {makeSenchaCoupe} from '../src/sencha.ts';
import {makeCoraTrike} from '../src/cora.ts';

for(const id of ['sencha','cora','saoirse','ellie','keelin','sean','caroline','peanut'])test(`${id} selection rig moves continuously with finite geometry and no copied seats`,()=>{
 const source=id==='peanut'?makePeanutHotdog():id==='caroline'?makeCarolineLeaf():id==='sean'?makeSeanRangeRover():id==='keelin'?makeKeelinJeep():id==='ellie'?makeEllieDonut():id==='sencha'?makeSenchaCoupe():id==='saoirse'?makeSaoirseBus():makeCoraTrike();const actor=makeSelectionActor(id,source.root.getObjectByName('driver')!);
 assert(actor.root.getObjectByName('selection-head')!.children.length>0,'head geometry must be present');
 let count=0;actor.root.traverse(o=>{if(o instanceof THREE.Mesh){count++;assert(!(o.geometry instanceof THREE.BoxGeometry)||['vlog-phone-prop','reading-book','floor-mop'].includes(o.parent?.name??''));for(const x of o.geometry.attributes.position.array)assert(Number.isFinite(x));}});assert(count>10);
 if(id==='caroline'){assert(actor.root.getObjectByName('mop-head'));}
 if(id==='sean'){assert(actor.root.getObjectByName('reading-book'));assert(actor.root.getObjectByName('reading-cigarette'));}
 if(id==='keelin')assert(actor.root.getObjectByName('vlog-phone'));
 actor.update(.1);actor.root.updateMatrixWorld(true);const before=actor.root.toJSON().object;
 actor.update(.7);actor.root.updateMatrixWorld(true);assert.notDeepEqual(actor.root.toJSON().object,before);
 for(let t=0;t<15;t+=.05){actor.update(t);actor.root.updateMatrixWorld(true);actor.root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)));}
 const wings:THREE.Object3D[]=[];actor.root.traverse(o=>{if(o.name==='pixie-wing')wings.push(o);});assert.equal(wings.length,id==='cora'?2:0);
 actor.dispose();
});
