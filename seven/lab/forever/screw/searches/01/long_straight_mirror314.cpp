// The two tips at 311 are the outer variables. Only when its last
// vertex survives the old-face tests do we cover the 344 bridge arc.
#include "long_straight_angles.hpp"
#ifdef SEVEN_TIGHT_ROOT
// Intersect with the exact three unit-sphere equations around the
// midpoint m. With e=x-m and w=m-anchor we have
// 2*w.e = 1-w.w-e.e. The axes below invert these three rows.
V intersect(V a,V b){return {meet(a.x,b.x),meet(a.y,b.y),meet(a.z,b.z)};}
B mid(B a){Z m=a.l+(a.h-a.l)/2;return B(m,m);}
V tight(V x,V a,V b){
    V m{mid(x.x),mid(x.y),mid(x.z)};
    V s=m-a,t=m-b;
    B d=m.dot(s.cross(t));
    if(d.l<=S/100&&d.h>=-S/100)return x;
    B k=(d.l>0?d.inv():-(-d).inv())*half;
    V A=s.cross(t)*k,Bv=t.cross(m)*k,C=m.cross(s)*k;
    for(int j=0;j<2;j++){
        B e=(x-m).mag(),r=B(1)-e;
        x=intersect(x,m+A*(r-m.mag())+Bv*(r-s.mag())+C*(r-t.mag()));
    }
    return x;
}
constexpr int pivot=300;
#else
constexpr int pivot=100000;
#endif

vector<Case> rows, crossings;
Cache cache;
long long dead=0,coupled=0,impossible=0,tests=0;
bool block(Arc h, int depth=0){
    tip(620,{344,407,177},h);
    return cache.hit(crossings) || (depth<8 && block(child(h,false),depth+1) && block(child(h,true),depth+1));
}
void visit(Arc h,Arc l,Arc r,int depth=0){
    ++tests;assert(tests<3000000);
    V a=tip(617,{311,531,204},l), b=tip(618,{311,532,205},r);
    B q=meet(a.dot(b),(a+b).mag()*half-B(1));
    q=meet(q,B(1)-(a-b).mag()*half);
    if(Big(2)*q.h<-S){++dead;return;}
    if(q.h<S-S/pivot&&q.l>-S){
        B z=B(2)+B(4)*q;
        z.l=max(Z(0),z.l);
        B k=(z*(B(1)-q).inv()).root();
        bool hit=true, needs344=false;
        for(int sign:{1,-1}){
            V v=(a+b+a.cross(b)*(B(sign)*k))*(half*(B(1)+q).inv());
#ifdef SEVEN_TIGHT_ROOT
            if(depth>14)v=tight(v,a,b);
#endif
            p[619]=p[311]+v;
            if(!cache.hit(rows)){
                if(!block(h)){hit=false;break;}
                needs344=true;
            }
        }
        if(hit){if(needs344)++coupled;else ++impossible;return;}
    }
    if(depth>=38){
        for(auto x:{h,l,r})cerr<<x.d<<" "<<x.l/double(S)<<" "<<x.h/double(S)<<"   ";
        cerr<<tests<<" unresolved\n";exit(1);
    }
    Z v=l.h-l.l, w=r.h-r.l;
    for(bool high:{false,true}){
        if(v>w)visit(h,child(l,high),r,depth+1);
        else visit(h,l,child(r,high),depth+1);
    }
}
int main(){
    for(int j=0;j<617;j++)for(B*b:{&p[j].x,&p[j].y,&p[j].z}){
        Z lo,hi;cin>>lo>>hi;assert(cin);*b=B(lo,hi);
    }
    read_rows(rows); read_rows(crossings);
    cache.setup();
    int n;cin>>n;assert(cin&&n>0);
    for(int i=0;i<n;i++){
        Arc h=read_arc(),l=read_arc(),r=read_arc();
        visit(h,l,r);
    }
    assert(tests==2*(dead+coupled+impossible)-n);
    cout<<n<<" "<<tests<<" "<<dead<<" "<<coupled<<" "<<impossible<<endl;
}
