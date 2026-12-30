// Close the next ring by tearing out and refilling patches; inner layers may move too. The strip is
// embedded (in floats) at every step. ./lns IN SECONDS MARGIN SEED OUT.json   check.py certifies OUT.
#include <bits/stdc++.h>
using namespace std; typedef array<double,3> V;
static inline V operator+(V a,V b){return{a[0]+b[0],a[1]+b[1],a[2]+b[2]};} static inline V operator-(V a,V b){return{a[0]-b[0],a[1]-b[1],a[2]-b[2]};}
static inline V operator*(V a,double r){return{a[0]*r,a[1]*r,a[2]*r};} static inline double dot(V a,V b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
static inline V cr(V a,V b){return{a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]};}
static bool pierce(V p,V q,const V*A,double m){V n=cr(A[1]-A[0],A[2]-A[0]);n=n*(1/sqrt(dot(n,n)));double u=dot(p-A[0],n),v=dot(q-A[0],n);if((u>m&&v>m)||(u<-m&&v<-m))return false;
 if(fabs(u-v)<1e-12)return true;double t=min(1.,max(0.,u/(u-v)));V x=p+(q-p)*t;for(int i=0;i<3;i++)if(dot(cr(A[(i+1)%3]-A[i],x-A[i]),n)<-m)return false;return true;}
static double segd(V p,V q,V r,V s){V d1=q-p,d2=s-r,w=p-r;double a=dot(d1,d1),e=dot(d2,d2),f=dot(d2,w),c=dot(d1,w),b=dot(d1,d2),D=a*e-b*b,s1=D>1e-12?min(1.,max(0.,(b*f-c*e)/D)):0,t=(b*s1+f)/e;if(t<0){t=0;s1=min(1.,max(0.,-c/a));}else if(t>1){t=1;s1=min(1.,max(0.,(b-c)/a));}V z=w+d1*s1-d2*t;return sqrt(dot(z,z));}
struct T{V p[3];int t[3],s[3];V l,u;void box(){l={1e9,1e9,1e9};u={-1e9,-1e9,-1e9};for(auto&x:p)for(int k=0;k<3;k++)l[k]=min(l[k],x[k]),u[k]=max(u[k],x[k]);}};
double M,H,th;const int Z=80;double CS[2*Z+1],SN[2*Z+1];
static inline V mv(V p,int k){double c=CS[k+Z],s=SN[k+Z];return{c*p[0]-s*p[1],s*p[0]+c*p[1],p[2]+H*k};}
static T sh(const T&a,int k){T b=a;for(int i=0;i<3;i++)b.p[i]=mv(a.p[i],k),b.s[i]+=k;b.box();return b;}
static bool hit(const T&A,const T&B){for(int k=0;k<3;k++)if(A.l[k]>B.u[k]+M||B.l[k]>A.u[k]+M)return false;int sa=0,sb=0,ns=0;for(int x=0;x<3;x++)for(int y=0;y<3;y++)if(A.t[x]==B.t[y]&&A.s[x]==B.s[y])sa|=1<<x,sb|=1<<y,ns++;
 if(ns==3)return false;double m=ns?min(M,1e-4):M;if(ns==2){V z=A.p[(sa^7)>>1]-B.p[(sb^7)>>1];return dot(z,z)<4*M*M;}
 for(int x=0;x<3;x++){int y=(x+1)%3;if(!((sa>>x|sa>>y)&1)&&pierce(A.p[x],A.p[y],B.p,m))return true;if(!((sb>>x|sb>>y)&1)&&pierce(B.p[x],B.p[y],A.p,m))return true;}
 if(!ns)for(int x=0;x<3;x++)for(int y=0;y<3;y++)if(segd(A.p[x],A.p[(x+1)%3],B.p[y],B.p[(y+1)%3])<M)return true;return false;}
struct N{int d,n,p[3],s[3];};struct St{int v,d;vector<int>o,n;};
int main(int c,char**a){ifstream f(a[1]);double secs=atof(a[2]);M=atof(a[3]);mt19937_64 g(atoi(a[4]));uniform_real_distribution<double>U(0,1);long hn,hd;int nt,n0,nf,ns,K,low;f>>hn>>hd>>nt>>n0>>nf>>ns>>K>>low;H=double(hn)/hd;th=acos(-(1+2*H*H)/(2*(1-H*H)));for(int k=-Z;k<=Z;k++)CS[k+Z]=cos(th*k),SN[k+Z]=sin(th*k);
 vector<N>P(nt);for(auto&p:P){f>>p.d>>p.n;for(int j=0;j<p.n;j++)f>>p.p[j]>>p.s[j];}vector<V>X(nt);for(int i=0;i<n0;i++)for(double&x:X[i])f>>x;vector<T>F(nf);for(auto&q:F)for(int j=0;j<3;j++)f>>q.t[j]>>q.s[j];
 vector<St>S(ns);for(auto&s:S){int k,x;f>>s.v>>k;while(k--)f>>x,s.o.push_back(x);f>>k;while(k--)f>>x,s.n.push_back(x);s.d=P[s.v].d;}
 vector<vector<int>>own(nt),fv(nt);for(int i=0;i<ns;i++)for(int t:S[i].n)own[t].push_back(i);for(int i=0;i<nf;i++){set<int>q(F[i].t,F[i].t+3);for(int t:q)fv[t].push_back(i);}
 struct W{vector<V>X;vector<char>set,cl;};vector<char>set(nt,0),cl(ns,0);for(int t=0;t<n0;t++)set[t]=1;for(int i=0;i<ns;i++)cl[i]=S[i].d<K;
 vector<vector<T>>tr(nf);vector<pair<int,vector<T>>>lg;vector<char>tou(nf,0);auto touch=[&](int i){if(!tou[i]){tou[i]=1;lg.push_back({i,tr[i]});}};auto mk=[&](int i){T q=F[i];for(int j=0;j<3;j++)q.p[j]=mv(X[q.t[j]],q.s[j]);q.box();return q;};auto put=[&](int i,const T&q){int R=min(Z-6,int((K+3.)/H)+2);touch(i);tr[i].clear();for(int d=-R;d<=R;d++)tr[i].push_back(sh(q,d));};auto pres=[&](int i){return set[F[i].t[0]]&&set[F[i].t[1]]&&set[F[i].t[2]];};
 for(int i=0;i<nf;i++)if(pres(i))put(i,mk(i));
 auto clear=[&](int i,T&q){q=mk(i);double z0=q.l[2]-M,z1=q.u[2]+M;for(int j=0;j<nf;j++)if(j!=i&&!tr[j].empty()){auto&v=tr[j];double lo=v[0].l[2],hi=v[0].u[2];int a=max(0,int(ceil((z0-hi)/H-1e-9))),b=min((int)v.size()-1,int(floor((z1-lo)/H+1e-9)));for(int k=a;k<=b;k++)if(hit(q,v[k]))return false;}int R=2/H+2;for(int d=1;d<=R;d++)if(hit(q,sh(q,d)))return false;return true;};
 auto drop=[&](int t){set[t]=0;for(int i:fv[t])if(!tr[i].empty()){touch(i);tr[i].clear();}};
 long nset=0;auto setv=[&](int t,int tries){N&p=P[t];V A=mv(X[p.p[0]],p.s[0]),B=mv(X[p.p[1]],p.s[1]),u=B-A;double L=dot(u,u);V e,k,m,n;double r=0;
  if(p.n==2){if(L>3.99||L<.001)return false;e=cr(u,fabs(u[2])<.9*sqrt(L)?V{0,0,1}:V{1,0,0});e=e*(1/sqrt(dot(e,e)));k=cr(u,e)*(1/sqrt(L));r=sqrt(1-L/4);}
  else{V q=mv(X[p.p[2]],p.s[2])-A;n=cr(u,q);double zz=dot(n,n);if(zz<1e-5)return false;m=(cr(q,n)*L+cr(n,u)*dot(q,q))*(1/(2*zz));double w=1-dot(m,m);if(w<1e-4)return false;n=n*sqrt(w/zz);tries=2;}
  int s=U(g)<.5?-1:1;for(int q=0;q<tries;q++){nset++;if(p.n==2){double w=2*M_PI*U(g);X[t]=(A+B)*.5+(e*cos(w)+k*sin(w))*r;}else{X[t]=A+m+n*s;s=-s;}
   set[t]=1;bool ok=true;vector<int>done;for(int i:fv[t])if(pres(i)){T z;if(!clear(i,z)){ok=false;break;}put(i,z);done.push_back(i);}if(ok)return true;for(int i:done)tr[i].clear();set[t]=0;}return false;};
 auto fill=[&](int i,int tries){vector<int>nw;for(int t:S[i].n)if(!set[t])nw.push_back(t);for(int k=0;k<tries;k++){size_t j=0;for(;j<nw.size();j++)if(!setv(nw[j],k<2?4:10))break;if(j==nw.size()){cl[i]=1;return true;}if(j==0)return false;while(j--)drop(nw[j]);}return false;};
 // reopen stars; everything resting on a removed vertex goes too
 auto settle=[&]{for(int d=low;d<=K;d++){for(int i=0;i<ns;i++)if(S[i].d==d&&cl[i])for(int t:S[i].o)if(!set[t]){cl[i]=0;break;}for(int t=0;t<nt;t++)if(P[t].d==d+1&&set[t]){bool y=false;for(int i:own[t])y|=cl[i];if(!y)drop(t);}}};
 auto score=[&]{int s=0;for(int i=0;i<ns;i++)if(S[i].d==K)s+=cl[i];return s;};int full=0;for(auto&s:S)full+=s.d==K;
 auto t0=chrono::steady_clock::now();auto el=[&]{return chrono::duration<double>(chrono::steady_clock::now()-t0).count();};int cur=0,best=0;long it=0;double tb=0;vector<int>top,all(ns);for(int i=0;i<ns;i++)if(S[i].d==K)top.push_back(i);
 while(el()<secs&&best<full){it++;auto sX=X;auto ss=set;auto sc=cl;for(auto&z:lg)tou[z.first]=0;lg.clear();double r=U(g);if(it>1){if(r<.55){int s=g()%top.size(),n=1+g()%4;
    // an arc of the rim: neighbours share an apex
    int i=top[s];vector<int>arc{i};while((int)arc.size()<n){vector<int>nb;for(int t:S[arc.back()].n)for(int q:own[t])if(find(arc.begin(),arc.end(),q)==arc.end())nb.push_back(q);if(nb.empty())break;arc.push_back(nb[g()%nb.size()]);}for(int q:arc)cl[q]=0;}
   else{vector<int>in;for(int i=0;i<ns;i++)if(S[i].d<K&&(S[i].d==K-1||U(g)<.3))in.push_back(i);int n=1+(U(g)<.3);while(n--)cl[in[g()%in.size()]]=0;}
   settle();}
  bool ok=true;for(int d=low;d<K&&ok;d++){vector<int>q;for(int i=0;i<ns;i++)if(S[i].d==d&&!cl[i])q.push_back(i);shuffle(q.begin(),q.end(),g);for(int i:q)if(!fill(i,25)){ok=false;break;}}
  if(ok){vector<int>q;for(int i:top)if(!cl[i])q.push_back(i);shuffle(q.begin(),q.end(),g);for(int i:q)fill(i,12);}
  int n=ok?score():-99;double temp=c>6?atof(a[6]):.45;if(n>=cur||U(g)<exp((n-cur)/temp))cur=n;else{X=sX;set=ss;cl=sc;for(auto&z:lg)tr[z.first]=move(z.second);}
  if(cur>best){best=cur;tb=el();ofstream o(a[5]);o<<"{\n \"rings\": "<<(best==full?K+1:K);if(best<full){o<<",\n \"extra\": [";bool z=false;for(int i:top)if(cl[i]){o<<(z?", ":"")<<S[i].v;z=true;}o<<"]";}
   o<<",\n \"rise\": ["<<hn<<", "<<hd<<"],\n \"grid\": 100000000000000,\n \"choices\": [";bool z=false;for(int t=1;t<nt;t++)if(set[t]){o<<(z?",\n  ":"\n  ");z=true;auto&p=P[t];if(p.n==3){V A=mv(X[p.p[0]],p.s[0]);o<<(dot(X[t]-A,cr(mv(X[p.p[1]],p.s[1])-A,mv(X[p.p[2]],p.s[2])-A))>0?1:-1);}else o<<"["<<llround(X[t][0]*1e14)<<", "<<llround(X[t][1]*1e14)<<", "<<llround(X[t][2]*1e14)<<"]";}o<<"\n ]\n}\n";}}
 printf("%s seed %s: %ld moves, %ld placements, best %d of %d at t=%.0f, now %d\n",a[1],a[4],it,nset,best,full,tb,cur);}
