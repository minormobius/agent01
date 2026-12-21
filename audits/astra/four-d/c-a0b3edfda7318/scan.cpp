// Screen large 4D triangle disks. No geometry libraries. Return any
// unresolved disjoint pair to Python for a dyadic barycentric test.
#include <array>
#include <algorithm>
#include <cmath>
#include <cassert>
#include <iostream>
#include <vector>
#include <numeric>
using namespace std;
using V=array<double,4>;
using T=array<int,3>;
V operator-(const V& x,const V& y){
    return {x[0]-y[0],x[1]-y[1],x[2]-y[2],x[3]-y[3]};
}
double dot(const V& a,const V& b) {
    return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]+a[3]*b[3];
}
V perp(const V& a,const V& b,const V& c) {
    auto m=[&](int i,int j,int k){
        return a[i]*(b[j]*c[k]-b[k]*c[j])+a[j]*(b[k]*c[i]-b[i]*c[k])+a[k]*(b[i]*c[j]-b[j]*c[i]);
    };
    return {m(1,2,3),-m(0,2,3),m(0,1,3),-m(0,1,2)};
}
struct Face {int id; T v; array<V,3> x; V lo,hi;};
bool separated(const Face& a,const Face& b,double cut) {
    // The directions are only suggestions. Check both projection intervals.
    const V u=a.x[1]-a.x[0],v=a.x[2]-a.x[0];
    for(int k=0;k<3;k++){
        V n=perp(u,v,b.x[k]-b.x[(k+1)%3]);
        double r=sqrt(dot(n,n));
        if(r<1e-20) continue;
        double a0=dot(a.x[0],n),a1=dot(a.x[1],n),a2=dot(a.x[2],n);
        double b0=dot(b.x[0],n),b1=dot(b.x[1],n),b2=dot(b.x[2],n);
        if(min({a0,a1,a2})-max({b0,b1,b2})>cut*r ||
           min({b0,b1,b2})-max({a0,a1,a2})>cut*r) return true;
    }
    return false;
}
int main(){
    ios::sync_with_stdio(false);
    int nv,nt;
    double minGap;
    cin>>nv>>nt>>minGap;
    vector<V> P(nv);
    vector<Face> F(nt);
    for(auto& v:P) for(auto& x:v){cin>>x; assert(abs(x)<64);}
    for(int i=0;i<nt;i++){
        auto& f=F[i]; f.id=i;
        for(int k=0;k<3;k++){cin>>f.v[k];f.x[k]=P.at(f.v[k]);}
        for(int j=0;j<4;j++){
            f.lo[j]=min({f.x[0][j],f.x[1][j],f.x[2][j]});
            f.hi[j]=max({f.x[0][j],f.x[1][j],f.x[2][j]});
        }
    }
    assert(cin);
    sort(F.begin(),F.end(),[](const Face& a,const Face& b){return a.lo[0]<b.lo[0];});
    const double cut=minGap+1e-11;
    long long candidates=0,shared=0;
    for(int i=0;i<nt;i++){
        auto& a=F[i];
        for(int j=i+1;j<nt;j++){
            auto& b=F[j];
            if(b.lo[0]>a.hi[0]+cut) break;
            if(b.lo[1]>a.hi[1]+cut || b.hi[1]<a.lo[1]-cut ||
               b.lo[2]>a.hi[2]+cut || b.hi[2]<a.lo[2]-cut ||
               b.lo[3]>a.hi[3]+cut || b.hi[3]<a.lo[3]-cut) continue;
            int common=0,z=-1;
            for(int x:a.v) for(int y:b.v) if(x==y){common++;z=x;}
            if(common){
                shared++;
                V w[4];
                int k=0;
                for(int x:a.v) if(x!=z) w[k++]=P[x]-P[z];
                for(int x:b.v) if(find(a.v.begin(),a.v.end(),x)==a.v.end()) w[k++]=P[x]-P[z];
                assert(k==3||k==4);
                V q=perp(w[0],w[1],w[2]);
                if((k==3?sqrt(dot(q,q)):abs(dot(q,w[3])))<1e-10)
                    cout<<"incident "<<a.id<<" "<<b.id<<"\n";
            }else{
                candidates++;
                if(!separated(a,b,cut)&&!separated(b,a,cut)) cout<<"pair "<<a.id<<" "<<b.id<<"\n";
            }
        }
    }
    cout<<"counts "<<candidates<<" "<<shared<<"\n";
}
