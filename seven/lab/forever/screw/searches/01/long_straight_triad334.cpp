// Free final points at 326, 333, 334 and 337. Mode 0 projects a single fan.
// The remaining modes test one branch at 334 against its required neighbor.
#include "long_straight_refine.hpp"
#include <string>

Cache cache;
bool wing=false;
vector<Case> firstRows, secondRows, local, leftRows, rightRows, other, across;
vector<Arc> xs, ys;
int t, mode, calls, leaves, factors, visits, limit;
Edge first, second;

// A negative value certifies impossibility for both signs. Zero is
// unresolved and forces subdivision. The last site has no old opposite.
int place(int k, int center, V a, V b, int s){
    delta[k].k=-1;
    int ok=root(629,center,a,b,s);
    if(ok>0){
        V r=p[629]-p[center];
        B unit(-S,S);
        p[k]=p[center]+V{meet(r.x,unit),meet(r.y,unit),meet(r.z,unit)};
    }
    return ok;
}

bool contact(V a,V b){
    if(cache.hit(local))return true;
    if(t!=334&&!wing)return false;
    int old=second.i;
    // The final ray z and the old ray v have the same lengths
    // and dot products with b. Hence z-v is parallel to n.
    V z=p[619]-p[t],v=p[old]-p[t],n=b.cross(z+v);
    B h=a.dot(n);
    if(!h.sign()||max(h.l,-h.h)<S/5000)return false;
    B k=(half-a.dot(v))*(h.sign()>0?h.inv():(-h).inv()*B(-1));
    V q=p[old]+n*k;
    p[619]={meet(p[619].x,q.x),meet(p[619].y,q.y),meet(p[619].z,q.z)};
    // k=0 violates injectivity. Cancel |k| in determinants with
    // both labels and require a conflict for every remaining sign.
    for(int s:{1,-1}){
        if(s==1?k.h<=0:k.l>=0)continue;
        delta[619]={old,n*B(s)};
        bool hit=cache.hit(local);
        delta[619].k=-1;
        if(!hit)return false;
    }
    ++factors;
    return true;
}

// The 334 box stays fixed during this entire nested cover.
bool inner(Arc x,Arc y,int depth){
    if(++visits>limit)return false;
    bool at333=mode==-1;
    V a=tip(620,at333?Edge{333,429,187}:Edge{326,420,219},x);
    V b=tip(621,at333?Edge{333,523,188}:Edge{326,510,220},y);
    if(cache.hit(leftRows)||cache.hit(rightRows))return true;
    for(int s:{1,-1}){
        int ok=place(622,at333?333:326,a,b,s);
        if(ok<0)return true;
        if(ok&&(cache.hit(other)||cache.hit(across)))continue;
        if(!depth)return false;
        if(x.h-x.l>=y.h-y.l)
            return inner(child(x,false),y,depth-1)&&inner(child(x,true),y,depth-1);
        return inner(x,child(y,false),depth-1)&&inner(x,child(y,true),depth-1);
    }
    return true;
}

bool bridge(Arc x,bool left,int depth){
    tip(623,left?Edge{337,428,184}:Edge{337,558,183},x);
    if(cache.hit(left?leftRows:rightRows))return true;
    return depth&&bridge(child(x,false),left,depth-1)&&bridge(child(x,true),left,depth-1);
}

bool neighbor(int depth){
    if(!mode)return false;
    if(mode==1){
        for(auto x:xs)if(!bridge(x,true,15))return false;
        for(auto y:ys)if(!bridge(y,false,15))return false;
        return true;
    }
    // Exhausting the inner budget only requests a finer outer box.
    limit=visits+(depth<9?100:depth<16?800:depth<24?5000:30000);
    int levels=depth<10?10:depth<16?16:depth<24?25:36;
    for(auto x:xs)for(auto y:ys)if(!inner(x,y,levels))return false;
    return true;
}

bool visit(Arc x,Arc y,int depth=0){
    assert(++calls<800000);
    V a=tip(617,first,x),b=tip(618,second,y);
    if(cache.hit(firstRows)||cache.hit(secondRows)){++leaves;return true;}
    for(int s:{1,-1}){
        int ok=place(619,t,a,b,s);
        if(ok<0){++leaves;return true;}
        if(ok&&(contact(a,b)||neighbor(depth)))continue;
        if(depth>=44)return false;
        if(x.h-x.l>=y.h-y.l)
            return visit(child(x,false),y,depth+1)&&visit(child(x,true),y,depth+1);
        return visit(x,child(y,false),depth+1)&&visit(x,child(y,true),depth+1);
    }
    ++leaves;
    return true;
}

int count_rows(){
    int n;cin>>n;assert(cin&&n>0);return n;
}

int main(int argc,char **argv){
    int arg=1;
    wing=arg<argc&&string(argv[arg])=="--wing";
    if(wing)++arg;
    bool turn=arg<argc&&string(argv[arg])=="--turn429";
    if(turn)++arg;
    assert(arg==argc);
    int prec;
    cin>>prec>>mode>>t>>first.i>>first.j>>second.i>>second.j;
    assert(cin&&prec==bits&&-1<=mode&&mode<=2);
    assert(!mode||t==334||(t==326&&mode==-1));
    assert(t!=334||second.i==429);
    assert(!wing||(t==337&&mode==0&&second.i==558));
    first.t=second.t=t;
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    if(turn){
        // Same substitution as in free311. The caller has placed 429
        // on T+ about 187--333 from 188. Zero violates injectivity.
        Z l,h;cin>>l>>h;assert(cin&&-S<=l&&l<=h&&h<=0);
        V u=p[333]-p[187],v=p[188]-p[187];
        delta[429]={188,((u-v*2)*B(l,h)+u.cross(v)*2)*B(-1)};
    }
    read_rows(firstRows);read_rows(secondRows);read_rows(local);
    if(mode){
        for(auto rows:{&leftRows,&rightRows,&other,&across}){
            int n=count_rows();
            while(n--){
                Case c;
                for(int& i:c){cin>>i;assert(cin&&i>=0&&i<=623);}
                rows->push_back(terms(c));
            }
            if(mode==1&&rows==&rightRows)break;
        }
        for(auto list:{&xs,&ys}){
            int n=count_rows();
            while(n--)list->push_back(read_arc());
        }
    }
    cache.setup();
    int n=count_rows();
    while(n--){
        auto x=read_arc(),y=read_arc();
        assert(!mode||x.d==(mode<0?-1:1));
        if(!visit(x,y))return 1;
    }
    cin>>ws;
    assert(cin.eof());
    cout<<"fan "<<t<<" mode "<<mode<<" leaves "<<leaves<<" factored "
        <<factors<<" inner visits "<<visits<<endl;
}
