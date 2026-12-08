import {test} from 'node:test';
import assert from 'node:assert/strict';
import {TouchInput,drivingInput,renderPixelRatio} from '../src/controls.ts';

test('touch steering, drift and brake can be held independently, with brake overriding auto acceleration',()=>{
 const touch=new TouchInput(),keys=new Set<string>();
 assert.deepEqual(drivingInput(keys,touch,true),{throttle:true,brake:false,steer:0,drift:false});
 touch.press(11,'left');touch.press(12,'drift');touch.press(13,'brake');
 assert.deepEqual(drivingInput(keys,touch,true),{throttle:false,brake:true,steer:-1,drift:true});
 touch.release(13);
 assert.deepEqual(drivingInput(keys,touch,true),{throttle:true,brake:false,steer:-1,drift:true});
 touch.release(12);assert.equal(drivingInput(keys,touch,true).drift,false);assert.equal(drivingInput(keys,touch,true).steer,-1);
 touch.release(11);assert.equal(drivingInput(keys,touch,true).steer,0);
});

test('lifting or cancelling one finger does not release another finger holding the same control',()=>{
 const touch=new TouchInput();touch.press(1,'right');touch.press(2,'right');touch.release(1);
 assert(touch.held('right'));assert.equal(drivingInput(new Set(),touch,false).steer,1);
 touch.release(2);assert.equal(drivingInput(new Set(),touch,false).steer,0);
 touch.press(3,'brake');touch.press(3,'left');assert.equal(touch.held('brake'),false);assert(touch.held('left'));
});

test('manual touch throttle and keyboard driving remain usable; cancellation clears all touch actions',()=>{
 const touch=new TouchInput(),keys=new Set<string>();
 assert.equal(drivingInput(keys,touch,false).throttle,false);touch.press(1,'throttle');assert(drivingInput(keys,touch,false).throttle);
 touch.press(2,'right');touch.press(3,'drift');touch.clear();
 assert.deepEqual(drivingInput(keys,touch,false),{throttle:false,brake:false,steer:0,drift:false});
 keys.add('KeyW');keys.add('ArrowLeft');keys.add('Space');assert.deepEqual(drivingInput(keys,touch,false),{throttle:true,brake:false,steer:-1,drift:true});
 keys.add('ArrowDown');assert.equal(drivingInput(keys,touch,false).throttle,false);assert(drivingInput(keys,touch,false).brake);
});

test('opposite steering inputs cancel rather than creating an invalid steering magnitude',()=>{
 const touch=new TouchInput();touch.press(1,'left');touch.press(2,'right');
 assert.equal(drivingInput(new Set(),touch,true).steer,0);
 touch.release(1);assert.equal(drivingInput(new Set(['KeyD']),touch,false).steer,1);
});

test('retina iPad rendering stays within the touch pixel budget while desktop quality is preserved',()=>{
 for(const [width,height,dpr] of [[1024,768,2],[1366,1024,2],[1180,820,2],[844,390,3]]){
  const low=renderPixelRatio(width,height,dpr,true,true),standard=renderPixelRatio(width,height,dpr,false,true);
  assert(width*height*low*low<=900_001);assert(width*height*standard*standard<=1_800_001);assert(low<=1);assert(standard<=1.5);assert(low<=standard);
 }
 assert.equal(renderPixelRatio(1920,1080,2,false,false),1.5);
 assert.equal(renderPixelRatio(1920,1080,2,true,false),1);
});
