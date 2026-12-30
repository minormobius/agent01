// Floating-point proposal generator for long_search.py. No proof decisions here.
// Only the exact reconstruction from the saved guide integers is authoritative.
#include <algorithm>
#include <array>
#include <cassert>
#include <cmath>
#include <iostream>
#include <random>
#include <vector>
using namespace std;

struct V {
    double x,y,z;
    V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
    V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
    V operator*(double a)const{return {a*x,a*y,a*z};}
    double dot(V b)const{return x*b.x+y*b.y+z*b.z;}
    double sq()const{return dot(*this);}
    V cross(V b)const{return {y*b.z-z*b.y,z*b.x-x*b.z,x*b.y-y*b.x};}
};
const double s=sqrt(.5), rise=sqrt((s+.5)/(s+5)), angle=acos(-(s+2)/3);
struct Rotation {double c,t;};
const auto turns=[]{
    array<Rotation,201> table;
    for(int i=-100;i<=100;i++)table[i+100]={cos(angle*i),sin(angle*i)};
    return table;
}();
V shift(V a,int i){
    assert(abs(i)<=100);
    auto [c,t]=turns[i+100];
    return {a.x*c-a.y*t,a.y*c+a.x*t,a.z+rise*i};
}
struct Id {int type,index;};
struct Face {
    array<Id,3> id;
    array<V,3> p;
    V center;
};
using Tri=array<V,3>;
bool gap(const Tri& a,const Tri& b,V n){
    auto span=[&](const Tri& f){
        return minmax({f[0].dot(n),f[1].dot(n),f[2].dot(n)});
    };
    auto x=span(a),y=span(b);
    return max(x.first-y.second,y.first-x.second)>1e-8;
}
bool clearPair(const Face& A,const Face& B,int k){
    if((A.center-shift(B.center,k)).sq()>1.334)return true;
    int i0=-1,j0=-1;
    for(int i=0;i<3;i++)for(int j=0;j<3;j++){
        if(A.id[i].type!=B.id[j].type||A.id[i].index!=B.id[j].index+k)continue;
        if(i0>=0)return true; // Coplanarity and every shared-edge case checked in Python.
        i0=i;
        j0=j;
    }
    Tri b;
    const Tri& a=A.p;
    for(int j=0;j<3;j++)b[j]=shift(B.p[j],k);
    if(i0>=0){
        // A nonnegative dependence of u,v,-d,-e would be a common ray.
        V u=a[(i0+1)%3]-a[i0],v=a[(i0+2)%3]-a[i0];
        V d=b[(j0+1)%3]-a[i0],e=b[(j0+2)%3]-a[i0];
        V n=d.cross(e),m=u.cross(v);
        auto r=minmax({v.dot(n),-u.dot(n),-e.dot(m),d.dot(m)});
        return r.second>1e-8&&r.first< -1e-8;
    }
    Tri u{a[1]-a[0],a[2]-a[1],a[0]-a[2]},v{b[1]-b[0],b[2]-b[1],b[0]-b[2]};
    if(gap(a,b,u[0].cross(u[1]))||gap(a,b,v[0].cross(v[1])))return true;
    for(V x:u)for(V y:v)if(gap(a,b,x.cross(y)))return true;
    return false;
}

struct Vertex {
    V old,pos;
    bool known;
    int original,sign;
    vector<Id> parents;
};
struct Search {
    mt19937 gen;
    vector<Vertex> points;
    vector<int> order,first;
    vector<Face> faces;
    int budget=0,attempts=0,record=0;
    double rand01(){return generate_canonical<double,32>(gen);}
    V get(Id id){return shift(points[id.type].pos,id.index);}
    bool place(int j,bool test){
        for(int i=first[j];i<first[j+1];i++){
            Face& a=faces[i];
            a.center={};
            for(int r=0;r<3;r++){
                a.p[r]=get(a.id[r]);
                a.center=a.center+a.p[r]*(1./3);
            }
            if(!test)continue;
            for(int z=i;z>=0;z--){
                const Face& b=faces[z];
                double h=a.center.z-b.center.z;
                int k0=lround(h/rise);
                for(int k=k0-3;k<=k0+3;k++){
                    if(i==z&&k<=0)continue;
                    if(abs(h-k*rise)>1.155)continue;
                    if(!clearPair(a,b,k))return false;
                }
            }
        }
        return true;
    }
    bool visit(int j,int limit){
        if(j==int(order.size()))return true;
        if(++attempts>limit)return false;
        record=max(record,j);
        Vertex& q=points[order[j]];
        auto& row=q.parents;
        V a=get(row[0]),b=get(row[1]),u=b-a;
        V v{},w{},mid{};
        int sign=(gen()&1)?1:-1;
        double start=0;
        bool circle=row.size()==2;
        if(circle){
            v=u.cross(abs(u.x)<.8?V{1,0,0}:V{0,1,0});
            v=v*sqrt(.75/v.sq());
            w=u.cross(v);
            mid=(a+b)*.5;
            V delta=q.old-mid;
            start=atan2(w.dot(delta),v.dot(delta));
        }else{
            V d=get(row[2])-a,n=u.cross(d);
            if(n.sq()<1e-10)return false;
            V m=(d.cross(n)*u.sq()+n.cross(u)*d.sq())*(.5/n.sq());
            if(m.sq()>=1.-1e-9)return false;
            mid=a+m;
            w=n*sqrt((1-m.sq())/n.sq());
            if(q.known)sign=q.original;
        }
        int trials=circle?24:2;
        for(int k=0;k<trials&&++attempts<=limit;k++){
            if(circle){
                double r=rand01()*6.283185307179586;
                if(q.known&&k%3!=2){
                    double offset=(2*rand01()-1)*exp(-5*rand01());
                    r=start+((!k&&rand01()<.4)?0.:offset);
                }
                q.pos=mid+v*cos(r)+w*sin(r);
            }else{
                q.sign=sign;
                q.pos=mid+w*sign;
                sign=-sign;
            }
            if(!place(j,true))continue;
            int span=order[j]>=144?800:4000;
            if(visit(j+1,min(limit,attempts+span)))return true;
        }
        return false;
    }
    void run(){
        int count,layers;
        unsigned seed;
        cin>>count>>layers>>seed>>budget;
        gen.seed(seed);
        points.resize(count);
        for(auto& q:points){
            cin>>q.known>>q.old.x>>q.old.y>>q.old.z>>q.original;
            q.pos=q.old;
        }
        for(int j=0;j<layers;j++){
            int v,n;
            cin>>v>>n;
            if(j==0)assert(v==-1);
            else{
                assert(n==2||n==3);
                points[v].parents.resize(n);
                for(Id& id:points[v].parents)cin>>id.type>>id.index;
            }
            order.push_back(v);
            first.push_back(faces.size());
            int num;
            cin>>num;
            for(int i=0;i<num;i++){
                Face a{};
                for(Id& id:a.id)cin>>id.type>>id.index;
                faces.push_back(a);
            }
        }
        first.push_back(faces.size());
        assert(cin&&layers>1);
        place(0,false);
        while(attempts<budget){
            if(!visit(1,min(attempts+12000,budget)))continue;
            cout<<"PASS "<<attempts<<"\n";
            for(int j=1;j<layers;j++){
                Vertex& q=points[order[j]];
                if(q.parents.size()==3)cout<<q.sign<<"\n";
                else cout<<llround(q.pos.x*1e9)<<" "<<llround(q.pos.y*1e9)<<" "<<llround(q.pos.z*1e9)<<"\n";
            }
            return;
        }
        cout<<"MISS "<<record<<"\n";
    }
};
int main(){
    ios::sync_with_stdio(false);
    Search search;
    search.run();
}
