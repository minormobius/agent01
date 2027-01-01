// Cover the four free bridge angles at 355 and 354 after the Python filters.
#include "long_straight_angles.hpp"

Cache cache;
vector<Case> a, b, both, tips, no619, neither;
int visits, arms, leaves;

void load(vector<Case>& rows, bool first=false, bool joint=false) {
    int n; cin>>n; assert(cin && n>0);
    for(int k=0;k<n;k++){
        Case c;
        for(int& x:c){cin>>x;assert(cin && x>=0 && x<=622);}
        Case row=terms(c);
        rows.push_back(row);
        if(find(c.begin(),c.end(),619)==c.end()){
            if(first) tips.push_back(row);
            if(joint){
                no619.push_back(row);
                if(find(c.begin(),c.end(),622)==c.end()) neither.push_back(row);
            }
        }
    }
}

// -1 empty, 0 tips only, 1 both tips and signed last vertex enclosed.
// q >= .999 is a reason to withhold a root enclosure, never to reject.
int fan(int i,Edge e,Edge f,Arc l,Arc r,int s){
    V u=tip(i,e,l),v=tip(i+1,f,r);
    B q=meet(u.dot(v),meet(B(1)-(u-v).mag()*half,(u+v).mag()*half-B(1)));
    if(Big(2)*q.h < -S) return -1;
    if(q.h>=S-S/1000) return 0;
    q.l=max(q.l,-S/2);
    B k=((B(2)+B(4)*q)*(B(1)-q).inv()).root();
    p[i+2]=p[e.t]+(u+v+u.cross(v)*(k*s))*(half*(B(1)+q).inv());
    return 1;
}

// Try a complete inner cover. On failure subdivide the *outer* box.
bool across(Arc x,Arc y,int depth,bool have619){
    assert(++arms<10000000);
    int z=fan(620,{354,610,168},{354,404,167},x,y,1);
    if(z<0 || cache.hit(neither)) return true;
    if(z>0 && (cache.hit(have619?both:no619) || cache.hit(b))) return true;
    if(!depth) return false;
    if(x.h-x.l>y.h-y.l)
        return across(child(x,false),y,depth-1,have619) && across(child(x,true),y,depth-1,have619);
    return across(x,child(y,false),depth-1,have619) && across(x,child(y,true),depth-1,have619);
}

void visit(Arc l,Arc r,int depth=0){
    assert(++visits<1000000);
    for(int s:{1,-1}){
        int z=fan(617,{355,458,166},{355,404,167},l,r,s);
        if(z<0 || cache.hit(z? a:tips)) continue;
        int limit=depth<6?0:depth<12?3:depth<18?6:depth<23?10:depth<30?13:depth<40?16:23;
        if(across({-1,-(211*S+999)/1000,-130*S/1000},
                  {1,-(766*S+999)/1000,-720*S/1000},limit,z==1)) continue;
        assert(depth<43);
        for(bool hi:{false,true}){
            if(l.h-l.l>=r.h-r.l) visit(child(l,hi),r,depth+1);
            else visit(l,child(r,hi),depth+1);
        }
        return;
    }
    ++leaves;
}

int main(){
    int precision;cin>>precision;assert(cin && precision==bits);
    for(int j=0;j<617;j++)for(B* t:{&p[j].x,&p[j].y,&p[j].z}){
        Z l,h;cin>>l>>h;assert(cin);*t=B(l,h);
    }
    load(a,true);load(b);load(both,false,true);cache.setup();
    int n;cin>>n;assert(cin && n==16);
    for(int i=0;i<n;i++){
        Arc l=read_arc(),r=read_arc();
        visit(l,r);
    }
    assert(visits==2*leaves-n);
    cout<<"precision "<<bits<<" outer leaves "<<leaves<<" inner calls "<<arms<<endl;
}
