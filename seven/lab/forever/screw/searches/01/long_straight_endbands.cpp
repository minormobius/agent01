// Cover both old turns. Keep the positive root only in a specified band
// and verify every other sign and rectangle using the old disk alone.
#include "long_straight_angles.hpp"
Cache cache;
vector<Case> early,late;
int center,base,opposite,axis,refsite,last,wing;
int outer,before,after,kept,negative;

bool allowed(Arc y,int sign){
    if(y.d!= -1||sign!=1)return false;
    if(center==234)return 1000*y.l>=3*S&&1000*y.h<=190*S;
    return 1000*y.l>=-920*S&&1000*y.h<=-270*S;
}
void cover(Arc x,Arc y,int depth=0){
    assert(++outer<100000);
    p[center]=p[109]+Edge{109,base,opposite}.ray(x);
    V a=p[center]-p[base],b=Edge{base,axis,refsite}.ray(y);
    p[last]=p[base]+b;
    if(cache.hit(early)){++before;return;}
    B q=meet(a.dot(b),meet(B(1)-(a-b).mag()*half,(a+b).mag()*half-B(1)));
    if(2*Big(q.h)<-S){++after;return;}
    bool skip=false;
    for(int sign:{-1,1}){
        // The preceding endturn lemma already gives the sign at 553.
        if(center==233&&sign<0)continue;
        if(allowed(y,sign)){skip=true;continue;}
        if(q.h<S-S/1000){
            q.l=max(q.l,-S/2);
            B k=((B(2)+B(4)*q)*(B(1)-q).inv()).root();
            V r=(a+b+a.cross(b)*(k*sign))*(half*(B(1)+q).inv());
            B unit(-S,S);
            p[wing]=p[base]+V{meet(r.x,unit),meet(r.y,unit),meet(r.z,unit)};
            if(cache.hit(late)){if(sign<0)++negative;continue;}
        }
        assert(depth<34);
        if(x.h-x.l>y.h-y.l){
            cover(child(x,false),y,depth+1);
            cover(child(x,true),y,depth+1);
        }else{
            cover(x,child(y,false),depth+1);
            cover(x,child(y,true),depth+1);
        }
        return;
    }
    if(skip)++kept;else ++after;
}

int main(){
    int prec;cin>>prec>>center;assert(cin&&prec==bits&&(center==233||center==234));
    bool left=center==233;
    base=left?110:115;
    opposite=left?69:78;
    axis=left?232:235;
    refsite=left?111:116;
    last=left?552:591;
    wing=left?553:590;
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    read_rows(early);read_rows(late);
    string extra;assert(!(cin>>extra));
    cache.setup();
    Arc x=left?Arc{-1,532*S/1000,(553*S+999)/1000}:Arc{-1,-(401*S+999)/1000,-264*S/1000};
    for(int d:{-1,1}){
        cover(x,Arc{d,-S,0});
        cover(x,Arc{d,0,S});
    }
    assert(2*(before+after+kept)-outer==4);
    cout<<"turn "<<last<<" early / late / retained "<<before<<" "<<after<<" "<<kept
        <<" negative sign contacts including parents "<<negative<<endl;
}
