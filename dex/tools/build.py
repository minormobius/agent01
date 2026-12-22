from read import *
import html,math
from pathlib import Path
tree=set(open('tree').read().splitlines())
dest=Path('.')
posts=json.load(open('archive.json'))['posts']
alias=json.load(open('tools/aliases.json'))
alias.update({'wave.mino.mobi':'org.mino.mobi/wave','flow.mino.mobi':'mino.mobi/read/flow','ask.mino.mobi':'rite.mino.mobi/ask','cards.mino.mobi/collection/tech':'mino.mobi/cards/collection/techtree.html'})
for k in scene:
 if k.startswith('math.mino.mobi/') and 'mino.mobi/'+k.split('/')[-1] in mem and k not in mem:alias[k]='mino.mobi/'+k.split('/')[-1]
paths={k:v['p'] for k,v in space.items()}
paths.update({'cad.mino.mobi/parts':'parts','splice.mino.mobi/roadmap':'splice/roadmap','mino.mobi/draw':'draw','farm-next.mino.mobi':'farm','mino.mobi/conjectures':'conjectures','photo.mino.mobi/#/explore':'photo','minomobi.com':'lab','org.mino.mobi/wave':'wave','mino.mobi':'index.html'})
for f in sorted(tree):
 if re.fullmatch(r'lab/www/[^/]+/index.html',f):
  name=f.split('/')[2]; k='minomobi.com/'+name
  mem[k]=dict(top='factory',wing='factory',kind='app',n=name,d='',extra=True)
  paths[k]=f[:-11]
  alias['mino.mobi/'+name]=k
for k in scene:
 if k.startswith('poll.mino.mobi/'):alias[k]='poll.mino.mobi'
 if k.startswith('poke.mino.mobi/'):alias[k]=k.replace('poke.mino.mobi','mino.mobi/pokemon')
for i in space.values():
 if i['fate']=='content' and i['p'].split('/')[0] in ['pokemon','human','judgment','sci','seven','words','stride','tape','table','foam','mega','tjs','b','torus','silk','polis','read','hoof','hoop','clock','del','kata','ana','four','splice','rite','mappa','chat','tide','cards','packages']:
  k=i['u'].replace('https://','').rstrip('/')
  if k in mem:continue
  if any(paths.get(h)==i['p'] for h in mem):continue
  paths[k]=i['p']
  mem[k]=dict(top=i['top'],wing=i['wing'],kind=i['kind'],n=i['n'],d='',extra=True)
# find public historical pages with their own file
for k in list(scene):
 if k in mem or k in alias or 'poll.mino.mobi/' in k:continue
 v=scene[k]; key=v['lives_at'] or k
 base,*rest=key.split('/'); part='/'.join(rest)
 if key in mem:alias[k]=key;continue
 parent=base
 while '/' in key:
  key=key.rsplit('/',1)[0]
  if key in mem:parent=key;break
 p=(paths.get(base,base.split('.')[0])+'/' if base!='mino.mobi' else '')+part
 if p.startswith('miniphim/'):p=p.replace('miniphim/','miniphim/site/')
 if k=='math.mino.mobi/conjectures/generate':p='conjectures/generate'
 p={'mino.mobi':'index.html','torus.mino.mobi/fortress':'torus/fortress','games.mino.mobi/atom4/force':'four/atom/force','g.mino.mobi/garden/breed':'clock/garden/breed','g.mino.mobi/garden/metrics':'clock/garden/metrics'}.get(k,p.rstrip('/'))
 if p in paths.values() and k!='mino.mobi' and any(h in mem and o==p for h,o in paths.items()):
  alias[k]=next(h for h,o in paths.items() if o==p and h in mem);continue
 if p+'/index.html' in tree or p+'.html' in tree or k=='mino.mobi':
  m=mem.get(parent,{})
  mem[k]=dict(top=m.get('top','meta'),wing=m.get('wing','about'),kind=m.get('kind',''),n=part.split('/')[-1] or base.split('.')[0],d='',extra=True)
  paths[k]=p
 else:
  if parent in mem:alias[k]=parent
  if __name__=='__main__': print('subpage',k,p,parent)
for k in ['astra','next','archive/landing-2026-09']:
 i=space[k];name=i['u'].replace('https://','').rstrip('/')
 mem[name]=dict(top='meta',wing='about',kind='meta',n=i['n'],d='',extra=True)
 paths[name]=i['p']
def resolve(p):
 if p in tree:return p
 if p+'.html' in tree:return p+'.html'
 if p+'/index.html' in tree:return p
 first,_,rest=p.partition('/')
 for add in ['public','web','www','apps/web','site']:
  part='/'.join(filter(None,[first,add,rest]))
  if part+'/index.html' in tree:return part
 return p
paths={k:resolve(p) for k,p in paths.items() if k in mem}
def readmeta(p):
 f=Path('repo')/(p if p.endswith('.html') else p+'/index.html')
 if not f.exists(): return '',''
 ss=f.read_text(errors='replace')[:16000]
 def extract(pattern):
  m=re.search(pattern,ss,re.I|re.S)
  return ' '.join(html.unescape(m[1]).split()) if m else ''
 return extract(r'<title>(.*?)</title>'),extract(r"""<meta\s+(?:name|property)=["'](?:og:)?description["']\s+content="(.*?)" """.strip())
if __name__=='__main__':
 for k,m in mem.items():
  if not m['d'] or len(m['d'])<28:
   print(k,paths[k],*map(lambda a:a[:140],readmeta(paths[k])))
 print('unmatched',[(a,b) for a,b in paths.items() if b not in tree and not any(i.startswith(b+'/') for i in tree)])
 print('dupes',[(p,[i for i,v in paths.items() if v==p]) for p,t in collections.Counter(paths.values()).items() if t>1])
 print([k for k in set(j for i in posts for j in i['sites']) if k not in alias and k not in mem])
for key,topic,about in [
 ('mino.mobi/iceberg','about','An interactive iceberg atlas that arranged the websites by commit count. Double-clicking rolled a new landscape.'),
 ('maestro.mino.mobi','bench','An eight-bit music composer with an option to publish compositions to AT Protocol.'),
 ('slice.mino.mobi','about','An early landing page with a clickable helix, documented in a Bluesky post.'),
 ('cat.mino.mobi','bluesky','A page called cATProto that followed cats on the Bluesky firehose.')]:
 mem[key]=dict(wing=topic,n=key.split('/')[-1].split('.')[0],d=about,kind='app',top='sites',extra=True)
 paths[key]='cat' if key.startswith('cat.') else ''
 alias.pop(key,None)
for key in mem:alias.pop(key,None)
featured='b.mino.mobi four.mino.mobi mino.mobi/read/pendragon mino.mobi/noise reef.mino.mobi g.mino.mobi/scape borges.mino.mobi judge.mino.mobi g.mino.mobi/garden hoop.mino.mobi minomobi.com mino.mobi/labglass mino.mobi/cards torus.mino.mobi o.mino.mobi farm.mino.mobi photo.mino.mobi/prism studio.mino.mobi mino.mobi/orrery atlas.mino.mobi eu.mino.mobi mino.mobi/draw mino.mobi/phylo mino.mobi/read/iching'.split()
leads="""A guide to the Bluesky tools on mino.mobi, from feed builders to social network maps.|Atmosphere began in May 2026 as a home for tools that worked with the same network but lived at separate addresses. Its original address was atmosphere.mino.mobi. Within days it had acquired the shorter b.mino.mobi, and on June 4 the code and deployment followed the new name.|The collection changes with the scale of the question. Judge describes a single account’s writing, Orbit looks at a circle of people, and the Quarter maps a wider neighborhood.
A model of a universe with four spatial dimensions, from atoms to stars.|Four starts with a change in geometry and asks how much of familiar physics can be rebuilt. A 140-element periodic table organizes the results at the scale of atoms. The stellar models then ask which of those elements a star could actually produce.|The project is spread across several sites. Ana explores how a four-dimensional world might look and Kata investigates what happens to familiar objects like rope and wire.
Fifteen centuries of Arthurian legend, mapped through stories, motifs and family trees.|Pendragon places different tellings of the Arthurian tradition side by side. The timeline follows when a story appeared. A second view traces the inheritance of ideas, and a comparison graph lets a reader follow the same motif across tales.|In late May and early June 2026, the comparison expanded through the Four Branches of the Mabinogi and Vita Merlini. A June 2 revision widened the motif view from 42 entries to 179.
A browser sound generator for binaural beats, Shepard tones and harmonic overtones.|Noise plays with the difference between a signal and what a listener hears. In a binaural beat, each ear receives a slightly different frequency. A Shepard tone layers tones an octave apart to create the impression of a pitch that keeps climbing or falling.|The first version supported background playback. A day later the project added harmonics, Shepard tones, comb filtering and a service worker for use as a web app.
A gallery of procedurally generated sea creatures that learns from each swipe.|Reef turns the problem of recognizing a creature into a game. Each candidate is built from voxels in a small three-dimensional grid. A few strokes of the generator can produce the silhouette of a ray, an eel or a jellyfish.|The verdicts supply training examples for a neural cellular automaton. The experiment asks how much of a recognizable animal can emerge from local interactions between the blocks.
A first-person world wrapped around a torus, built for solo or multiplayer exploration.|The ground curves away in two directions. A player can jump through the central hole and land on the opposite inner rim. Keeping the camera upright on that trip was a recurring problem during development.|The March 31 changes document the transition from a flat-looking maze to GPU-rendered terrain, followed by several revisions to the camera’s frame of reference.
Seven robot storytellers aboard the Tabard tell a tale that never ends.|The Book of Sand assigns its seven maintenance robots names and temperaments drawn from the wandering stars of medieval astronomy. The crew takes turns telling a story aboard the ship.|A deterministic generator makes it possible to revisit a telling. The site annotates each one with a mythograph, a structural account of the story the reader is about to encounter.
A public study of how people judge the work they make with software agents.|Judgment uses the mino.mobi collection as a case study. Its experiments put several different kinds of evidence side by side, including the time spent revisiting a site, what changed in the code and the response to posts about it.|The Scene table and its companion maps are primary sources for Minodex. The table preserves addresses that changed over time and distinguishes the reception of a first post from later attention.
A branching gallery of digital organisms, where each fork grows the family tree.|Garden collects the organisms made with Fluoddity. The record for each organism lives on its author’s personal data server. Opening one in the playground and publishing a variation adds a branch to its lineage.
A game set inside a rotating space habitat, with a working economy and a living ecosystem.|Hoop is the playable side of a wider study of an O’Neill cylinder. The player moves from the central nave through six faction wards and down into the rind. A quest draws on a changing pool of material published through AT Protocol.|The satellite projects model individual parts of the ship, from the movement of material through its factories to the stability of the food web.
A site factory that turns Bluesky requests into working websites.|A person asks for a site in a public mention. An agent builds the page and replies with its address. A follow-up in the same thread can become a revision to the original site.|The resulting pages share the minomobi.com domain. The factory keeps them separate from the services on mino.mobi.
A peer-to-peer workbench for exploring biotech data with SQL and Python.|Labglass brings a database and a Python runtime into a browser tab. DuckDB handles queries while Pyodide runs Python. Notebooks can stay local or travel between collaborators over WebRTC.
A Wikipedia card game that uses neural embeddings to connect articles.
A collection of games on boards that wrap around in both directions.
A portrait of a Bluesky account and the 24 people it interacts with most.
An AT Protocol farming game with real-time crops, mining and alchemy.
A live camera filter that simulates halos and refraction through a prism.
A collection of browser animations and music played on a modeled piano.
A map that groups the mino.mobi sites by what people do with them.
An interactive map that redraws North America into thirteen superstates.
A model of the ice, tides and hidden ocean of Jupiter’s moon Europa.
A drawing game that scores the regularity of freehand shapes.
An interactive explorer for the branches of the Open Tree of Life.
An open English translation of the Zhouyi alongside the Chinese text.""".splitlines()
assert len(featured)==len(leads)
editor={k:l.split('|') for k,l in zip(featured,leads)}
names={'minomobi.com':'Site Factory','mino.mobi':'mino.mobi','mino.mobi/cards':'Wiki Cards','mino.mobi/labglass':'Labglass','mino.mobi/read/iching':'I Ching','mino.mobi/phylo':'Phylo','mino.mobi/next':'Next','ai.mino.mobi':'AI Education','mino.mobi/archive/landing-2026-09':'September landing page','mino.mobi/torus':'Torus directory','mino.mobi/pokemon':'Critter Red','cards.mino.mobi/constellation':'Flavor Constellation','mino.mobi/iceberg':'Iceberg','cat.mino.mobi':'cATProto'}
blurbs={'mino.mobi/cards/collection/diffract.html':'An X-ray diffraction puzzle based on the Laue patterns of crystals.','ai.mino.mobi':'A draft course for engineers on numerical methods with an AI partner.','cards.mino.mobi/gem':'A gemstone card draw that split from the crystal growth simulation in April 2026.','cards.mino.mobi/gemwoo':'A gemstone reading table that connects mineral properties such as luster to the trigrams of the Yijing.','rind.mino.mobi/foamview':'A viewer for the foam geometry of the habitat’s outer rind.','cards.mino.mobi/wikinatomy':'A reference page for the Wiki Cards project built around Wikipedia articles.','cards.mino.mobi/constellation':'A three-dimensional map of flavor compounds built from embeddings, with an orbital camera.','zoom.mino.mobi/communities':'A community view of the Bluesky network in SimCluster.','civ.mino.mobi/view':'Particle playback for the Civ simulation.','civ.mino.mobi/timeline':'A chronological view of the Civ simulation.','civ.mino.mobi/fred':'A FRED data view in the Civ project.','math.mino.mobi/conjectures/generate':'A companion generator for the mathematical conjecture index.','mino.mobi/next':'An alternative landing page for browsing the mino.mobi catalogue.','biome.mino.mobi/cycles/stability':'An interactive stability test for food webs in the Biome model.','mino.mobi/cards/games/play':'The play surface for Wiki Cards, a game built around Wikipedia articles.'}
blurbs.update({
'mino.mobi/next':'The prototype for the current mino.mobi landing page. Its former address now points back to the homepage.',
'fin.mino.mobi/stocks':'A browser workbench for looking up stock symbols, plotting prices and inspecting market data on AT Protocol.',
'fin.mino.mobi/bogo':'A local guide to ice cream deals in the Finance collection.',
'pod.mino.mobi/room':'A WebRTC recording room for bringing podcast guests together in one live session.',
'pod.mino.mobi/listen':'The player for listening to individual shows published through Pod.',
'pod.mino.mobi/prod':'A multitrack editor that opens Pod recording sessions, assembles clips and exports episodes.',
'g.mino.mobi/helix':'A calendar that winds time into a helix. Zooming in reveals finer divisions of the spiral.',
'g.mino.mobi/hourglass':'A WebGPU hourglass that simulates individual grains of sand passing through a narrow opening.',
'g.mino.mobi/mol':'A browser simulation of molecular dynamics in the WebGPU gallery.',
'g.mino.mobi/corn':'A WebGPU popcorn simulation on a torus. A tap sets off a chain reaction.',
'ar.mino.mobi':'An augmented reality laboratory. Its Laue diffraction experiment connects two phones in a shared room.',
'rind.mino.mobi/ops':'A navigator for the cylinder’s production network, showing how operations connect across a repeating structure.',
'rind.mino.mobi/upperrind':'An interactive view of the upper rind, with six operations above and six engines below connected by ring loops.',
'biome.mino.mobi/over':'A living forest in the closed ecosystem of the O’Neill cylinder.',
'mino.mobi/pokemon/pong':'An experiment in paddle play that puts the spin of the ball at the center of a rally.',
'mino.mobi/pokemon/qwop':'A four-key swimming game in which each key controls one of the creature’s four cilia.',
'mino.mobi/pokemon/qgol':'A four-key control experiment built around Conway’s Game of Life.',
'mino.mobi/pokemon/griddle':'A four-key arcade game about handling pancakes on a griddle.',
'mino.mobi/pokemon/mimic':'A game of dueling marionettes in the Critter Red collection.',
'mino.mobi/pokemon/flag':'An interactive instrument for exploring how cilia produce motion.',
'mino.mobi/pokemon/armline':'A control experiment that assigns four keys to an arm with six axes.',
'mino.mobi/pokemon/graze':'A game in which four cilia and a bucket connect the player to a food web.',
'minomobi.com/miniphim':'The original Site Factory address of Miniphim. The project later moved to its own subdomain.'
})
