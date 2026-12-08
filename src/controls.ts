import type {Input} from './physics.ts';
export type TouchAction='left'|'right'|'brake'|'drift'|'throttle';

// Track each finger separately: releasing a brake finger must not release the
// steering/drift fingers, and a cancelled gesture must never leave a pedal held.
export class TouchInput {
  pointers=new Map<number,TouchAction>();
  press(pointerId:number,action:TouchAction){this.pointers.set(pointerId,action);}
  release(pointerId:number){this.pointers.delete(pointerId);}
  clear(){this.pointers.clear();}
  held(action:TouchAction){for(const value of this.pointers.values())if(value===action)return true;return false;}
}
export function drivingInput(keys:ReadonlySet<string>,touch:TouchInput,autoAccelerate:boolean):Input{
  const brake=keys.has('KeyS')||keys.has('ArrowDown')||touch.held('brake');
  return {
    throttle:!brake&&(autoAccelerate||keys.has('KeyW')||keys.has('ArrowUp')||touch.held('throttle')),
    brake,
    steer:Number(keys.has('KeyD')||keys.has('ArrowRight')||touch.held('right'))-Number(keys.has('KeyA')||keys.has('ArrowLeft')||touch.held('left')),
    drift:keys.has('Space')||touch.held('drift'),
  };
}
export function renderPixelRatio(width:number,height:number,dpr:number,low:boolean,touchDevice:boolean){
  const cap=low?1:1.5;
  const budgetCap=touchDevice?Math.sqrt((low?900_000:1_800_000)/Math.max(1,width*height)):cap;
  return Math.max(.25,Math.min(dpr,cap,budgetCap));
}
