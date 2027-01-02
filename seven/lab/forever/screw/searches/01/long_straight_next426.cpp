// With 572 free, reverse the order and turn 573 first from 203.
// The positive 309 sign and the negative 426 chart are prior deductions.
#include "long_straight_refine.hpp"
#include <string>

vector<Case> first, both;
Cache cache;
int calls, leaves, ordered;
bool use_link;

// See long_straight_link426.md. The five required faces have apex 202
// and link edges AC, PB, CQ, BD, QD. The first four suffice here.
bool link_crossing(){
    V o=p[202],a=p[201]-o,b=p[309]-o,c=p[308]-o,d=p[573]-o,
      u=p[203]-o,v=p[572]-o;
    int s=det(b,c,u).sign();
    return s && det(a,b,u).sign()==s && det(a,c,u).sign()==s &&
           det(b,d,u).sign()==s && det(c,d,u).sign()==s &&
           det(b,c,v).sign()==s && det(b,d,v).sign()==s && det(c,d,v).sign()==s;
}

bool excluded(Arc x,Arc y){
    V u=tip(426,{203,310,204},x);
    int a=root(309,203,u,p[202]-p[203],1);
    if(a<=0)return a<0;
    for(int i=0;i<2;i++)p[309]=refine(p[309],p[203],p[426],p[202],B(1));

    // The T+ origin is 203, forbidden for 573 by injectivity.
    V v=tip(573,{202,309,203},y);
    if(cache.hit(first))return true;
    for(int s:{-1,1}){
        int b=root(572,202,v,p[308]-p[202],s);
        if(b<0)return true;
        if(!b)return false;
        for(int i=0;i<2;i++)p[572]=refine(p[572],p[202],p[573],p[308],B(1));
        if(use_link && link_crossing()){++ordered;continue;}
        if(!cache.hit(both))return false;
    }
    return true;
}

void visit(Arc x,Arc y,int level){
    ++calls;
    if(excluded(x,y)){++leaves;return;}
    assert(level>0);
    for(bool high:{false,true}){
        if(x.h-x.l>=y.h-y.l)visit(child(x,high),y,level-1);
        else visit(x,child(y,high),level-1);
    }
}

int main(int argc,char **argv){
    use_link=argc==2;
    assert(argc==1 || (use_link && string(argv[1])=="--ordered-link"));
    int prec;
    cin>>prec;
    assert(cin && prec==bits);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z lo,hi;
        cin>>lo>>hi;
        assert(cin);
        *v=B(lo,hi);
    }
    read_rows(first);
    read_rows(both);
    cin>>ws;
    assert(cin.eof());
    cache.setup();
    for(int s:{-1,1})for(Arc y:{Arc{s,-S,0},Arc{s,0,S}})
        visit({-1,1975*(S/4096),3580*(S/4096)},y,use_link?32:28);
    cout<<calls<<" "<<leaves;
    if(use_link)cout<<" "<<ordered;
    cout<<endl;
}
