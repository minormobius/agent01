// A6. Independent assignment from physical roads and sampled land.
// Compile with g++ -O3 -std=c++17 -fopenmp assign.cpp -o assign
#include <algorithm>
#include <array>
#include <cassert>
#include <cmath>
#include <functional>
#include <iomanip>
#include <iostream>
#include <numeric>
#include <queue>
#include <sstream>
#include <string>
#include <vector>
using namespace std;
using V=vector<double>;
constexpr double trips=22500;
struct Edge {int u,v,lanes,phase; double freeTime; bool circle;};
struct Zone {int a,b; double t;};
struct Map {
    string name;
    int n;
    vector<Edge> edges;
    vector<Zone> streets;
    vector<vector<int>> adj;
    vector<int> mouth,loop;
    Map(){
        int m;
        cin>>name>>n>>m;
        adj.resize(n); mouth.resize(n); loop.assign(n,-1);
        vector<int> phases(n);
        for(int i=0;i<n;i++)cin>>mouth[i]>>phases[i];
        for(int i=0;i<m;i++){
            int a,b,plus,minus,circ;
            double l,span,v;
            cin>>a>>b>>l>>span>>v>>circ>>plus>>minus;
            if(!circ) streets.push_back({a,b,l/(2*v)});
            double sec=(name=="six"||name=="four"?span:l+8)/v;
            for(int count:{plus,minus}){
                if(count){
                    if(circ) loop[a]=edges.size();
                    adj[a].push_back(edges.size());
                    edges.push_back({a,b,count,phases[b],sec,bool(circ)});
                }
                swap(a,b);
            }
        }
        for(auto e:edges) if(mouth[e.v]) assert(loop[e.v]>=0);
        assert(cin);
    }
    V costs(const V& flow) const {
        V t;
        for(auto e:edges){
            double cap=1800.*e.lanes, q=flow[t.size()], y=q/cap;
            double d=e.freeTime*(1+0.15*y*y*y*y);
            if(e.phase>=2){
                double C=e.phase*22, g=18/C, sat=cap*g, x=q/sat;
                d+=0.5*C*(1-g)*(1-g)/(1-min(x,1.)*g);
                d+=225*(x-1+hypot(x-1,4*sqrt(x/sat)));
            }else if(!e.circle&&mouth[e.v]){
                double past=max(0.,flow[loop[e.v]]-q);
                double h=2.7*exp(past*(4.4-1.35)/3600)/e.lanes, x=q*h/3600;
                d+=h+225*(x-1+hypot(x-1,sqrt(h*x/112.5)))+5*min(x,1.);
            }
            t.push_back(d);
        }
        return t;
    }
};
struct Tree {
    vector<int> edge,order;
    V dist;
    Tree(int n):edge(n),dist(n){order.reserve(n);}
    void routes(const Map& g, const V& cost, Zone z){
        // Two endpoint sources. Other connectors are sinks only.
        using Pair=pair<double,int>;
        priority_queue<Pair,vector<Pair>,greater<Pair>> heap;
        fill(dist.begin(),dist.end(),INFINITY);
        order.clear();
        for(int v:{z.a,z.b}){
            dist[v]=z.t; edge[v]=-1; heap.emplace(z.t,v);
        }
        while(!heap.empty()){
            auto [d,u]=heap.top(); heap.pop();
            if(d>dist[u]) continue;
            order.push_back(u);
            for(int k:g.adj[u]){
                int v=g.edges[k].v;
                if(d+cost[k]<dist[v]){
                    edge[v]=k;
                    dist[v]=d+cost[k];
                    heap.emplace(dist[v],v);
                }
            }
        }
        assert(order.size()==dist.size());
    }
    int sink(Zone z) const {return dist[z.a]<=dist[z.b]?z.a:z.b;}
};
V readLand(int n){
    V x(n);for(auto &a:x)cin>>a;
    double sum=accumulate(x.begin(),x.end(),0.);
    for(auto &a:x)a*=trips/sum;
    assert(cin);
    return x;
}
string run(const Map &g,int seed,const V& P,const V& A){
    int n=P.size(), m=g.edges.size();
    vector<Tree> trees(n,Tree(g.n));
    V q(m),K(n*n),c(n*n),u(n),v=A,tmp(n);
    double connector=0;
    for(int i=0;i<n;i++)connector+=(P[i]+A[i])*g.streets[i].t;
    for(int k=1;k<=81;k++){
        V t=g.costs(q);
        for(int i=0;i<n;i++){
            Tree &tr=trees[i];tr.routes(g,t,g.streets[i]);
            for(int j=0;j<n;j++){
                Zone z=g.streets[j];
                double s=tr.dist[tr.sink(z)]+z.t;
                c[i*n+j]=s;
                K[i*n+j]=(i==j?0:exp(-s/120.));
            }
        }
        // Solve both marginals to a measured residual. Reuse column scaling.
        double err=0;
        for(int rep=0;rep<80;rep++){
            fill(tmp.begin(),tmp.end(),0.);
            for(int i=0;i<n;i++){
                double row=0;
                for(int j=0;j<n;j++)row+=K[i*n+j]*v[j];
                u[i]=P[i]/row;
                for(int j=0;j<n;j++)tmp[j]+=K[i*n+j]*u[i];
            }
            err=0;
            for(int j=0;j<n;j++){
                err=max(err,abs(tmp[j]*v[j]/A[j]-1));
                v[j]=A[j]/tmp[j];
            }
            if(err<1e-10) break;
        }
        assert(err<1e-10);
        double direct=0,total=connector+inner_product(q.begin(),q.end(),t.begin(),0.);
        V next(m),mass(g.n);
        for(int i=0;i<n;i++){
            auto &tr=trees[i];fill(mass.begin(),mass.end(),0.);
            for(int j=0;j<n;j++){
                double count=u[i]*v[j]*K[i*n+j];
                direct+=count*c[i*n+j];
                mass[tr.sink(g.streets[j])]+=count;
            }
            for(int h=g.n-1;h>=0;h--){
                int p=tr.order[h], e=tr.edge[p];
                if(e>=0){next[e]+=mass[p];mass[g.edges[e].u]+=mass[p];}
            }
        }
        double check=inner_product(next.begin(),next.end(),t.begin(),connector);
        assert(abs(check-direct)<1e-7*direct);
        double gap=(total-direct)/total;
        if((k>=4&&abs(gap)<.001)||k==81){
            ostringstream out;
            out<<setprecision(11)<<g.name<<','<<seed<<','<<direct/trips<<','<<gap<<','<<k-1<<','<<err;
            return out.str();
        }
        for(int j=0;j<m;j++)q[j]+=(next[j]-q[j])/k;
    }
    abort();
}
int main(){
    cout<<"design,seed,mean_seconds,gap,updates,balance_error"<<endl;
    for(int d=0;d<4;d++){
        Map g;
        int n=g.streets.size();
        vector<V> a,b;
        for(int i=0;i<120;i++){a.push_back(readLand(n));b.push_back(readLand(n));}
        #pragma omp parallel for schedule(dynamic,1) ordered
        for(int i=0;i<120;i++){
            string row=run(g,i+1,a[i],b[i]);
            #pragma omp ordered
            cout<<row<<endl;
        }
    }
}
