// Integer interval proof for the moving 569 subproblem. The Python
// driver validates the subcomplex, crossing witnesses and input domains.
#ifdef NDEBUG
#error Run with assertions enabled
#endif
#include <algorithm>
#include <array>
#include <cassert>
#include <climits>
#include <cmath>
#include <cstdint>
#include <cstdlib>
#include <iostream>
#include <map>
#include <vector>

using namespace std;
using Z=int64_t;
using Big=__int128;

// Endpoints in units of 2^-40. In C++20 signed right shift rounds
// down. Products of two int64_t endpoints fit signed __int128.
constexpr Z S=Z(1)<<40;
Z narrow(Big v){assert(v<INT64_MAX&&v>INT64_MIN);return Z(v);}
Z lower(Big v){return narrow(v>>40);}
Z upper(Big v){return -lower(-v);}
struct B {
 Z l,h;
 B():l(0),h(0){}
 B(int x):l(narrow(Big(x)*S)),h(l){}
 B(Z a,Z b):l(a),h(b){assert(l<=h&&l>INT64_MIN&&h<INT64_MAX);}
 int sign()const{return (l>0)-(h<0);}
 B operator-()const{return {-h,-l};}
 B operator+(B b)const{return {narrow(Big(l)+b.l),narrow(Big(h)+b.h)};}
 B operator-(B b)const{return *this+(-b);}
 B operator*(B b)const{
    Big u=Big(l)*b.l,v=Big(l)*b.h,w=Big(h)*b.l,z=Big(h)*b.h;
    return {lower(min(min(u,v),min(w,z))),upper(max(max(u,v),max(w,z)))};
 }
 B sq()const{
    Big a=Big(l)*l,b=Big(h)*h;
    return {sign()?lower(min(a,b)):0,upper(max(a,b))};
 }
 B inv()const{
    assert(l>0);Big t=Big(S)*S;
    return {narrow(t/h),narrow((t+l-1)/l)};
 }
 B root()const{
    assert(l>=0);
    // Floating point only proposes bounds. Check by integer squaring.
    Z a=sqrtl((long double)l*S),b=Z(sqrtl((long double)h*S))+1;
    if(Big(a)*a>Big(l)*S)--a;
    assert(b>=a&&a>=0&&Big(a)*a<=Big(l)*S&&Big(b)*b>=Big(h)*S);return {a,b};
 }
};
B meet(B a,B b){return {max(a.l,b.l),min(a.h,b.h)};}

struct V {
 B x,y,z;
 V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
 V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
 V operator*(B s)const{return {x*s,y*s,z*s};}
 B dot(V b)const{return x*b.x+y*b.y+z*b.z;}
 V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
 B mag()const{return x.sq()+y.sq()+z.sq();}
};
B half(S/2,S/2);
V p[630];using F=array<int,3>;using K=array<int,4>;using Case=array<int,5>;
struct Arc{int d;Z l,h;};
struct Edge{
 int t,i,j;
 V ray(Arc x)const{
    // 2z/(1+z^2) is increasing on [-1,1].
    assert(-S<=x.l && x.l<=x.h && x.h<=S);
    V u=p[i]-p[t],v=p[j]-p[t];B z(x.l,x.h);
    B c=(B(1)-z.sq())*(B(1)+z.sq()).inv();
    auto sin=[](Z t){B y(t,t);return B(2)*y*(B(1)+y.sq()).inv();};
    B s(sin(z.l).l,sin(z.h).h);
    return u*half+((v-u*half)*c+u.cross(v)*s)*B(x.d);
 }
};
// A bridge on the positive chart cannot equal its old opposite.
// For determinants involving both labels we may substitute the
// difference divided by |z|/(1+z^2). Never apply this to old 569.
struct Alt{int k=-1;V dir;};
Alt delta[630];
V tip(int k,Edge e,Arc x){
    V r=e.ray(x);p[k]=p[e.t]+r;delta[k].k=-1;
    if(x.d==1&&(x.l>=0||x.h<=0)){
        V u=p[e.i]-p[e.t],v=p[e.j]-p[e.t];
        delta[k]={e.j,((u-v*2)*B(x.l,x.h)+u.cross(v)*2)*B(x.l>=0?1:-1)};
    }
    return r;
}
B det(V a,V b,V c){return a.dot(b.cross(c));}
// Four labels are always sorted. Alternative origins use even
// permutations, or reverse the result after an odd permutation.
int orient(K k){
    for(int i=1;i<4;i++)if(delta[k[i]].k>=0&&find(k.begin(),k.end(),delta[k[i]].k)!=k.end()){
        V c[3];for(int j=1;j<4;j++)c[j-1]=(j==i)?delta[k[j]].dir:p[k[j]]-p[k[0]];
        return det(c[0],c[1],c[2]).sign();
    }
    V a=p[k[0]],b=p[k[1]],c=p[k[2]],d=p[k[3]];
    int s=det(b-a,c-a,d-a).sign();
    if(!s)s=-det(a-d,b-d,c-d).sign();
    if(!s)s=det(c-b,a-b,d-b).sign();
    return s;
}

// A signed integer indexes the canonical determinant up to parity.
vector<K> keys;
map<K,int> idx;
int term(K k){
 int s=1;
 for(int i=0;i<4;i++)for(int j=i+1;j<4;j++)if(k[i]>k[j])swap(k[i],k[j]),s=-s;
 assert(adjacent_find(k.begin(),k.end())==k.end());
 if(!idx.count(k)){keys.push_back(k);idx[k]=keys.size();}
 return s*idx[k];
}
Case terms(Case v){
 auto [i,j,a,b,c]=v;
 return {term({a,b,c,i}),term({a,b,j,c}),term({i,j,a,b}),term({i,j,b,c}),term({i,j,c,a})};
}

// Signs are cached only for one set of interval coordinates (stamp).
// If a row needs just one weak sign, remember the signed stamp. A
// second row asking for the other sign covers all cases including zero.
struct Cache{
 int stamp=0;
 vector<int> seen,val,want;
 void setup(){seen.resize(keys.size()+1);val.resize(keys.size()+1);want.resize(keys.size()+1);}
 bool hit(const vector<Case>& rows){
    assert(stamp<INT_MAX);
    ++stamp;
    for(auto &row:rows){
        int miss=0,needed=0,group=0;bool ok=true;
        for(int i=0;i<5;i++){
            if(i==2){if(miss)needed=group;group=0;}
            int q=row[i],j=abs(q);
            if(seen[j]!=stamp)seen[j]=stamp,val[j]=orient(keys[j-1]);
            int z=q>0?val[j]:-val[j];
            if(!z){if(miss){ok=false;break;}miss=q;}
            else if(group&&group!=z){ok=false;break;}
            else group=z;
        }
        if(!ok)continue;
        if(!miss)return true;
        int demand=(miss<0?-1:1)*(needed?needed:group);
        if(want[abs(miss)]==-demand*stamp)return true;
        want[abs(miss)]=demand*stamp;
    }
    return false;
 }
};

Edge leftEdge{345,566,175},rightEdge{345,569,176};
vector<Case> rows, crossing;
Cache cache;
V original569;
long long dead=0, met=0, impossible=0, tests=0;
Arc child(Arc x, bool high){
    Z m=x.l+(x.h-x.l)/2;
    return high?Arc{x.d,m,x.h}:Arc{x.d,x.l,m};
}
Arc read_arc(){
    int d,s,a,b;
    cin>>d>>s>>a>>b;
    assert(cin&&(d==1||d==-1)&&(s==1||s==-1)&&0<=a&&a<b&&b<=1000);
    Z l=a*S/1000,h=(b*S+999)/1000;
    return s==1?Arc{d,l,h}:Arc{d,-h,-l};
}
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
void read_rows(vector<Case>& target){
    int n;cin>>n;assert(cin&&n>0);
    for(int i=0;i<n;i++){
        Case c;
        for(int &x:c){cin>>x;assert(cin&&x>=0&&x<=620);}
        target.push_back(terms(c));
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
