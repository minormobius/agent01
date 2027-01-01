// Full circles for the two tips over 233--386 and 233--553.
// A first-stage contact ignores the last point. All other feasible
// boxes must give a contact for each surviving sphere sign.
#include "long_straight_angles.hpp"
Cache cache;
vector<Case> rows;
int leaves,calls,infeasible;
vector<Case> first,second;
void visit(Arc x,Arc y,int depth=0){
    assert(++calls<200000);
    V a=tip(617,{233,386,109},x),b=tip(618,{233,553,110},y);
    if(cache.hit(first)||cache.hit(second)){++leaves;return;}
    B q=meet(a.dot(b),meet(B(1)-(a-b).mag()*half,(a+b).mag()*half-B(1)));
    if(2*Big(q.h)<-S){++infeasible;++leaves;return;}
    for(int s:{1,-1}){
        if(q.h<S-S/1000){
            q.l=max(q.l,-S/2);
            B k=((B(2)+B(4)*q)*(B(1)-q).inv()).root();
            // The last point is unit distance from 233. Intersect before
            // determinants to keep the coarsest boxes in integer range.
            V r=(a+b+a.cross(b)*(k*s))*(half*(B(1)+q).inv());
            B unit(-S,S);
            p[619]=p[233]+V{meet(r.x,unit),meet(r.y,unit),meet(r.z,unit)};
            if(cache.hit(rows))continue;
        }
        assert(depth<46);
        for(bool upper:{false,true}){
            if(x.h-x.l>=y.h-y.l)visit(child(x,upper),y,depth+1);
            else visit(x,child(y,upper),depth+1);
        }
        return;
    }
    ++leaves;
}
int main(){
    int prec;cin>>prec;assert(cin&&prec==bits);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    read_rows(rows);
    cache.setup();
    for(auto row:rows){
        int mask=0;
        for(int term:row)for(int j:keys[abs(term)-1])if(j>=617)mask|=1<<(j-617);
        if(mask==1)first.push_back(row);
        if(mask==2)second.push_back(row);
    }
    string extra;assert(!(cin>>extra));
    vector<Arc> circle;
    for(int d:{-1,1})for(int s:{-1,1})
        circle.push_back(s<0?Arc{d,-S,0}:Arc{d,0,S});
    for(auto x:circle)for(auto y:circle)visit(x,y);
    assert(calls==2*leaves-16);
    cout<<"contact leaves "<<leaves-infeasible<<" infeasible "<<infeasible<<endl;
}
