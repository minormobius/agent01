// Independent integer separating planes and a median tree of padded triangles.
// Input is the text stream from lift.py. Compile with g++ -std=c++17 -O3.
#include <algorithm>
#include <array>
#include <cmath>
#include <cstdint>
#include <iostream>
#include <numeric>
#include <stdexcept>
#include <vector>
using namespace std;
using Z = int64_t;
using W = __int128;
using Point = array<Z,3>;
using Vec = array<double,3>;
using Face = array<int,3>;
void need(bool x){if(!x) throw runtime_error("failed certificate");}
vector<Point> xyz;
vector<Face> faces;
Z countAll=0, tested[3]={}, partitions=0;
Vec delta(int a,int b){
    Vec v;
    for(int k=0;k<3;k++) v[k]=double(xyz[a][k]-xyz[b][k]);
    return v;
}
Vec cross(Vec x,Vec y){
    return {x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]};
}
bool separated(Face a,int na,Face b,int nb){
    auto axis=[&](Vec v){
        double m=max({abs(v[0]),abs(v[1]),abs(v[2])});
        if(!(m>0 && isfinite(m))) return false;
        Point n;
        Z l1=0;
        for(int j=0;j<3;j++){
            n[j]=llround(1e12*(v[j]/m));
            need(abs(n[j])<=1000000000001LL);
            l1+=abs(n[j]);
        }
        // Every difference must have the same sign, including padding.
        int sign=0;
        for(int i=0;i<na;i++)for(int k=0;k<nb;k++){
            W s=0;
            for(int j=0;j<3;j++)s+=W(n[j])*(xyz[a[i]][j]-xyz[b[k]][j]);
            int next=(s>4*l1)-(s< -4*l1);
            if(!next || (sign && next!=sign))return false;
            sign=next;
        }
        return sign!=0;
    };
    if(na==3 && axis(cross(delta(a[1],a[0]),delta(a[2],a[0]))))return true;
    if(nb==3 && axis(cross(delta(b[1],b[0]),delta(b[2],b[0]))))return true;
    for(int i=0;i<na;i++)for(int j=0;j<nb;j++){
        auto d=delta(a[i],b[j]);
        if(axis(d))return true;
        for(int k=0;k<i;k++){
            auto e=delta(a[i],a[k]);
            if(axis(cross(e,cross(d,e))))return true;
            for(int l=0;l<j;l++)if(axis(cross(e,delta(b[j],b[l]))))return true;
        }
        for(int l=0;l<j;l++){
            auto e=delta(b[j],b[l]);
            if(axis(cross(e,cross(d,e))))return true;
        }
    }
    return false;
}
void pairTest(int i,int j){
    auto u=faces[i],v=faces[j];
    Face a{},b{},shared{};
    int m=0,n=0,h=0;
    for(auto k:u){
        if(find(v.begin(),v.end(),k)==v.end())a[m++]=k;
        else shared[h++]=k;
    }
    for(auto k:v)if(find(u.begin(),u.end(),k)==u.end())b[n++]=k;
    need(h<3 && n==m && n+h==3);
    tested[h]++;
    for(int mask=0;mask<(1<<h);mask++){
        int r=m,s=n;
        for(int k=0;k<h;k++){
            if(mask&(1<<k))a[r++]=shared[k];
            else b[s++]=shared[k];
        }
        partitions++;
        if(!separated(a,r,b,s)){
            cerr<<"unresolved "<<i<<" "<<j<<" "<<mask<<endl;
            need(false);
        }
    }
}
struct Box {
    Point lo,hi;
    bool skips(const Box& x)const{
        for(int k=0;k<3;k++)
            if(x.lo[k]-hi[k]>4 || lo[k]-x.hi[k]>4)return true;
        return false;
    }
    void include(const Point& p){
        for(int k=0;k<3;k++){lo[k]=min(lo[k],p[k]);hi[k]=max(hi[k],p[k]);}
    }
};
struct Node{Box box;int l,r,left=-1,right=-1;};
vector<Box> bounds;
vector<int> order;
vector<Node> tree;
int build(int l,int r){
    Box box=bounds[order[l]];
    for(int i=l+1;i<r;i++){
        box.include(bounds[order[i]].lo);box.include(bounds[order[i]].hi);
    }
    int id=tree.size();
    tree.push_back({box,l,r});
    if(r-l>5){
        int k=0;
        for(int j=1;j<3;j++)if(box.hi[j]-box.lo[j]>box.hi[k]-box.lo[k])k=j;
        int m=(l+r)/2;
        auto center=[&](int i){return bounds[i].lo[k]+bounds[i].hi[k];};
        nth_element(order.begin()+l,order.begin()+m,order.begin()+r,
                    [&](int i,int j){return center(i)<center(j);});
        int x=build(l,m), y=build(m,r);
        tree[id].left=x;tree[id].right=y;
    }
    return id;
}
void visit(int a,int b){
    const auto &u=tree[a],&v=tree[b];
    if(u.box.skips(v.box)){
        countAll+=Z(u.r-u.l)*(v.r-v.l);
    }else if(u.left<0 && v.left<0){
        for(int i=u.l;i<u.r;i++)for(int j=a==b?i+1:v.l;j<v.r;j++){
            countAll++;
            if(!bounds[order[i]].skips(bounds[order[j]]))pairTest(order[i],order[j]);
        }
    }else if(a==b){
        visit(u.left,u.left);visit(u.left,u.right);visit(u.right,u.right);
    }else if(u.r-u.l>=v.r-v.l){
        visit(u.left,b);visit(u.right,b);
    }else{
        visit(a,v.left);visit(a,v.right);
    }
}
struct Link {
    array<int,7> start,finish;
    int d=0;
    void add(int a,int b){
        need(d<7);start[d]=a;finish[d++]=b;
    }
    bool complete(){
        need(d>0);
        int head=-1;
        for(int i=0;i<d;i++){
            for(int j=0;j<i;j++)need(start[i]!=start[j]&&finish[i]!=finish[j]);
            if(find(finish.begin(),finish.begin()+d,start[i])==finish.begin()+d){
                need(head==-1);head=i;
            }
        }
        need((head<0)==(d==7));
        int j=head<0?0:head,mask=0;
        while(j<d && !(mask&(1<<j))){
            mask|=1<<j;
            j=find(start.begin(),start.begin()+d,finish[j])-start.begin();
        }
        need(mask==(1<<d)-1);
        return head<0;
    }
};
int main(){
    ios::sync_with_stdio(false);cin.tie(nullptr);
    int n,t;
    need(bool(cin>>n>>t)&&n==808242&&t==1048304);
    xyz.resize(n);faces.resize(t);
    for(auto &p:xyz)for(auto &c:p)need(bool(cin>>c)&&c>=-100000000000000000LL&&c<=100000000000000000LL);
    vector<Link> links(n);
    for(auto &f:faces){
        for(int &v:f)need(bool(cin>>v)&&v>=0&&v<n);
        for(int j=0;j<3;j++){
            int a=f[j],b=f[(j+1)%3],c=f[(j+2)%3];
            need(a!=b);links[a].add(b,c);
        }
        Box box{xyz[f[0]],xyz[f[0]]};
        box.include(xyz[f[1]]);box.include(xyz[f[2]]);
        bounds.push_back(box);
    }
    vector<int> edge;
    for(int i=0;i<n;i++)if(!links[i].complete())edge.push_back(i);
    need(edge.size()==568178 && 2*(n+t-1)==3*t+int(edge.size()));
    auto distance=[&](vector<int> q){
        vector<int> d(n,-1);
        for(int i:q)d[i]=0;
        for(size_t i=0;i<q.size();i++){
            auto &link=links[q[i]];
            for(int j=0;j<link.d;j++)for(int v:{link.start[j],link.finish[j]}){
                if(d[v]<0){d[v]=d[q[i]]+1;q.push_back(v);}
            }
        }
        need(q.size()==size_t(n));return d;
    };
    auto depth=distance(edge),r=distance({0});
    cout<<"radius "<<*max_element(r.begin(),r.end())<<" depth counts";
    for(int j=0;j<=8;j++)cout<<" "<<count_if(depth.begin(),depth.end(),[j](int x){return x>=j;});
    cout<<endl;
    order.resize(t);iota(order.begin(),order.end(),0);
    build(0,t);visit(0,0);
    need(countAll==Z(t)*(t-1)/2);
    cout<<"pairs "<<countAll<<" boxes "<<tested[0]<<" "<<tested[1]<<" "<<tested[2]
        <<" hull tests "<<partitions<<endl;
}
