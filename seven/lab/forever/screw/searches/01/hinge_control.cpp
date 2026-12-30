// Exact unit perturbations at the two collisions in hinge.md.
// A control contains just the indicated triangles at the hinge.
#include "band.hpp"
V operator*(I a,V b){return {a*b.x,a*b.y,a*b.z};}
V operator+(V a,V b){return {a.x+b.x,a.y+b.y,a.z+b.z};}
V rotate(V p,V q,V x,I t){
    V mid=half*(p+q),arm=x-mid;
    return mid+((1-sq(t))/(1+sq(t)))*arm+((2*t)/(1+sq(t)))*cross(q-p,arm);
}
I det(V x,V y,V z){return dot(cross(x,y),z);}
// At o, check X' = a X + b Y - c Z in coordinates relative to o.
// Positive a,b,c give an interior crossing of arcs X,Y and X',Z.
bool hit(V o,V x,V y,V next,V z){
    x=x-o;y=y-o;next=next-o;z=z-o;
    I den=det(x,y,z);
    assert(den.l>0||den.h<0);
    bool ok=true;
    for(I v:{det(next,y,z),det(x,next,z),-det(x,y,next)}){
        if(den.h<0)v=-v;
        assert(v.l>0||v.h<0);
        if(v.h<0)ok=false;
    }
    return ok;
}
int main(){
    I h=rt(rad),k=rt(half);
    V O={},Q={half,h/3,rt(frac(2,3))},R=Q-V{1,0,0},E=Q-V{half,h,0};
    V D={-k,-half,half},T={-k,-half,-half},S={-k,half,-half};
    V P={h-k,-half,0},m={0,0,-1};
    assert(det(E-R,O-R,Q-R).l>0);
    for(int n:{16,4096,1048576})for(int sign:{-1,1}){
        I t=frac(sign,n);
        V H=rotate(R,E,O,t),q=rotate(O,D,T,t);
        bool atR=hit(R,O,E,H,Q),atE=hit(E,O,Q,H,R);
        bool atD=hit(D,T,P,q,O),atC=hit(O,T,S,q,m);
        printf("%+d/%d  R %d E %d  D %d C %d\n",sign,n,atR,atE,atD,atC);
        assert(atR==(sign<0)&&atE==(sign>0)&&atD==(sign>0)&&atC==(sign<0));
    }
}
