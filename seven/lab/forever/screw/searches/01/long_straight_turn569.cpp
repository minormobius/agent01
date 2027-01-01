// Integer interval proof for the moving 569 subproblem. The Python
// driver validates the subcomplex, crossing witnesses and input domains.
#include "long_straight_angles.hpp"

Edge leftEdge{345,566,175},rightEdge{345,569,176};
vector<Case> rows, crossing;
Cache cache;
V original569;
long long dead=0, met=0, impossible=0, tests=0;
// Contact with the projected 291 bridge must hold across its entire
// remaining arc. Failure here is inconclusive and does not prune.
bool contacts(Arc t,int n){
    tip(620,{291,385,106},t);
    if(cache.hit(crossing))return true;
    return n>0 && contacts(child(t,false),n-1) && contacts(child(t,true),n-1);
}
void visit(Arc h,Arc l,Arc r,Arc t,int depth=0){
    ++tests;
    assert(tests<3000000);
    p[569]=original569;
    p[569]=p[176]+Edge{176,345,569}.ray(h);
    V a=tip(617,leftEdge,l), b=tip(618,rightEdge,r);
    // Three equivalent enclosures since a and b are unit vectors.
    B q=meet(a.dot(b),(a+b).mag()*half-B(1));
    q=meet(q,B(1)-(a-b).mag()*half);
    if(Big(2)*q.h<-S){++dead;return;}
    if(r.d==-1 && contacts(t,3)){++met;return;}
    if(q.h<S-S/100000&&q.l>-S){
        B z=B(2)+B(4)*q;
        z.l=max(Z(0),z.l);
        B k=(z*(B(1)-q).inv()).root();
        bool hit=true;
        for(int sign:{1,-1}){
            V v=(a+b+a.cross(b)*(B(sign)*k))*(half*(B(1)+q).inv());
            p[619]=p[345]+v;
            if(!cache.hit(rows)){hit=false;break;}
        }
        if(hit){++impossible;return;}
    }
    if(depth>=60){
        for(auto x:{h,l,r})cerr<<x.d<<" "<<x.l/double(S)<<" "<<x.h/double(S)<<"   ";
        cerr<<tests<<" unresolved\n";abort();
    }
    Z u=h.h-h.l, v=l.h-l.l, w=r.h-r.l;
    for(bool high:{false,true}){
        if(u>=v&&u>=w)visit(child(h,high),l,r,t,depth+1);
        else if(v>w)visit(h,child(l,high),r,t,depth+1);
        else visit(h,l,child(r,high),t,depth+1);
    }
}
int main(){
    for(int j=0;j<617;j++)for(B*b:{&p[j].x,&p[j].y,&p[j].z}){
        Z lo,hi;cin>>lo>>hi;assert(cin);*b=B(lo,hi);
    }
    original569=p[569];
    read_rows(rows);read_rows(crossing);
    cache.setup();
    Arc t=read_arc();
    int n;cin>>n;assert(cin&&n>0);
    for(int i=0;i<n;i++){
        Arc h=read_arc(),l=read_arc(),r=read_arc();
        visit(h,l,r,t);
    }
    assert(tests==2*(dead+met+impossible)-n);
    cout<<n<<" "<<tests<<" "<<dead<<" "<<met<<" "<<impossible<<endl;
}
