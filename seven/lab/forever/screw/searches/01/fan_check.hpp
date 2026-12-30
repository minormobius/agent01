#pragma once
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
// With viewing vector (a,b,1), test the oriented links, including the incomplete fans.
V view={half,0,1};
int sign(I v){assert(v.l>0||v.h<0);return v.l>0?1:-1;}
void check(int n,int vertices,Z width=Q/100000){
    for(int i=0;i<vertices;i++){
        map<int,int> next,prev;
        for(int j=0;j<n;j++)for(int k=0;k<3;k++){
            Face f=faces[j];
            if(f[k]!=i)continue;
            int a=f[(k+1)%3],b=f[(k+2)%3];
            assert(!next.count(a)&&!prev.count(b));
            next[a]=b;prev[b]=a;
            I d2=len(p[a]-p[i]);
            assert(d2.l<=Q&&d2.h>=Q&&d2.size()<width);
        }
        assert(!next.empty());
        int start=next.begin()->first,ends=0,wind=0;
        for(auto [a,b]:next)if(!prev.count(a)){start=a;ends++;}
        assert(ends<=1);
        auto upper=[&](int a){
            V v=p[a]-p[i];
            return sign(5*v.y-v.x+(view.x-5*view.y)*v.z)>0;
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

// Sufficient separating axes for disjoint-index triangles in the 12-face patch.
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
