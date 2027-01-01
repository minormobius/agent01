// Test the 234 and 386 turns jointly and quantify over all turns of 591.
#include "long_straight_angles.hpp"

Cache cache;
vector<Case> oldrows,newrows;
vector<Arc> circle;
int outer,inner,leaves,limit,by378;
bool coupled;
vector<Case> cross378;
vector<Arc> rightCircle;

bool bridge(Arc x,int depth){
    tip(620,{378,479,112},x);
    if(cache.hit(cross378))return true;
    return depth>0&&bridge(child(x,true),depth-1)&&bridge(child(x,false),depth-1);
}

// Use the sphere equations about a midpoint to tighten an existing
// enclosure. Skip the intersection if the determinant is poorly resolved.
B mid(B a){Z m=a.l+(a.h-a.l)/2;return {m,m};}
V refine(V z,V a,V b,V c,B radius2){
    V m{mid(z.x),mid(z.y),mid(z.z)};
    a=m-a;b=m-b;c=m-c;
    V u=b.cross(c),v=c.cross(a),w=a.cross(b);
    B d=a.dot(u);
    if(!d.sign()||max(-d.h,d.l)<S/1000)return z;
    B r=(z-m).mag();
    V delta=(u*(B(1)-a.mag()-r)+v*(B(1)-b.mag()-r)+w*(radius2-c.mag()-r))*
        ((d.sign()>0?d.inv():(-d).inv()*B(-1))*half);
    V y=m+delta;
    return {meet(z.x,y.x),meet(z.y,y.y),meet(z.z,y.z)};
}
B opposite(Arc x){
    B ss=B(x.l,x.h).sq();
    return B(3)*(x.d==1?ss:B(1))*(B(1)+ss).inv();
}
int root(int i,int t,V a,V b,int sign){
    B q=meet(a.dot(b),meet(B(1)-(a-b).mag()*half,(a+b).mag()*half-B(1)));
    if(2*Big(q.h)<-S)return -1;
    if(i==619){
        if(q.h>=S-S/1000)return 0;
    }else if(q.h>=S-S/100000000||4*Big(S-q.h)<S-q.l)return 0;
    q.l=max(q.l,-S/2);
    B k=(B(2)+B(4)*q).root()*(B(1)-q).root().inv();
    p[i]=p[t]+(a+b+a.cross(b)*(k*sign))*(half*(B(1)+q).inv());
    return 1;
}
#include "long_straight_barrier427.hpp"

vector<Case> restOld,rest,restA;
// Each outer box gets a fresh lazy tree of turns for 591. A negative
// flag rules out the interval by old geometry. Zero needs subdivision.
// The recursion only succeeds on a contact or success on both children.
struct Node{
    V a,b;
    int z=0,l=-1,r=-1;
    Arc y;
};
vector<Node> tree;
int grow(Arc y){
    int k=tree.size();
    tree.emplace_back();
    V ray=Edge{115,235,116}.ray(y);
    p[591]=refine(p[115]+ray,p[115],p[235],p[116],opposite(y));
    int h=root(590,115,p[234]-p[115],p[591]-p[115],1);
    if(h>0){
        p[590]=refine(p[590],p[115],p[234],p[591],B(1));
        if(cache.hit(restOld))h=-1;
    }
    tree[k].z=h;tree[k].a=p[590];tree[k].b=p[591];tree[k].y=y;
    return k;
}
int checks,blocks,passA;

bool block(int k,int depth,const vector<Case>&rows){
    ++checks;
    Node q=tree[k];
    if(q.z<0)return true;
    p[590]=q.a;p[591]=q.b;
    if(q.z&&cache.hit(rows))return true;
    if(!depth)return false;
    if(q.l<0){int i=grow(child(q.y,false));tree[k].l=i;}
    if(!block(tree[k].l,depth-1,rows))return false;
    if(q.r<0){int i=grow(child(q.y,true));tree[k].r=i;}
    return block(tree[k].r,depth-1,rows);
}

// In the final interval split the turn of 591 at .025. Only the
// low interval can use the separate positive-root exclusion at 235.
Arc endpoint{-1,3*S/1000,(190*S+999)/1000};
bool finish,lowEnd;
const Z tipLo=-605*S/1000,tipHi=-555*S/1000;
int by235;
bool test(Arc x,Arc y,int depth){
    assert(++inner<30000000);if(inner>limit)return false;
    V a=tip(617,{233,386,109},x),b=tip(618,{233,553,110},y);
    if(coupled&&x.d<0&&depth<24){
        p[617]=refine(p[617],p[233],p[386],p[109],opposite(x));
    }
    if(coupled && x.h-x.l<S/64 && barrier(x))return true;
    for(int s:{1,-1}){
        if(lowEnd&&s==1&&x.d==-1&&x.l>=tipLo&&x.h<=tipHi&&y.d==-1){
            ++by235;continue;
        }
        int z=root(619,233,a,b,s);
        if(z<0)return true;
        if(coupled&&z&&depth<=20&&x.d<0&&y.d<0){
            p[619]=refine(p[619],p[233],p[617],p[618],B(1));
        }
        if(z&&cache.hit(newrows))continue;
        if(z&&depth<21&&depth%4==0
           &&bridge(Arc{1,-(440*S+999)/1000,-119*S/1000},10)){
            ++by378;continue;
        }
        if(coupled&&z&&x.d<0&&depth%2==0&&block(0,depth>18?7:depth>14?9:12,rest)){++blocks;continue;}
        if(!depth)return false;
        if((coupled?4:1)*(x.h-x.l)>=y.h-y.l)return test(child(x,false),y,depth-1)&&test(child(x,true),y,depth-1);
        return test(x,child(y,false),depth-1)&&test(x,child(y,true),depth-1);
    }
    return true;
}
// Pre-filter one circle at a time. Rows in each group contain
// only old sites and the indicated tip. Adjacent intervals that
// survive are merged without losing any point of their union.
vector<Case> first,second;
int cheap=0;
void cut(int i,Edge e,Arc x,const vector<Case>& rows,vector<Arc>& keep,int depth){
    ++cheap;
    tip(i,e,x);
    if(cache.hit(rows)||(coupled&&i==617&&barrier(x)))return;
    if(coupled&&i==617&&x.d<0&&depth<=1&&block(0,depth?4:7,restA)){++passA;return;}
    if(depth==0){keep.push_back(x);return;}
    cut(i,e,child(x,false),rows,keep,depth-1);
    cut(i,e,child(x,true),rows,keep,depth-1);
}
vector<Arc> merge_arcs(vector<Arc> keep){
    vector<Arc> arcs;
    for(auto x:keep){
        if(!arcs.empty()&&arcs.back().d==x.d&&arcs.back().h==x.l)arcs.back().h=x.h;
        else arcs.push_back(x);
    }
    return arcs;
}
bool sweep(int depth){
    tree.clear();
    if(coupled)grow(endpoint);
    vector<Arc> left,right;
    int n=depth==18?4:6;
    for(auto x:circle)cut(617,{233,386,109},x,first,left,n);
    if(left.empty())return true;
    for(auto y:rightCircle)cut(618,{233,553,110},y,second,right,n);
    auto A=merge_arcs(left),B=merge_arcs(right);
    for(auto x:A)for(auto y:B){
        if(finish&&x.d<0){
            if(x.l<tipLo&&!test({-1,x.l,min(tipLo,x.h)},y,depth))return false;
            if(x.h>tipHi&&!test({-1,max(x.l,tipHi),x.h},y,depth))return false;
            Z l=max(x.l,tipLo),r=min(x.h,tipHi);
            if(l<=r&&!test({-1,l,r},y,depth))return false;
        }else if(!test(x,y,depth))return false;
    }
    return true;
}

// For the positive chart of 386 use both signs for 234.
// No contact involving 590 or 591 is needed here.
Arc domain;
bool excludeWing(Arc x,int depth){
    V E=p[115]-p[109],U=p[233]-p[109];
    V A=Edge{109,115,78}.ray(domain);
    V C=Edge{109,233,110}.ray(x);
    if(((A-U).dot(C-E)+half-U.dot(E)).sign())return true;
    p[386]=refine(p[109]+C,p[109],p[233],p[110],opposite(x));
    C=p[386]-p[109];
    V K=p[109]+A;
    for(int s:{1,-1}){
        int z=root(234,109,C,E,s);
        if(z<0)continue;
        if(!z)return false;
        V delta=p[234]-K;
        if(delta.x.sign()||delta.y.sign()||delta.z.sign())continue;
        p[234]=refine(p[234],p[109],p[115],p[386],B(1));
        if(cache.hit(oldrows))continue;
        limit=inner+(depth<7?180:depth<11?850:depth<14?3000:depth<17?8000:130000);
        if(!sweep(depth<11?18:34))return false;
    }
    return true;
}

void visit(Arc x,int depth=0){
    assert(++outer<100000);
    if(excludeWing(x,depth)){++leaves;return;}
    assert(depth<17);
    visit(child(x,false),depth+1);
    visit(child(x,true),depth+1);
}

// Joint chart. Construct the two turns directly. Any placement satisfying
// the unit edge and the retained sign passes all three necessary tests.
int cuts;
void joint(Arc x,Arc y,int depth=0){
    assert(++outer<100000);
    wingTurn=y;
    assert(x.d==-1&&y.d==-1);
    V U=p[233]-p[109],E=p[115]-p[109];
    p[386]=refine(p[109]+Edge{109,233,110}.ray(y),p[109],p[233],p[110],opposite(y));
    p[234]=refine(p[109]+Edge{109,115,78}.ray(x),p[109],p[115],p[78],opposite(x));
    V A=p[234]-p[109],C=p[386]-p[109];
    B lhs=(A-U).dot(E-C);
    if((A-U).cross(U).dot(C).sign()==1||
       (lhs-((U-E).mag()-B(1))*half).sign()||(lhs-half+U.dot(E)).sign()){
        ++cuts;++leaves;return;
    }

    if(max(x.h-x.l,y.h-y.l)<S/250){
        if(cache.hit(oldrows)){++leaves;return;}
        limit=inner+(depth<13?1500:depth<17?3500:depth<21?6000:20000);
        if(sweep(depth<12?18:28)){++leaves;return;}
    }
    assert(depth<29);
    if(x.h-x.l>2*(y.h-y.l)){
        joint(child(x,false),y,depth+1);joint(child(x,true),y,depth+1);
    }else{
        joint(x,child(y,false),depth+1);joint(x,child(y,true),depth+1);
    }
}

void report(){
    cout<<" leaves "<<leaves<<" joint cuts "<<cuts<<" fan visits "<<inner
        <<" bridge cuts "<<by378<<" derivative cuts "<<barrierCuts
        <<" endpoint cuts "<<blocks<<" endpoint checks "<<checks<<" first cuts "<<passA<<endl;
}
void segment(int l,int r){
    coupled=true;
    outer=inner=leaves=by378=cheap=cuts=barrierCuts=blocks=checks=passA=0;
    joint({-1,-(r*S+999999)/1000000,-l*S/1000000},
          {-1,289*S/1000,(430*S+999)/1000});
    assert(2*leaves-outer==1);
    cout<<"negative "<<l<<" "<<r;
    report();
}
#include "long_straight_right235.hpp"

int main(int argc,char**argv){
    finish=argc==2&&string(argv[1])=="--finish";
    assert(argc==1||finish);
    int prec;cin>>prec;assert(cin&&prec==bits);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    read_rows(oldrows);read_rows(newrows);
    read_rows(cross378);
    for(auto row:newrows){
        int mask=0;
        for(int term:row)for(int j:keys[abs(term)-1])if(j>=617)mask|=1<<(j-617);
        if(mask==1)first.push_back(row);
        if(mask==2)second.push_back(row);
    }
    read_rows(restOld);read_rows(rest);read_rows(restA);
    if(finish)read235();
    cache.setup();
    string extra;assert(!(cin>>extra));
    for(int d:{-1,1})for(int s:{-1,1})
        circle.push_back(s<0?Arc{d,-S,0}:Arc{d,0,S});

    rightCircle={{-1,40*S/1000,(149*S+999)/1000},
                 {1,0,(47*S+999)/1000},
                 {1,218*S/1000,(649*S+999)/1000}};
    if(finish){
        // This checks a superset of every box for which test() may
        // skip a sign. A failed cover aborts before enabling that cut.
        positive235();
        cout<<"591 high ";
        endpoint={-1,25*S/1000,(190*S+999)/1000};
        segment(377000,387000);
        cout<<"591 low ";
        lowEnd=true;
        endpoint={-1,3*S/1000,(25*S+999)/1000};
        segment(377000,387000);
        cout<<"positive cuts including parents "<<by235<<endl;
        return 0;
    }
    domain={-1,-(401*S+999)/1000,-264*S/1000};
    visit(Arc{1,0,(49*S+999)/1000});
    assert(2*leaves-outer==1);
    cout<<"positive";report();
    segment(264000,320000);
    segment(320000,364000);
    segment(364000,373000);
    segment(373000,377000);
    segment(387000,390000);
    segment(390000,401000);
}
