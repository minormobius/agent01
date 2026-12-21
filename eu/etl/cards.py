"""Generate small landing-page details from the display rasters."""
from PIL import Image
from pathlib import Path
path=Path(__file__).resolve().parents[1]/'public'
for key,source,cx,cy,w in [
    ('pwyll','12ESPWYCOL01',.425,.452,.455),
    ('conamara','12ESCHAOS_01',.48,.50,.133),
    ('yelland','12ESWEDGE_01',.58,.405,.072),
    ('rhad','19ESRHADAM01',.445,.50,.185),
    ('cilix','15ESCILIXS02',.406,.47,.34),
    ('agenor','17ESAGENOR03',.36,.416,.079),
    ('dark','14ESDRKSPT01',.47,.5,.125),
    ('powys','15ESRELIEF02',.48,.50,.28)]:
    im=Image.open(path/'data'/(source+'.webp'))
    x,y=cx*im.width,cy*im.height
    a=w*im.width/2
    detail=im.crop((round(x-a),round(y-a*.68),round(x+a),round(y+a*.68)))
    print(key,detail.getchannel('A').histogram()[0]/(detail.width*detail.height))
    detail.convert('L').resize((720,490)).save(path/(key+'.webp'),quality=92)
