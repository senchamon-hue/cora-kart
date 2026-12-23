import {statsFor} from './vehicle-stats.ts';
export type Point = { x: number; z: number };
export type Input = { throttle: boolean; brake: boolean; steer: number; drift: boolean };
export type KartState = Point & { elevation?: number; verticalSpeed?: number; bumpCooldown?: number; racerId?: string; steering?: number; yaw: number; vx: number; vz: number; speed: number; charge: number; boosting: number; drifting: boolean; offroad: boolean; impact: number };
export const STEP = 1 / 60;
export const ROAD_HALF = 6.5;
export const WALL_HALF = 9.2;
export const neutralInput = (): Input => ({ throttle: false, brake: false, steer: 0, drift: false });
export const createKart = (p: Point, yaw: number, racerId=''): KartState => ({ ...p, yaw, racerId, vx: 0, vz: 0, speed: 0, charge: 0, boosting: 0, drifting: false, offroad: false, impact: 0 });
export function nearestTrack(p: Point, track: Point[]) {
  let bestX=track[0].x,bestZ=track[0].z,bestSquared=Infinity,index=0,bestT=0,dxBest=1,dzBest=0,lengthBest=1;
  for (let i = 0; i < track.length; i++) {
    const a = track[i], b = track[(i + 1) % track.length];
    const dx = b.x - a.x, dz = b.z - a.z, length2 = dx * dx + dz * dz;
    if(length2===0)continue;
    const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.z - a.z) * dz) / length2));
    const x = a.x + dx * t, z = a.z + dz * t;
    const ex=p.x-x,ez=p.z-z,distanceSquared=ex*ex+ez*ez;
    if(distanceSquared<bestSquared){
      bestX=x;bestZ=z;bestSquared=distanceSquared;index=i;bestT=t;
      dxBest=dx;dzBest=dz;lengthBest=length2;
    }
  }
  const length=Math.sqrt(lengthBest);
  return {x:bestX,z:bestZ,distance:Math.sqrt(bestSquared),index,t:bestT,tx:dxBest/length,tz:dzBest/length};
}
export function stepKart(s: KartState, input: Input, dt: number, track: Point[], obstacles: (Point & { radius: number })[] = [], aiPace=1) {
  const stats=statsFor(s.racerId);
  s.bumpCooldown=Math.max(0,(s.bumpCooldown??0)-dt);
  s.verticalSpeed=(s.verticalSpeed??0)-9.8*dt;s.elevation=Math.max(0,(s.elevation??0)+s.verticalSpeed*dt);
  if(s.elevation===0)s.verticalSpeed=0;
  s.impact = Math.max(0, s.impact - dt);
  s.boosting = Math.max(0, s.boosting - dt);
  const near = nearestTrack(s, track);
  s.offroad = near.distance > ROAD_HALF;
  const wasDrifting = s.drifting;
  s.drifting = input.drift && Math.abs(input.steer) > .1 && s.speed > 7 && !s.offroad;
  if (s.drifting) s.charge = Math.min(1.6, s.charge + dt);
  else {
    // Only a deliberate release awards a boost, never a wall hit or grass exit.
    if (wasDrifting && !input.drift && s.charge >= .65 && !s.offroad && s.speed > 5) s.boosting = .85 + Math.min(s.charge, 1.6) * .25;
    s.charge = 0;
  }
  const limit = s.offroad ? stats.grass : s.boosting > 0 ? stats.boost : stats.speed * aiPace;
  let accel = input.throttle ? stats.acceleration * Math.max(1,aiPace) : -Math.sign(s.speed) * 3.6;
  if (input.brake) accel = s.speed > .6 ? -24 : -7;
  if (s.boosting > 0 && !input.brake) accel += 19;
  const previousSpeed = s.speed;
  if (!input.throttle && !input.brake && Math.abs(s.speed) < .1) s.speed = 0;
  else s.speed += accel * dt;
  s.speed = Math.max(-5, Math.min(s.speed, Math.max(31,stats.boost,stats.speed*aiPace)));
  if (s.speed > limit) s.speed = Math.max(limit, previousSpeed - (s.offroad ? 25 : 8) * dt);
  const speedFactor = Math.min(1, Math.abs(s.speed) / 8);
  // A digital tap eases into a turn, then settles promptly without a long
  // steering tail. Reversals respond immediately instead of fighting the old input.
  const requested=Math.max(-1,Math.min(1,input.steer));
  const previousSteer=s.steering??0;
  const start=requested*previousSteer<0?0:previousSteer;
  const response=requested===0?25:90;
  s.steering=start+(requested-start)*(1-Math.exp(-dt*response));
  if(Math.abs(s.steering)<.005||speedFactor<.01)s.steering=0;
  const highSpeedSteer=s.drifting?1:1-.18*Math.max(0,Math.min(1,(Math.abs(s.speed)-8)/15));
  s.yaw -= s.steering * (s.drifting ? stats.drift : stats.handling) * highSpeedSteer * speedFactor * Math.sign(s.speed) * dt;
  const grip = s.drifting ? 3.5 : stats.grip;
  const blend = 1 - Math.exp(-grip * dt);
  s.vx += (Math.sin(s.yaw) * s.speed - s.vx) * blend;
  s.vz += (Math.cos(s.yaw) * s.speed - s.vz) * blend;
  s.x += s.vx * dt; s.z += s.vz * dt;
  const boundary = nearestTrack(s, track);
  if (boundary.distance > WALL_HALF - .75) {
    const nx = (s.x - boundary.x) / boundary.distance, nz = (s.z - boundary.z) / boundary.distance;
    s.x = boundary.x + nx * (WALL_HALF - .75); s.z = boundary.z + nz * (WALL_HALF - .75);
    const outward = s.vx * nx + s.vz * nz;
    if (outward > 0) {
      // Preserve most along-wall momentum, with a clear inward rebound. Align
      // the driven heading too, so throttle cannot immediately glue us back on.
      const tangentX = s.vx - outward * nx, tangentZ = s.vz - outward * nz;
      const rebound = Math.max(2.8, outward * .65);
      s.vx = tangentX * .92 - rebound * nx;
      s.vz = tangentZ * .92 - rebound * nz;
      const direction = s.speed < 0 ? -1 : 1;
      s.speed = Math.hypot(s.vx, s.vz) * direction;
      s.yaw = Math.atan2(s.vx * direction, s.vz * direction);
      s.x -= nx * .2; s.z -= nz * .2;
      s.boosting = 0; s.steering=0; s.impact = .25;
    }
    s.charge = 0; s.drifting = false;
  }
  for (const o of obstacles) {
    const distance = Math.hypot(s.x - o.x, s.z - o.z), min = o.radius + .8;
    if (distance < min) {
      const nx = distance > .001 ? (s.x - o.x) / distance : 1, nz = distance > .001 ? (s.z - o.z) / distance : 0;
      s.x = o.x + nx * min; s.z = o.z + nz * min;
      const outward = s.vx * nx + s.vz * nz;
      if (outward < 0) { s.vx -= outward * nx; s.vz -= outward * nz; s.speed *= .45; }
      s.impact = .25; s.charge = 0;
    }
  }
}
