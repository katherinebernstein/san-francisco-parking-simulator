"""Project the adjacent street segments onto the Union Street axes."""
from union_data import rows, axes, OUT
import json

# Smaller street records end at alleys, which are not through routes in the game.
segments = [
    ('Filbert', [5507000], 25494000,25440000),
    ('Green', [6458000],25433000,25417000),
    ('Taylor', [12454000,12455000],25494000,25437000),
    ('Taylor', [12452000,12453000],25437000,25433000),
    ('Mason', [8827000,8828000],25440000,25427000),
    ('Mason', [8824000,8825000,8826000],25427000,25417000),
    ('Union', [12850000,12851000],25427000,25423000),
    ('Union', [12848000,12849000],25423000,25365000),
    ('Union', [12843000,12844000,12845000,12846000,12847000],25365000,25343000),
    ('Green', [6455000,6456000,6457000],25417000,25412000),
    ('Green', [6454000],25412000,25352000),
    ('Green', [6451000,6452000,6453000],25352000,25326000),
    ('Powell', [10695000],25423000,25412000),
    ('Stockton', [12213000],25365000,25352000),
    ('Grant', [6404000],25343000,25326000),
    ('Filbert', [5504000,5505000,5506000],25440000,25425000),
    ('Filbert', [5503000],25425000,25366000),
    ('Filbert', [5499000,5500000,5501000,5502000],25366000,25349000),
    ('Stockton', [12214000],25366000,25365000),
    ('Grant', [6405000,6406000],25349000,25343000)]
kinds={'Residential Permit Parking':'permit','No Parking':'noParking',
       'Driveways & Curb Ramps':'driveway','Transit Vehicle Loading':'transit',
       'General Parking':'general','Commercial Loading':'loading',
       'General/Passenger Loading':'passenger','Accessible Parking':'accessible',
       'Special Use':'special'}
ids=[i for _,parts,*_ in segments for i in parts]
sql=','.join("'"+str(i)+"'" for i in ids+[12852000])
streets=rows('3psu-pn9h','cnn,line,f_node_cnn,t_node_cnn',f'cnn in ({sql}) AND active')
points={}
for s in streets:
    for key,i in [('f_node_cnn',0),('t_node_cnn',-1)]:
        points[int(float(s[key]))]=s['line']['coordinates'][i]
heights=rows('vd6w-dq8r','cnn,elevation_sfcd_ft','cnn in ('+','.join(map(str,points))+')')
elevation={int(float(s['cnn'])):float(s['elevation_sfcd_ft']) for s in heights}
curbs=rows('atn5-adnf','street_cnn,cz_primary_curb_policy,shape',f'street_cnn in ({sql})')
_,base=axes(points[25437000],points[25427000])
blocks=[]
for name,parts,start,end in segments:
    length,local=axes(points[start],points[end])
    vertical=name in ('Taylor','Mason','Powell','Stockton','Grant')
    size=105 if vertical else 147
    x,z=base(points[start])
    curblines=[]
    for k in curbs:
        if int(k['street_cnn']) not in parts:continue
        pts=[local(pt) for pt in k['shape']['coordinates']]
        a,b=min(pts)[0],max(pts)[0]
        side=1 if sum(q[1] for q in pts)>0 else -1
        curblines.append([side,round(a*size/length,2),round(b*size/length,2),kinds[k['cz_primary_curb_policy']]])
    def height(node):
        return round((elevation[node]-elevation[25437000])*.3048,3)
    blocks.append(dict(name=name,x=round(x/147)*147,z=round(z/105)*105,vertical=vertical,
                       length=size,heights=[height(start),height(end)],cnn=parts,curbs=sorted(curblines)))
OUT.with_name('district.json').write_text(json.dumps(blocks,separators=(',',':'))+'\n')
