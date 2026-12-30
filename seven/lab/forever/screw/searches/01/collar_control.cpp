// Two controls for collar.md. Real algebraic coordinates, integer enclosures.
#include "band.hpp"
#include <map>
using Face=array<int,3>;
V p[14];
vector<Face> faces;
V operator+(V a,V b){return {a.x+b.x,a.y+b.y,a.z+b.z};}
I radical(I a){assert(a.l>0);return rt(a);}

// Choose a unit spoke with prescribed y and scalar product 1/2 with b.
V step(V b,I y,int sign){
    I l=sq(b.x)+sq(b.z),t=half-b.y*y;
    I f=sign*radical(l*(1-sq(y))-sq(t));
    return {(b.x*t-b.z*f)/l,y,(b.z*t+b.x*f)/l};
}
void build(){
    I r=frac(12,25),h=radical(half+r-sq(r));
    I a=1+4*sq(h),b=2*r-4*sq(h),c=sq(r)-2*sq(h);
    I d=radical(sq(b)-4*a*c),R=(-b+d)/(2*a),S=(-b-d)/(2*a);
    p[0]={half,-half,0};p[2]={half,half,0};
    p[4]={-half,half,0};p[6]={-half,-half,0};
    p[1]={R,0,(r+R)/(2*h)};p[5]={-S,0,(r+S)/(2*h)};
    p[3]={0,r,h};p[7]={0,-r,h};
    for(int i=0;i<8;i++){
        Face face={i,(i+1)%8,(i+2)%8};
        if(!(i%2))swap(face[0],face[2]);
        faces.push_back(face);
    }
    for(int i:{1,5}){
        V q=step(p[i+2]-p[i],frac(i==1?47:-1,125),-1);
        V m=step(q,0,i==1?1:-1);
        int j=i==1?8:11;
        p[j]=p[i]+q;
        p[j+1]=p[i]+m;
        p[j+2]=p[i]+V{q.x,-q.y,q.z};
        int link[]={i+2,j,j+1,j+2,(i+6)%8};
        for(int k=0;k<4;k++)faces.push_back({i,link[k],link[k+1]});
    }
}

// View (x-z/2,y). Test the oriented links, including the incomplete fans.
V view={half,0,1};
int sign(I v){assert(v.l>0||v.h<0);return v.l>0?1:-1;}
void check(int n,int vertices){
    for(int i=0;i<vertices;i++){
        map<int,int> next,prev;
        for(int j=0;j<n;j++)for(int k=0;k<3;k++){
            Face f=faces[j];
            if(f[k]!=i)continue;
            int a=f[(k+1)%3],b=f[(k+2)%3];
            assert(!next.count(a)&&!prev.count(b));
            next[a]=b;prev[b]=a;
            I d2=len(p[a]-p[i]);
            assert(d2.l<=Q&&d2.h>=Q&&d2.size()<Q/100000);
        }
        assert(!next.empty());
        int start=next.begin()->first,ends=0,wind=0;
        for(auto [a,b]:next)if(!prev.count(a)){start=a;ends++;}
        assert(ends<=1);
        auto upper=[&](int a){
            V v=p[a]-p[i];
            return sign(5*v.y-v.x+half*v.z)>0;
        };
        auto det=[&](int a,int b){return dot(view,cross(p[a]-p[i],p[b]-p[i]));};
        int a=start;
        for(size_t j=0;j<next.size();j++){
            int b=next.at(a);
            assert(det(a,b).l>0);
            wind+=!upper(a)&&upper(b);
            a=b;
            assert(a!=start||j+1==next.size());
        }
        if(ends){
            assert(!next.count(a));
            // Closing counterclockwise arc crosses the reference ray
            // exactly when start precedes a in angular order.
            wind+=upper(start)!=upper(a)?upper(start):sign(det(start,a))>0;
        }else assert(a==start&&next.size()==7);
        assert(wind==1);
    }
}

// Sufficient separating axes for disjoint-index triangles in the smaller patch.
bool separated(Face a,Face b){
    auto separates=[&](V v){
        I gap=dot(v,p[a[0]]-p[b[0]]);
        for(int i:a)for(int j:b){
            I d=dot(v,p[i]-p[j]);
            gap.l=min(gap.l,d.l);gap.h=max(gap.h,d.h);
        }
        return gap.l>0||gap.h<0;
    };
    auto edge=[](Face f,int i){return p[f[(i+1)%3]]-p[f[i]];};
    for(Face t:{a,b})if(separates(cross(edge(t,0),edge(t,1))))return true;
    for(int i=0;i<3;i++)for(int j=0;j<3;j++)
        if(separates(cross(edge(a,i),edge(b,j))))return true;
    return false;
}
int main(){
    build();
    check(12,11);
    int count=0;
    for(int i=0;i<12;i++)for(int j=0;j<i;j++){
        bool common=false;
        for(int x:faces[i])for(int y:faces[j])common|=x==y;
        if(!common){assert(separated(faces[i],faces[j]));count++;}
    }
    printf("12 faces embedded, %d nonincident pairs separated\n",count);
    check(16,14);
    // Edge 12 to 5 passes through triangle 2,1,0. Cramer's rule.
    V a=p[5]-p[12],b=p[2]-p[1],c=p[2]-p[0],d=p[2]-p[12];
    I s=dot(a,cross(b,c)),t=dot(d,cross(b,c));
    I x=dot(a,cross(d,c)),y=dot(a,cross(b,d));
    assert(sign(s)==sign(t)&&sign(s)==sign(s-t));
    assert(sign(s)==sign(x)&&sign(s)==sign(y)&&sign(s)==sign(s-x-y));
    puts("16 faces locally project at every vertex, with a spatial crossing");
}
