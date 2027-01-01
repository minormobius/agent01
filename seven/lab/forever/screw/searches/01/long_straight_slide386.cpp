// Cover the inherited ++ branch. Each old interval must exclude
// both signs on the allowed tip product, or fail by old contacts.
#include "long_straight_angles.hpp"

Cache cache;
vector<Case> oldrows,newrows;
vector<Arc> circle;
int outer,inner,leaves,limit,by378;
bool high;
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
bool test(Arc x,Arc y,int depth){
    assert(++inner<12000000);if(inner>limit)return false;
    V a=tip(617,{233,386,109},x),b=tip(618,{233,553,110},y);
    for(int s:{1,-1}){
        int z=root(619,233,a,b,s);
        if(z<0)return true;
        if(z&&cache.hit(newrows))continue;
        // Use the bridge test only where helpful. Skipping it
        // never discharges a subproblem.
        if(high&&z&&s==-1&&x.d==-1&&y.d==-1&&y.l>=0&&depth<21&&depth%3==0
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
    if(cache.hit(rows))return;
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
    if(exclude(x,depth)){++leaves;return;}
    assert(depth<(high?12:14));
    visit(child(x,false),depth+1);
    visit(child(x,true),depth+1);
}

int main(int argc,char** argv){
    high=argc==2&&string(argv[1])=="--upper";
    assert(argc==1||high);
    int prec;cin>>prec;assert(cin&&prec==bits);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    read_rows(oldrows);read_rows(newrows);
    if(high)read_rows(cross378);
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
    if(high){
        // y outside [-.080,.050] on the negative chart.
        rightCircle[0].h=-80*S/1000;
        rightCircle[1].l=50*S/1000;
        visit(Arc{-1,549*S/1000,(553*S+999)/1000});
    }else visit(Arc{-1,532*S/1000,(549*S+999)/1000});
    assert(2*leaves-outer==1);
    cout<<(high?"high":"low")<<" 233 leaves "<<leaves<<" bridge cuts "<<by378<<" tip tests "<<cheap<<" inner visits "<<inner<<endl;
}
