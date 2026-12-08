import * as THREE from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import data from './road-boundaries.json' with {type:'json'};

export type RoadLayer=keyof typeof data.layers;
export const roadBoundaryData=data;
export function roadLayerGeometry(name:RoadLayer,y:number,height=0){
 const geometries:THREE.BufferGeometry[]=[];
 for(const polygon of data.layers[name]){
  // Shape coordinates use -z so rotation puts the upper surface facing +y.
  const shape=new THREE.Shape(polygon.outer.map(([x,z])=>new THREE.Vector2(x,-z)));
  for(const hole of polygon.holes)shape.holes.push(new THREE.Path(hole.map(([x,z])=>new THREE.Vector2(x,-z))));
  const geometry=height>0?new THREE.ExtrudeGeometry(shape,{depth:height,bevelEnabled:false,steps:1}):new THREE.ShapeGeometry(shape);
  geometry.rotateX(-Math.PI/2).translate(0,y,0);
  const flat=geometry.index?geometry.toNonIndexed():geometry;
  if(flat!==geometry)geometry.dispose();
  geometries.push(flat);
 }
 const merged=mergeGeometries(geometries);
 if(!merged)throw new Error(`Cannot construct road layer ${name}`);
 geometries.forEach(g=>g.dispose());return merged;
}
