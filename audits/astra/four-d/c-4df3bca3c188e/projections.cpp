// Independent quadtree and integer bounds. Uses the half-angle domain of adjacent.md.
// Dyadic boxes in both angle parameters, dot interval for z, Euclidean error balls.
#include <array>
#include <cassert>
#include <cstdio>
#include <algorithm>
#include <cmath>
#include <cstdlib>
using namespace std;
using L=long long;
using Wide=__int128;
constexpr L M=1LL<<32, scale=100000, den=10000;
L floor_div(Wide a,L b){
    assert(b>0);
    Wide u=a/b-(a%b<0);
    assert(-Wide(1LL<<60)<u&&u<Wide(1LL<<60));
    return L(u);
}
L root(Wide n){
    assert(n>=0);
    L v=(L)sqrtl((long double)n);
    while(Wide(v)*v>n)--v;
    while(Wide(v+1)*(v+1)<=n)++v;
    assert(Wide(v)*v<=n&&n<Wide(v+1)*(v+1));
    return v;
}
struct Range{
    L l,u;
    Range(L n=0):l(n),u(n){}
    Range(L lo,L hi):l(lo),u(hi){assert(lo<=hi);}
};
Range operator+(Range a, Range b){return {a.l+b.l,a.u+b.u};}
Range operator-(Range a, Range b){return {a.l-b.u,a.u-b.l};}
Range operator*(Range a, Range b){
    auto [l,u]=minmax({Wide(a.l)*b.l,Wide(a.l)*b.u,Wide(a.u)*b.l,Wide(a.u)*b.u});
    return {floor_div(l,M),-floor_div(-u,M)};
}
Range inv(Range x){return {floor_div(Wide(M)*M,x.u),-floor_div(-Wide(M)*M,x.l)};}
Range frac(L n,L d){return {floor_div(Wide(n)*M,d),-floor_div(-Wide(n)*M,d)};}
template<class T> using V=array<T,3>;
using P=V<Range>;
using Grid=V<L>;
P mul(Range x,P a){return {x*a[0],x*a[1],x*a[2]};}
template<class T> V<T> cross(V<T> a,V<T> b){
    V<T> r;
    for(int i=0;i<3;i++){int j=(i+1)%3,k=(i+2)%3;r[i]=a[j]*b[k]-a[k]*b[j];}
    return r;
}
template<class T> T dot(V<T> a,V<T> b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
const Range h={root(3*Wide(M)*M/4),root(3*Wide(M)*M/4)+1};
const Range one=M,half=M/2;
const P a={one,0,0}, b={half,Range(0)-h,0};
Range cosine(L p){return (one-Range(p)*p)*inv(one+Range(p)*p);}
Range sine(L p){return Range(2*p)*inv(one+Range(p)*p);}
array<Range,2> arc(L p,L step){
    return {Range(cosine(p+step).l,cosine(p).u),Range(sine(p).l,sine(p+step).u)};
}
struct Sweep{
    int mode;
    L counts[3]={},areas[3]={};
    int depth=0;
    bool prove(array<P,7> f){
        L need=scale/10;
        array<Grid,7> g;
        for(int i=0;i<7;i++){
            Wide sq=0;
            for(int j=0;j<3;j++){
                Range x=f[i][j];
                if(max(abs(x.l),abs(x.u))>5*M)return false;
                L z=g[i][j]=floor_div((Wide(x.l)+x.u)*scale+M,2*M);
                L err=max(abs(z*M-x.l*scale),abs(z*M-x.u*scale));
                sq+=Wide(err)*err;
            }
            need+=root(sq)/M+1;
        }
        if(need>=2*scale||!dot(cross(g[1],g[2]),g[3])&&!dot(cross(g[1],g[2]),g[6]))return false;
        for(int i=0;i<7;i++)for(int j=i+1;j<7;j++){
            Grid r=cross(g[i],g[j]);
            Wide n=0;
            for(L x:r)n+=Wide(x)*x;
            if(!n)continue;
            // Twice the smaller of the support values in the two ray directions.
            Wide sym=0,linear=0;
            for(int k=0;k<7;k++){
                Wide q=0;
                for(int u=0;u<3;u++)q+=Wide(r[u])*g[k][u];
                sym+=(k==0?2:1)*(q<0?-q:q);
                if(k>=1)linear+=q;
            }
            Wide score=(sym-(linear<0?-linear:linear))/2;
            if(score*score<=n*need*need)return false;
        }
        return true;
    }
    int check(L p,L q,L step){
        auto [c,s]=arc(p,step);auto [d,r]=arc(q,step);
        P w={half,h*c,h*s},t={Range(M/4)-Range(3*M/4)*d,Range(0)-h*half*(one+d),h*r};
        Range z=dot(w,t);
        if(z.u<frac(-488,1000).l||z.l>7*M/8)return 1;
        z.l=max(z.l,frac(-488,1000).l);
        z.u=min(z.u,7*M/8);
        Range g=(half+z)*inv(one-z);
        Range f(root(Wide(M)*g.l),root(Wide(M)*g.u)+1);
        P v=cross(w,t),e;
        for(int j=0;j<3;j++)e[j]=((w[j]+t[j])*half-v[j]*f)*inv(one+z);
        if(cross(w,e)[2].u<0||cross(e,t)[2].u<0)return 1;
        if(mode==0)return (min(w[2].l,t[2].l)*100>15*M && (w[2].l+t[2].l)*100>96*M)?2:0;
        auto opp=[](P x){return mul(-3*M,x);};
        return prove({mode==1?e:t,a,P{0,0,-3*M},opp(cross(a,w)),opp(cross(w,e)),
                      opp(cross(e,t)),opp(cross(t,b))})?2:0;
    }
    void cover(L x,L y,int d){
        L step=M>>d;int result=check(x,y,step);
        counts[result]++;
        if(result){areas[result]+=1LL<<(2*(22-d));depth=max(depth,d);return;}
        assert(d<22);
        for(int i=0;i<2;i++)for(int j=0;j<2;j++)cover(x+i*step/2,y+j*step/2,d+1);
    }
    void run(){
        cover(0,0,0);
        assert(areas[1]+areas[2]==(1LL<<44));
        assert(3*counts[0]+1==counts[1]+counts[2]);
        printf("mode=%d outside=%lld proved=%lld depth=%d area=1\n",mode,counts[1],counts[2],depth);
    }
};
int main(){for(int j=0;j<3;j++) Sweep{j}.run();}
