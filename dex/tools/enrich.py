from build import *
def cap(s):return s[:1].upper()+s[1:]
from urllib.parse import urljoin,urlparse
from html.parser import HTMLParser
class Links(HTMLParser):
 def handle_starttag(self,tag,attrs):
  if tag=='a' and dict(attrs).get('href'):self.urls.append(dict(attrs)['href'])
def enrich(sites):
 for k,a in sites.items():
  if '/' in a['name'] and a['extra'] and a['group']!='factory':
   a['name']=' · '.join(cap(part.replace('-',' ')) for part in a['name'].split('/'))
  a['links']=[]
  p=a['path']
  if not p or not a['url']:continue
  f=Path('repo')/(p if p.endswith('.html') else p+'/index.html')
  if not f.exists():continue
  parser=Links();parser.urls=[]
  try:parser.feed(f.read_text(errors='replace'))
  except:continue
  url=a['url']
  if not url.endswith('.html'):url=url.rstrip('/')+'/'
  for ref in parser.urls:
   if ref.startswith(('#','?','javascript:')):continue
   try:u=urlparse(urljoin(url,ref))
   except ValueError:continue
   target=(u.netloc+u.path).removesuffix('/index.html').rstrip('/')
   target=alias.get(target,target)
   if target not in sites and target.endswith('.html'):target=target[:-5]
   if target in sites and target!=k and target not in a['links']:a['links'].append(target)
  if len(a['intro'])>330:
   parts=re.split('(?<=[.!?]) +(?=[A-Z0-9])',a['intro'])
   if len(parts)>1:
    goal=parts.pop(0)
    while len(goal)<86 and len(parts)>1:goal+=' '+parts.pop(0)
    a['intro']=goal
    a['more']=[' '.join(parts)]
  if a['id']=='cat.mino.mobi':a['path']=''
 print('link count',sum(len(a['links']) for a in sites.values()))
