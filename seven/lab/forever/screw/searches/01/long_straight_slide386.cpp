// Cover the inherited signs at 233 or 234. Each old interval must exclude
// both signs on the allowed tip product, or fail by old contacts.
#include "long_straight_angles.hpp"

Cache cache;
vector<Case> oldrows,newrows;
vector<Arc> circle;
int outer,inner,leaves,limit,by378;
bool high,other,wing,coupled,reflected;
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
    if(i==619||!high){
        if(q.h>=S-S/1000)return 0;
    }else if(q.h>=S-S/100000000||4*Big(S-q.h)<S-q.l)return 0;
    q.l=max(q.l,-S/2);
    B k=(B(2)+B(4)*q).root()*(B(1)-q).root().inv();
    p[i]=p[t]+(a+b+a.cross(b)*(k*sign))*(half*(B(1)+q).inv());
    return 1;
}
#include "long_straight_barrier427.hpp"

bool test(Arc x,Arc y,int depth){
    assert(++inner<12000000);if(inner>limit)return false;
    V a=tip(617,{233,386,109},x),b=tip(618,{233,553,110},y);
    if(coupled && x.h-x.l<S/64 && barrier(x))return true;
    for(int s:{1,-1}){
        int z=root(619,233,a,b,s);
        if(z<0)return true;
        if(z&&cache.hit(newrows))continue;
        // Use the bridge test only where helpful. Skipping it
        // never discharges a subproblem.
        bool tryBridge=other?(depth%4==0):
            (s==-1&&x.d==-1&&y.d==-1&&y.l>=0&&depth%3==0);
        if(high&&!reflected&&z&&depth<21&&tryBridge
           &&bridge(Arc{1,-(440*S+999)/1000,-119*S/1000},10)){
            ++by378;continue;
        }
        if(!depth)return false;
        if(x.h-x.l>=y.h-y.l)return test(child(x,false),y,depth-1)&&test(child(x,true),y,depth-1);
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
    vector<Arc> left,right;
    int n=depth==18?4:6;
    for(auto x:circle)cut(617,{233,386,109},x,first,left,n);
    if(left.empty())return true;
    for(auto y:rightCircle)cut(618,{233,553,110},y,second,right,n);
    auto A=merge_arcs(left),B=merge_arcs(right);
    for(auto x:A)for(auto y:B)if(!test(x,y,depth))return false;
    return true;
}

// In the short interval 234 comes close to 233. Turn 386
// instead. Retain both signs for 234 in these new coordinates.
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
        int y=root(590,115,p[234]-p[115],p[591]-p[115],1);
        if(y<0)continue;
        if(!y)return false;
        p[590]=refine(p[590],p[115],p[234],p[591],B(1));
        if(cache.hit(oldrows))continue;
        limit=inner+(depth<7?180:depth<11?850:depth<14?3000:depth<17?8000:130000);
        if(!sweep(depth<11?18:34))return false;
    }
    return true;
}

bool exclude234(Arc x,int depth){
    V a=Edge{109,115,78}.ray(x);
    p[234]=refine(p[109]+a,p[109],p[115],p[78],opposite(x));
    a=p[234]-p[109];
    int j=root(386,109,a,p[233]-p[109],-1);
    if(j<0)return true;
    if(!j)return false;
    int l=root(590,115,p[234]-p[115],p[591]-p[115],1);
    if(l<0)return true;
    if(!l)return false;
    p[386]=refine(p[386],p[109],p[233],p[234],B(1));
    p[590]=refine(p[590],p[115],p[234],p[591],B(1));
    if(cache.hit(oldrows))return true;
    limit=inner+(depth<7?180:depth<11?850:depth<14?3000:depth<17?8000:130000);
    return sweep(depth<11?18:34);
}

bool exclude(Arc x,int depth){
    V a=Edge{109,110,69}.ray(x);
    p[233]=p[109]+a;
    p[233]=refine(p[233],p[109],p[110],p[69],opposite(x));
    a=p[233]-p[109];
    int j=root(386,109,a,p[234]-p[109],1);
    int l=root(553,110,p[233]-p[110],p[552]-p[110],1);
    if(j<0||l<0)return true;
    if(!j||!l)return false;
    p[386]=refine(p[386],p[109],p[233],p[234],B(1));
    p[553]=refine(p[553],p[110],p[233],p[552],B(1));
    if(cache.hit(oldrows))return true;
    // A failed attempt or a budget cutoff forces another outer split.
    if(high){
        limit=inner+(depth<4?180:depth<7?850:depth<10?3000:depth<12?8000:130000);
        return sweep(depth<7?18:34);
    }
    limit=inner+(depth<6?220:depth<9?1100:depth<12?3600:depth<14?11000:200000);
    return sweep(depth<9?18:34);
}

void visit(Arc x,int depth=0){
    assert(++outer<50000);
    if(wing?excludeWing(x,depth):other?exclude234(x,depth):exclude(x,depth)){++leaves;return;}
    assert(depth<(other?17:high?12:14));
    visit(child(x,false),depth+1);
    visit(child(x,true),depth+1);
}


// Joint chart. Construct the two turns directly. Any placement satisfying
// the unit edge and the retained sign passes all three necessary tests.
int cuts;
void joint(Arc x,Arc y,int depth=0){
    assert(++outer<50000);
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
    int z=root(590,115,p[234]-p[115],p[591]-p[115],1);
    if(z<0){++leaves;return;}
    if(z==1&&max(x.h-x.l,y.h-y.l)<S/250){
        p[590]=refine(p[590],p[115],p[234],p[591],B(1));
        limit=inner+(depth<13?1500:depth<17?3500:depth<21?6000:20000);
        if(sweep(depth<12?18:28)){++leaves;return;}
    }
    assert(depth<26);
    if(x.h-x.l>2*(y.h-y.l)){
        joint(child(x,false),y,depth+1);joint(child(x,true),y,depth+1);
    }else{
        joint(x,child(y,false),depth+1);joint(x,child(y,true),depth+1);
    }
}

int main(int argc,char** argv){
    // A reflected 479 changes both the contacts and the available arc
    // at 378. In this mode the latter projection is never used.
    reflected=argc==2&&(string(argv[1])=="--flip233"||string(argv[1])=="--flip234");
    wing=argc==2&&string(argv[1])=="--wing";
    coupled=argc==2&&(string(argv[1])=="--joint"||string(argv[1])=="--flip234");
    other=coupled||wing||(argc==2&&string(argv[1])=="--234");
    high=reflected||other||(argc==2&&string(argv[1])=="--upper");
    assert(argc==1||high);
    int prec;cin>>prec;assert(cin&&prec==bits);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    read_rows(oldrows);read_rows(newrows);
    if(high&&!reflected)read_rows(cross378);
    for(auto row:newrows){
        int mask=0;
        for(int term:row)for(int j:keys[abs(term)-1])if(j>=617)mask|=1<<(j-617);
        if(mask==1)first.push_back(row);
        if(mask==2)second.push_back(row);
    }
    cache.setup();
    string extra;assert(!(cin>>extra));
    for(int d:{-1,1})for(int s:{-1,1})
        circle.push_back(s<0?Arc{d,-S,0}:Arc{d,0,S});
    rightCircle=circle;
    if(other){
        // The 233--553 filter and the independent cut at 236
        // in hinge386 leave exactly these three candidate arcs.
        rightCircle={{-1,40*S/1000,(149*S+999)/1000},
                     {1,0,(47*S+999)/1000},
                     {1,218*S/1000,(649*S+999)/1000}};
        if(coupled){
            for(auto [l,r]:{pair{265800,320000},pair{320000,364000},
                            pair{364000,390000},pair{390000,400300}}){
                outer=inner=leaves=by378=cheap=cuts=barrierCuts=0;
                joint({-1,-(r*S+999999)/1000000,-l*S/1000000},
                      {-1,289*S/1000,(430*S+999)/1000});
                assert(2*leaves-outer==1);
                cout<<"negative wing "<<l<<" "<<r<<" leaves "<<leaves
                    <<" unit or sign "<<cuts<<" fan visits "<<inner
                    <<" bridge cuts "<<by378<<" barrier cuts "<<barrierCuts<<endl;
            }
            // On the positive chart the centers 386 and 115 stay apart.
            // Reconstruct 234 from them instead, retaining both signs.
            coupled=false;
            wing=true;
            domain={-1,-(4003*S+9999)/10000,-2658*S/10000};
            outer=inner=leaves=by378=cheap=0;
            visit(Arc{1,0,(49*S+999)/1000});
            assert(2*leaves-outer==1);
            cout<<"positive wing leaves "<<leaves<<" fan visits "<<inner
                <<" bridge cuts "<<by378<<endl;
            return 0;
        }
        if(wing){
            for(Arc part:{Arc{-1,-(4003*S+9999)/10000,-3996*S/10000},
                          Arc{-1,-(3994*S+9999)/10000,-3950*S/10000},
                          Arc{-1,-(3950*S+9999)/10000,-3900*S/10000}}){
                domain=part;
                outer=inner=leaves=by378=cheap=0;
                visit(Arc{-1,289*S/1000,(430*S+999)/1000});
                visit(Arc{1,0,(49*S+999)/1000});
                assert(2*leaves-outer==2);
                cout<<"wing leaves "<<leaves<<" bridge cuts "<<by378<<" tip tests "
                    <<cheap<<" inner visits "<<inner<<endl;
            }
            return 0;
        }
        for(Arc x:{Arc{-1,-(320*S+999)/1000,-265*S/1000},
                   Arc{-1,-(350*S+999)/1000,-320*S/1000},
                   Arc{-1,-(360*S+999)/1000,-350*S/1000},
                   Arc{-1,-(363*S+999)/1000,-360*S/1000},
                   Arc{-1,-(364*S+999)/1000,-363*S/1000}}){
            outer=inner=leaves=by378=cheap=0;
            visit(x);
            assert(2*leaves-outer==1);
            cout<<"234 leaves "<<leaves<<" bridge cuts "<<by378<<" tip tests "
                <<cheap<<" inner visits "<<inner<<endl;
        }
        return 0;
    }
    if(reflected){
        // For the reflected 233 case both tip circles remain complete.
        visit(Arc{-1,532*S/1000,(553*S+999)/1000});
    }else if(high){
        // y outside [-.080,.050] on the negative chart.
        rightCircle[0].h=-80*S/1000;
        rightCircle[1].l=50*S/1000;
        visit(Arc{-1,549*S/1000,(553*S+999)/1000});
    }else visit(Arc{-1,532*S/1000,(549*S+999)/1000});
    assert(2*leaves-outer==1);
    cout<<(high?"high":"low")<<" 233 leaves "<<leaves<<" bridge cuts "<<by378<<" tip tests "<<cheap<<" inner visits "<<inner<<endl;
}
