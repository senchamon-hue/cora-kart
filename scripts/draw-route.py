"""Render the actual OSM-derived circuit as a reviewable, attributed diagram."""
import json
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon

root=Path(__file__).resolve().parents[1]
d=json.loads((root/'public/data/bayside.json').read_text())
fig,ax=plt.subplots(figsize=(10,11),dpi=160)
fig.patch.set_facecolor('#f5f4eb');ax.set_facecolor('#f5f4eb')
for green in d['greens']:ax.add_patch(Polygon(green['points'],closed=True,facecolor='#dae6d2',edgecolor='none'))
for b in d['buildings']:ax.add_patch(Polygon(b['points'],closed=True,facecolor='#f4b64e' if b['home'] else '#d5d6cf',edgecolor='#bcbdba',linewidth=.3))
for r in d['contextRoads']:
 x,z=zip(*r['points']);ax.plot(x,z,c='#c5ccca',lw=3,zorder=1,solid_capstyle='round')
route=d['route']+[d['route'][0]];x,z=zip(*route)
ax.plot(x,z,c='#204a4b',lw=10,zorder=2,solid_joinstyle='round')
ax.plot(x,z,c='#f4cf68',lw=5,zorder=3,solid_joinstyle='round')
# New driving order from the same grid: north on Verbena, then the former
# final road sections in reverse order.
sections=[d['segments'][0],*reversed(d['segments'][1:])]
for i,section in enumerate(sections):
 p=section['points'];mid=p[len(p)//2];
 if i==3:mid=[p[1][0]-3,p[1][1]-1]
 ax.text(mid[0],mid[1],str(i+1),ha='center',va='center',fontsize=12,fontweight='bold',color='#f8f5e6',bbox=dict(boxstyle='circle,pad=.4',fc='#204a4b',ec='#f5f4eb',lw=2),zorder=5)
hx,hz=d['homeCenter'];ax.scatter([hx],[hz],s=80,c='#ed7853',edgecolors='#fff9e7',linewidths=2,zorder=7)
ax.annotate("Cora’s house\nFirst house model · photos received",xy=(hx,hz),xytext=(hx-85,hz-53),color='#204a4b',fontsize=10,fontweight='bold',arrowprops=dict(arrowstyle='-',color='#204a4b',lw=1.3),bbox=dict(boxstyle='round,pad=.65',fc='#fff9e7',ec='#d7dace'),zorder=8)
a,b=route[0],route[1]
ax.annotate('',xy=(a[0]+(b[0]-a[0])*.25,a[1]+(b[1]-a[1])*.25),xytext=(a[0]+(b[0]-a[0])*.9,a[1]+(b[1]-a[1])*.9),arrowprops=dict(arrowstyle='->',color='#204a4b',lw=2),zorder=7)
ax.text(-145,390,'N ↑',ha='left',va='center',fontsize=12,fontweight='bold',color='#204a4b')
ax.plot([-140,-40],[415,415],c='#204a4b',lw=2);ax.plot([-140,-140],[412,418],c='#204a4b',lw=2);ax.plot([-40,-40],[412,418],c='#204a4b',lw=2);ax.text(-90,430,'100 m',ha='center',fontsize=9,color='#204a4b')
ax.set_xlim(-155,355);ax.set_ylim(445,-85);ax.set_aspect('equal');ax.axis('off')
fig.subplots_adjust(top=.86,bottom=.18,left=.035,right=.965)
fig.text(.07,.948,'CORA KART / BAYSIDE',fontsize=22,fontweight='bold',color='#204a4b')
fig.text(.07,.914,f"First circuit layout · {d['metadata']['routeLengthMetres']/1000:.2f} km · Reversed driving direction",fontsize=11,color='#567274')
names=['Verbena Avenue (north from grid)','Bayside Boulevard North','Bayside Square North (short link)','Bayside Square West','Sarto Park → Verbena Avenue']
for i,name in enumerate(names):fig.text(.075 if i<3 else .52,.155-(i if i<3 else i-3)*.024,f'{i+1}   {name}',fontsize=10,color='#204a4b',fontweight='bold')
fig.text(.075,.06,'Roads and footprints: © OpenStreetMap contributors · ODbL',fontsize=9,color='#567274')
fig.text(.075,.04,'openstreetmap.org/copyright · Building appearance and heights are provisional.',fontsize=8,color='#567274')
fig.savefig(root/'public/route-map.svg',facecolor=fig.get_facecolor())
fig.savefig(root/'public/route-map.png',facecolor=fig.get_facecolor())
print('Saved route-map.svg and route-map.png')
