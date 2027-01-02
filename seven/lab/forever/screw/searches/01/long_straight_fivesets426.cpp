// Complete the old chain with the necessary reflection at 534.
// In mode 1 only 573 turns, in 2 only 308, in 3 both and 414 is required.
#include "long_straight_refine.hpp"

Cache cache;
vector<Case> first,second,both,wing;
int mode,calls,leaves;
V initial;

bool excluded(Arc x,Arc y){
    V u=mode==2?p[573]-p[202]:tip(573,{202,309,203},x);
    if(cache.hit(first))return true;
    p[308]=initial;
    V v=mode==1?p[308]-p[202]:Edge{202,201,308}.ray(y);
    if(mode!=1)p[308]=p[202]+v;
    if(cache.hit(second))return true;
    if(mode==3){
        bool possible=false;
        for(int s:{-1,1}){
            int r=root(414,201,p[308]-p[201],p[307]-p[201],s);
            if(r<0)break;
            if(!r || !cache.hit(wing)){possible=true;break;}
        }
        if(!possible)return true;
    }
    for(int s:{-1,1}){
        int ok=root(572,202,u,v,s);
        if(ok<0)return true;
        if(!ok)return false;
        for(int i=0;i<2;i++)p[572]=refine(p[572],p[202],p[573],p[308],B(1));
        if(!cache.hit(both))return false;
    }
    return true;
}

void visit(Arc x,Arc y,int depth){
    ++calls;
    if(excluded(x,y)){++leaves;return;}
    assert(depth>0);
    for(bool high:{false,true}){
        if(x.h-x.l>=y.h-y.l)visit(child(x,high),y,depth-1);
        else visit(x,child(y,high),depth-1);
    }
}

int main(){
    int prec;
    cin>>prec>>mode;
    assert(cin && prec==bits && mode>=1 && mode<=3);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z lo,hi;
        cin>>lo>>hi;
        assert(cin);
        *v=B(lo,hi);
    }
    initial=p[308];
    for(auto r:{&first,&second,&both})read_rows(*r);
    if(mode==3)read_rows(wing);
    cin>>ws;
    assert(cin.eof());
    cache.setup();
    vector<Arc> full={{1,0,S},{1,-S,0},{-1,0,S},{-1,-S,0}},fixed={{1,0,0}};
    for(Arc x:mode==2?fixed:full)for(Arc y:mode==1?fixed:full)visit(x,y,28);
    cout<<calls<<" "<<leaves<<endl;
}
