// One source of truth for the simulation and character selector. Speeds are m/s.
export type VehicleStats={speed:number;acceleration:number;handling:number;grip:number;drift:number;grass:number;boost:number;mass:number;trait:string};
const standard:VehicleStats={speed:21,acceleration:11,handling:1.3,grip:12,drift:1.77,grass:9,boost:29,mass:1,trait:'Balanced'};
export const vehicleStats:Record<string,VehicleStats>={
 sencha:{...standard,speed:23,acceleration:10.5,handling:1.2,grip:10.5,mass:1.15,trait:'Fast coupé'},
 saoirse:{...standard,speed:20.5,acceleration:9.8,handling:1.17,grip:14,mass:1.65,trait:'Heavyweight'},
 ellie:{...standard,speed:21,acceleration:11.5,handling:1.43,drift:1.99,trait:'Drift specialist'},
 keelin:{...standard,speed:20.5,acceleration:10.8,handling:1.3,grip:15,grass:12,mass:1.2,trait:'Grass grip'},
 caroline:{...standard,speed:20.5,acceleration:13,handling:1.4,grip:14,mass:1.05,trait:'Quick & steady'},
 sean:{...standard,speed:22,acceleration:11.3,handling:1.23,grip:13,mass:1.5,trait:'Power cruiser'},
 peanut:{...standard,speed:20,acceleration:14,handling:1.48,grip:13,mass:.8,trait:'Nimble sprinter'},
 cora:{...standard,speed:21,acceleration:12,handling:1.38,grip:15,boost:31,mass:.9,trait:'Rocket boost'},
};
export const statsFor=(id='')=>vehicleStats[id]??standard;
