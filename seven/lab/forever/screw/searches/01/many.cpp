// Test all relative signs at two or three non-opposite internal shut folds.
// Shared arithmetic with tetra.cpp. At E=S, H=P, the base is SPG.
#include "band.hpp"
V operator*(I k,V a){return {k*a.x,k*a.y,k*a.z};}
V operator+(V a,V b){return {a.x+b.x,a.y+b.y,a.z+b.z};}
V spin(V a){return {a.y,a.z,a.x};}
int calls=0;
bool survives(const array<V,8>& planes){
    ++calls;
    I u=unit,v=unit;
    for(int k=0;k<4;k++){
        for(auto n:planes)if(!contract(n,u,v))return false;
    }
    return true;
}
bool possible(array<V,8> n){
    // Scale the largest reference component to +/-1.
    for(int i=0;i<3;i++){
        for(int s:{-1,1}){
            auto q=n;
            for(auto& x:q)x.z=s*x.z+frac(1,10000);
            if(survives(q))return true;
        }
        for(auto& x:n)x=spin(x);
    }
    return false;
}
int main(){
    V S={1,0,0},G={half,rt(rad),0},J={half,G.y/3,rt(frac(2,3))},F={half,J.y,-J.z};
    // J denotes Q. Check an allowed control with two opposite folds.
    auto normals=[&](V R,V E,V f,int a,int b){
        return array<V,8>{
            b*cross(R,E),a*cross(E,R),a*cross(f,E),cross(S,f),
            cross(S-f,G-f),cross(J-S,G-S),b*cross(G,J),b*cross(J,R)
        };
    };
    assert(possible(normals(J-S,J-G,J,1,1)));
    for(int mirror:{0,1}){
        calls=0;
        V R=mirror?frac(2,3)*(S+J)-G:G;
        int cases=0;
        for(int a:{-1,1})for(int b:{-1,1}){
            if(mirror&&b<0)continue;
            auto n=normals(R,S,F,a,b);
            for(auto x:n)assert((len(x)-rad).l<=0&&(len(x)-rad).h>=0);
            assert(!possible(n));
            cases++;
        }
        printf("mirror %d signs %d slope charts %d\n",mirror,cases,calls);
    }
}
