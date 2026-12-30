// Close the whole next ring on a frozen screw strip, one star at a time, backtracking.
// ./ring_grow IN SECONDS MARGIN SEED OUT.json
#include <bits/stdc++.h>
using namespace std; typedef array<double,3> V;
static V operator+(V a,V b){return{a[0]+b[0],a[1]+b[1],a[2]+b[2]};} static V operator-(V a,V b){return{a[0]-b[0],a[1]-b[1],a[2]-b[2]};}
static V operator*(V a,double r){return{a[0]*r,a[1]*r,a[2]*r};} static double dot(V a,V b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
static V cr(V a,V b){return{a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]};}
static bool pierce(V p,V q,const V*A,double m){V n=cr(A[1]-A[0],A[2]-A[0]);n=n*(1/sqrt(dot(n,n)));double u=dot(p-A[0],n),v=dot(q-A[0],n);if((u>m&&v>m)||(u<-m&&v<-m))return false;
 if(fabs(u-v)<1e-12)return true;double t=min(1.,max(0.,u/(u-v)));V x=p+(q-p)*t;for(int i=0;i<3;i++)if(dot(cr(A[(i+1)%3]-A[i],x-A[i]),n)<-m)return false;return true;}
static double segd(V p,V q,V r,V s){V d1=q-p,d2=s-r,w=p-r;double a=dot(d1,d1),e=dot(d2,d2),f=dot(d2,w),c=dot(d1,w),b=dot(d1,d2),D=a*e-b*b,s1=D>1e-12?min(1.,max(0.,(b*f-c*e)/D)):0,t=(b*s1+f)/e;if(t<0){t=0;s1=min(1.,max(0.,-c/a));}else if(t>1){t=1;s1=min(1.,max(0.,(b-c)/a));}V z=w+d1*s1-d2*t;return sqrt(dot(z,z));}
struct T{V p[3];int t[3],s[3];V l,u;void box(){l={9,9,1e9};u={-9,-9,-1e9};for(auto&x:p)for(int k=0;k<3;k++)l[k]=min(l[k],x[k]),u[k]=max(u[k],x[k]);}};
double M,H,th;V mv(V p,int k){double c=cos(th*k),s=sin(th*k);return{c*p[0]-s*p[1],s*p[0]+c*p[1],p[2]+H*k};}
T sh(const T&a,int k){T b=a;for(int i=0;i<3;i++)b.p[i]=mv(a.p[i],k),b.s[i]+=k;b.box();return b;}
bool hit(const T&A,const T&B){for(int k=0;k<3;k++)if(A.l[k]>B.u[k]+M||B.l[k]>A.u[k]+M)return false;int sa=0,sb=0,ns=0;for(int x=0;x<3;x++)for(int y=0;y<3;y++)if(A.t[x]==B.t[y]&&A.s[x]==B.s[y])sa|=1<<x,sb|=1<<y,ns++;
 if(ns==3)return false;double m=ns?min(M,1e-4):M;if(ns==2){V z=A.p[(sa^7)>>1]-B.p[(sb^7)>>1];return dot(z,z)<4*M*M;}
 for(int x=0;x<3;x++){int y=(x+1)%3;if(!((sa>>x|sa>>y)&1)&&pierce(A.p[x],A.p[y],B.p,m))return true;if(!((sb>>x|sb>>y)&1)&&pierce(B.p[x],B.p[y],A.p,m))return true;}
 if(!ns)for(int x=0;x<3;x++)for(int y=0;y<3;y++)if(segd(A.p[x],A.p[(x+1)%3],B.p[y],B.p[(y+1)%3])<M)return true;return false;}
struct N{int n=0,p[3],s[3];};struct St{int v;vector<int>n,f;};
int main(int c,char**a){ifstream f(a[1]);double secs=atof(a[2]);M=atof(a[3]);mt19937_64 g(atoi(a[4]));uniform_real_distribution<double>U(0,1);long hn,hd;int nt,n0,f0,nf,ns,K;f>>hn>>hd>>nt>>n0>>f0>>nf>>ns>>K;H=double(hn)/hd;double C=-(1+2*H*H)/(2*(1-H*H));th=acos(C);double w=(th-2*M_PI/3)/H;
 vector<V>X(nt);for(int i=0;i<n0;i++)for(double&x:X[i])f>>x;vector<string>ch;for(int i=1;i<n0;i++){int k;long long x,y,z;f>>k>>x>>y>>z;ch.push_back(k==1?to_string(x):"["+to_string(x)+","+to_string(y)+","+to_string(z)+"]");}
 vector<T>F(nf);for(auto&q:F)for(int j=0;j<3;j++)f>>q.t[j]>>q.s[j];vector<N>P(nt);for(int t=n0;t<nt;t++){f>>P[t].n;for(int j=0;j<P[t].n;j++)f>>P[t].p[j]>>P[t].s[j];}
 vector<St>S(ns);for(auto&s:S){int k,x;f>>s.v>>k;while(k--)f>>x,s.n.push_back(x);f>>k;while(k--)f>>x,s.f.push_back(x);}
 auto place=[&](T q){for(int j=0;j<3;j++)q.p[j]=mv(X[q.t[j]],q.s[j]);q.box();return q;};
 // every translate of every face that can come near the solid cylinder, indexed by face
 int D=(2*K+4)/H;vector<int>sgn(nt,0);vector<char>set(nt,0);for(int i=0;i<n0;i++)set[i]=1;
 vector<T>base;for(int i=0;i<f0;i++)base.push_back(place(F[i]));
 auto clash=[&](const T&q,const T&b){int d0=ceil((q.l[2]-b.u[2]-M)/H),d1=floor((q.u[2]-b.l[2]+M)/H);for(int d=d0;d<=d1;d++)if(hit(q,sh(b,d)))return true;return false;};
 auto t0=chrono::steady_clock::now();auto el=[&]{return chrono::duration<double>(chrono::steady_clock::now()-t0).count();};int best=0;long runs=0;double bshare=-1;
 while(el()<secs){runs++;int off=g()%ns;for(int i=n0;i<nt;i++)set[i]=0;vector<vector<int>>added(ns),af(ns);vector<int>placed;vector<char>has(nf,0);int k=0,back=0;
  while(k<ns&&k>=0&&el()<secs){St&s=S[(k+off)%ns];bool ok=false;vector<int>nw;for(int t:s.n)if(!set[t])nw.push_back(t);vector<int>nfac;for(int i:s.f)if(!has[i])nfac.push_back(i);
   for(int tr=0;tr<6000&&!ok;tr++){bool bad=false;vector<T>got;for(int t:nw){N&p=P[t];V A=mv(X[p.p[0]],p.s[0]),B=mv(X[p.p[1]],p.s[1]),u=B-A;double L=dot(u,u);if(p.n==2){if(L>3.99||L<.001){bad=true;break;}V e=cr(u,fabs(u[2])<.9*sqrt(L)?V{0,0,1}:V{1,0,0});e=e*(1/sqrt(dot(e,e)));V kk=cr(u,e)*(1/sqrt(L));double r=2*M_PI*U(g);X[t]=(A+B)*.5+(e*cos(r)+kk*sin(r))*sqrt(1-L/4);}
     else{V q=mv(X[p.p[2]],p.s[2])-A,n=cr(u,q);double zz=dot(n,n);if(zz<1e-5){bad=true;break;}V m=(cr(q,n)*L+cr(n,u)*dot(q,q))*(1/(2*zz));double r=1-dot(m,m);if(r<1e-4){bad=true;break;}sgn[t]=U(g)<.5?-1:1;X[t]=A+m+n*(sgn[t]*sqrt(r/zz));}
     set[t]=1;for(int i:nfac){auto&q=F[i];int mx=max({q.t[0],q.t[1],q.t[2]});if(mx!=t)continue;T z=place(q);for(auto&b:base)if(clash(z,b)){bad=true;break;}if(!bad)for(auto&b:got)if(clash(z,b)){bad=true;break;}if(!bad&&clash(z,z))bad=true;if(bad)break;got.push_back(z);}
     if(bad)break;}
    if(bad){for(int t:nw)set[t]=0;continue;}
    // private vertices already set (closing the ring): faces whose vertices were all present
    for(int i:nfac){bool in=false;for(auto&z:got)in|=equal(z.t,z.t+3,F[i].t)&&equal(z.s,z.s+3,F[i].s);if(in)continue;T z=place(F[i]);for(auto&b:base)if(clash(z,b)){bad=true;break;}if(!bad)for(auto&b:got)if(clash(z,b)){bad=true;break;}if(!bad&&clash(z,z))bad=true;if(bad)break;got.push_back(z);}
    if(bad){for(int t:nw)set[t]=0;continue;}ok=true;for(auto&z:got)base.push_back(z);added[k]=nw;af[k]=nfac;for(int i:nfac)has[i]=1;}
   if(ok){k++;if(k>best){best=k;}}
   else{if(++back>60)break;int b=1+g()%3;while(b--&&k>0){k--;for(int t:added[k])set[t]=0;for(int i:af[k])has[i]=0;base.resize(base.size()-af[k].size());}}}
  if(k==ns){double an=0,ap=0;int ng=0,ps=0;for(int i=f0;i<nf;i++){T z=place(F[i]);V n=cr(z.p[1]-z.p[0],z.p[2]-z.p[0]);double J=0;int m=0;for(auto&y:z.p){double j=dot(n,V{-w*y[1],w*y[0],1});J+=j;m+=j>0?1:-1;}(J>0?ap:an)+=fabs(J);ng+=m==-3;ps+=m==3;}
   double sh=min(an/(an+ap),min(ng,ps)/double(nf-f0));if(sh>bshare){bshare=sh;printf("%s FULL ring %d t=%.0f run %ld: outer %d, -%d +%d, area- %.3f\n",a[1],K+1,el(),runs,nf-f0,ng,ps,an/(an+ap));fflush(stdout);
    ofstream o(a[5]);o<<"{\n \"rings\": "<<K+1<<",\n \"rise\": ["<<hn<<", "<<hd<<"],\n \"grid\": 100000000000000,\n \"choices\": [\n";for(auto&s:ch)o<<"  "<<s<<",\n";for(int t=n0;t<nt;t++){if(P[t].n==3)o<<"  "<<sgn[t];else o<<"  ["<<llround(X[t][0]*1e14)<<","<<llround(X[t][1]*1e14)<<","<<llround(X[t][2]*1e14)<<"]";o<<(t<nt-1?",\n":"\n");}o<<" ]\n}\n";}}}
 printf("%s seed %s: %ld runs, most stars closed %d of %d, best balance %.3f\n",a[1],a[4],runs,best,ns,bshare);}
