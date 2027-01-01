// The two old turns at 333 and 429. Supplement the regular contact tests
// with positive rescalings at the two near-coincidences. See direction333.md.
#include "long_straight_refine.hpp"

vector<Case> old;
Cache cache;
int nodes,kept,first,second;

bool visit(Arc z,Arc w,int depth){
    ++nodes;
    V a=tip(333,{187,188,89},z);
    V y=tip(429,{187,333,188},w);
    V b=p[334]-p[187],v=p[188]-p[187];
    B d=meet(half-b.dot(v),((b-v).mag()-B(1))*half);
    assert(d.l>0);
    B e=(a-b).mag()*half;
    B f=(a-b).cross(v).dot(b);
    B x(w.l,w.h);
    B poly=w.d==1?(d-e)*x.sq()+B(2)*f*x-d:d-e-B(2)*f*x-d*x.sq();
    if(poly.sign()||(y.dot(b)-half).sign())return true;
    if(w.d==1&&w.h<=0&&40*w.l>=-S){++kept;return true;}
    if(cache.hit(old))return true;

    V D=p[186]-p[187],H=y.cross(a+b);
    if(H.dot(v).sign()){
        H=H*B(H.dot(v).sign()); // a-b up to positive multiple
        if(det(D,b,H).sign()>0 && det(D,b,v).sign()<0 &&
           det(D,a,v).sign()<0 && det(b,H,v).sign()>0){
            ++first;return true; // DB crosses AV in the link
        }
        V dif=y-D;
        if(dif.mag().h<S/100){
            // The alternate 429 turn from D about B must be negative
            // and in [-3/4096,0) by the old mesh, checked in Python.
            dif=((b-D*B(2))*B(-3*S/4096,0)+b.cross(D)*B(2))*B(-1);
        }
        if(det(D,b,dif).sign()>0 && det(D,b,H).sign()<0 &&
           det(D,dif,a).sign()<0 && det(b,y,H).sign()>0){
            ++second;return true; // DB crosses WA
        }
    }
    if(!depth)return false;
    for(bool high:{false,true}){
        if((z.h-z.l)*3>=w.h-w.l){
            if(!visit(child(z,high),w,depth-1))return false;
        }else if(!visit(z,child(w,high),depth-1))return false;
    }
    return true;
}

int main(){
    int prec;cin>>prec;assert(cin&&prec==bits);
    for(int q=0;q<617;q++)for(B *v:{&p[q].x,&p[q].y,&p[q].z}){
        Z lo,hi;cin>>lo>>hi;assert(cin);*v=B(lo,hi);
    }
    read_rows(old);cin>>ws;assert(cin.eof());cache.setup();
    for(int d:{-1,1})for(Arc w:{Arc{d,-S,0},Arc{d,0,S}})
        assert(visit({-1,-1964*S/2048,-1399*S/2048},w,25));
    assert(kept && first && second);
    cout<<nodes<<" "<<kept<<" "<<first<<" "<<second<<endl;
}
