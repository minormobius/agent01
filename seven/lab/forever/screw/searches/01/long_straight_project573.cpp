#include "long_straight_refine.hpp"

// Each row contains a turn from an old ray (kind 1), a turn from
// a distinct old site (kind 2), or the two sphere roots (kind 3).
struct Op {
    int kind,id,o,j,k,axis,mask;
    vector<Case> rows;
};
struct Bound {int id,d,lo,hi;};
vector<Op> ops;
vector<vector<Bound>> targets;
Arc box[6];
int axis_id[617],signs[617],deps[617];
V initial[617];
Cache cache;
int dim,depth,nodes,allowed,hits,metric;
constexpr Z H=S/2048;
int stageId[617];
bool inside(int i){
    for(const auto& target:targets){
        bool all=true;
        for(auto b:target){
            int z=axis_id[b.id];
            if(z<0){
                if(stageId[b.id]>=i || signs[b.id]!=b.d){all=false;break;}
            }else{
                Arc x=box[z];
                if(x.d!=b.d || x.l<b.lo*H || x.h>b.hi*H){all=false;break;}
            }
        }
        if(all)return true;
    }
    return false;
}
// Same eight strict signs as long_straight_link426.md.
int linked,ordered;
bool link_crossing(){
    V o=p[202],a=p[201]-o,b=p[309]-o,c=p[308]-o,d=p[573]-o,
      u=p[203]-o,v=p[572]-o;
    int s=det(b,c,u).sign();
    return s && det(a,b,u).sign()==s && det(a,c,u).sign()==s &&
           det(b,d,u).sign()==s && det(c,d,u).sign()==s &&
           det(b,c,v).sign()==s && det(b,d,v).sign()==s && det(c,d,v).sign()==s;
}

// Nonzero is a request for subdivision. Only return zero after
// a contradiction or verification of the claimed restriction.
int evaluate(int i){
    if(inside(i)){allowed++;return 0;}
    if(i==int(ops.size())){
        return (1<<dim)-1;
    }
    Op& o=ops[i];
    int a=o.id;
    if(o.kind!=3){
        Edge edge{o.o,o.j,o.k};
        if(o.kind==1){
            p[a]=initial[a];
            p[a]=p[o.o]+edge.ray(box[o.axis]);
        }else tip(a,edge,box[o.axis]);
        if(cache.hit(o.rows)){hits++;return 0;}
        return evaluate(i+1);
    }
    for(int s:{-1,1}){
        signs[a]=s;
        int r=root(a,o.o,p[o.j]-p[o.o],p[o.k]-p[o.o],s);
        if(r<0){metric++;return 0;}
        if(!r)return o.mask;
        for(int j=0;j<2;j++)p[a]=refine(p[a],p[o.o],p[o.j],p[o.k],B(1));
        if(linked && a==572 && link_crossing()){ordered++;continue;}
        if(cache.hit(o.rows)){hits++;continue;}
        int mask=evaluate(i+1);
        if(mask)return mask;
    }
    return 0;
}
bool check(int left){
    nodes++;
    // A pure turn target can be used before evaluating any roots.
    int mask=evaluate(0);
    if(!mask)return true;
    if(!left || nodes>3000000){
        cerr<<"unresolved "<<nodes<<" at";
        for(auto& o:ops)if(o.kind!=3){
            auto x=box[o.axis];
            cerr<<" "<<o.id<<" "<<x.d<<" "<<double(x.l)/H<<" "<<double(x.h)/H;
        }
        cerr<<endl;
        return false;
    }
    int j=-1;
    for(int i=0;i<dim;i++)if((mask>>i)&1)
        if(j<0 || box[i].h-box[i].l>box[j].h-box[j].l)j=i;
    assert(j>=0 && box[j].h-box[j].l>=2);
    Arc prev=box[j];
    for(bool high:{false,true}){
        box[j]=child(prev,high);
        if(!check(left-1))return false;
    }
    box[j]=prev;
    return true;
}
bool start(int i){
    if(i==dim)return check(depth);
    for(int d:{1,-1})for(Arc x:{Arc{d,-S,0},Arc{d,0,S}}){
        box[i]=x;
        if(!start(i+1))return false;
    }
    return true;
}
int main(){
    int prec,n,m;
    cin>>prec>>depth>>n>>m>>linked;
    assert(cin && prec==bits && depth>=1 && depth<=48 && n>=1 && n<=6 && m>=0);
    fill(axis_id,axis_id+617,-2);
    for(int i=0;i<617;i++){
        for(B* v:{&p[i].x,&p[i].y,&p[i].z}){
            Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
        }
        initial[i]=p[i];
    }
    for(int i=0;i<n;i++){
        Op o{};
        int size;
        cin>>o.kind>>o.id>>o.o>>o.j>>o.k>>size;
        assert(cin && size>=0 && o.kind>=1 && o.kind<=3);
        for(int j:{o.id,o.o,o.j,o.k})assert(j>=0 && j<617);
        assert(axis_id[o.id]==-2);
        o.axis=axis_id[o.id]=o.kind==3?-1:dim++;
        o.mask=deps[o.o]|deps[o.j]|deps[o.k];
        if(o.kind!=3)o.mask|=1<<o.axis;
        assert(o.mask);
        deps[o.id]=o.mask;
        while(size--){
            Case r;
            for(int& x:r){cin>>x;assert(cin && x>=0 && x<617);}
            o.rows.push_back(terms(r));
        }
        stageId[o.id]=i;ops.push_back(o);
    }
    for(int i=0;i<m;i++){
        int size;cin>>size;assert(cin && size>0);
        vector<Bound> row(size);
        for(Bound& b:row){
            cin>>b.id>>b.d>>b.lo>>b.hi;
            assert(cin&&b.id>=0&&b.id<617&&axis_id[b.id]>=-1&&abs(b.d)==1);
            assert(-2048<=b.lo && b.lo<=b.hi && b.hi<=2048);
        }
        targets.push_back(row);
    }
    cin>>ws;assert(cin.eof());
    cache.setup();
    if(!start(0))return 1;
    cout<<nodes<<" "<<hits<<" "<<metric<<" "<<allowed<<" "<<ordered<<endl;
}
