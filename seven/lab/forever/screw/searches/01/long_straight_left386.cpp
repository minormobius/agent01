// Last path. Project the old 553 turn, then the first new tip.
// On the short positive chart the free fan itself is impossible.
#include "long_straight_refine.hpp"

Cache cache;
vector<Case> first,second,oldrows,newrows,central,tiprows;
vector<Arc> circle,rightCircle;
int outer,inner,leaves,limit;

Arc band(int l,int r){
    return {-1,l*S/1000,(r*S+999)/1000};
}

// Recover the 553 parameter from the positive sphere root on 110,233,552.
// Both 109 and 553 have perpendicular component of squared length 3/4.
void recover(Arc x,Arc y,int d=0){
    assert(++outer<100000);
    p[233]=p[109]+Edge{109,110,69}.ray(x);
    V a=p[233]-p[110],b=Edge{110,232,111}.ray(y);
    int z=root(553,110,a,b,1);
    if(z<0){++leaves;return;}
    if(z){
        V v=p[109]-p[110],m=p[553]-p[110];
        B c=(v-a*half).dot(m);
        if(c.h<0){
            B u=-det(a,v,m)*(B(3)*half*half-c).inv();
            if(1000*u.l>=140*S&&1000*u.h<=620*S){++leaves;return;}
        }
    }
    assert(d<30);
    if(x.h-x.l>y.h-y.l){
        recover(child(x,false),y,d+1);recover(child(x,true),y,d+1);
    }else{
        recover(x,child(y,false),d+1);recover(x,child(y,true),d+1);
    }
}

void project(Arc x,Arc y,int d=0){
    assert(++outer<100000);
    p[233]=refine(p[109]+Edge{109,110,69}.ray(x),p[109],p[110],p[69],opposite(x));
    int z=root(386,109,p[233]-p[109],p[234]-p[109],1);
    if(z<0){++leaves;return;}
    if(z){
        for(int i=0;i<3;i++)p[386]=refine(p[386],p[109],p[233],p[234],B(1));
        if(cache.hit(central)){++leaves;return;}
        tip(617,{233,386,109},y);
        p[617]=refine(p[617],p[233],p[386],p[109],opposite(y));
        if(cache.hit(tiprows)){++leaves;return;}
    }
    assert(d<36);
    if((x.h-x.l)*32>y.h-y.l){
        project(child(x,false),y,d+1);project(child(x,true),y,d+1);
    }else{
        project(x,child(y,false),d+1);project(x,child(y,true),d+1);
    }
}

bool test(Arc x,Arc y,int depth){
    assert(++inner<12000000);if(inner>limit)return false;
    V a=tip(617,{233,386,109},x),b=tip(618,{233,553,110},y);
    if(cache.hit(first)||cache.hit(second))return true;
    if(depth<=22&&(p[617]-p[233]).mag().h<3*S&&(p[618]-p[233]).mag().h<3*S){
        p[617]=refine(p[617],p[233],p[386],p[109],opposite(x));
        p[618]=refine(p[618],p[233],p[553],p[110],opposite(y));
    }
    for(int s:{1,-1}){
        int z=root(619,233,a,b,s);
        if(z<0)return true;
        if(z){
            V r=p[619]-p[233];
            B unit(-S,S);
            p[619]=p[233]+V{meet(r.x,unit),meet(r.y,unit),meet(r.z,unit)};
        }
        if(z&&depth<=22&&(p[619]-p[233]).mag().h<3*S)p[619]=refine(p[619],p[233],p[617],p[618],B(1));
        if(z&&cache.hit(newrows))continue;
        if(!depth)return false;
        if(x.h-x.l>=y.h-y.l)return test(child(x,false),y,depth-1)&&test(child(x,true),y,depth-1);
        return test(x,child(y,false),depth-1)&&test(x,child(y,true),depth-1);
    }
    return true;
}
// Pre-filter one circle at a time. Rows in each group contain
// only old sites and the indicated tip. Adjacent intervals that
// survive are merged without losing any point of their union.

void cut(int i,Edge e,Arc x,const vector<Case>& rows,vector<Arc>& keep,int depth){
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
    int n=depth<18?4:6;
    for(auto x:circle)cut(617,{233,386,109},x,first,left,n);
    if(left.empty())return true;
    for(auto y:rightCircle)cut(618,{233,553,110},y,second,right,n);
    auto A=merge_arcs(left),B=merge_arcs(right);
    for(auto x:A)for(auto y:B)if(!test(x,y,depth))return false;
    return true;
}


bool attempt(Arc x,Arc y,int d){
    p[233]=refine(p[109]+Edge{109,110,69}.ray(x),p[109],p[110],p[69],opposite(x));
    int z=root(386,109,p[233]-p[109],p[234]-p[109],1);
    if(z<0)return true;
    if(!z)return false;
    for(int i=0;i<2;i++)p[386]=refine(p[386],p[109],p[233],p[234],B(1));
    p[553]=refine(p[110]+Edge{110,233,109}.ray(y),p[110],p[233],p[109],opposite(y));
    if(cache.hit(oldrows))return true;
    limit=inner+(d<6?220:d<10?1100:d<16?3500:20000);
    return sweep(d<8?14:28);
}
void explore(Arc x,Arc y,int d=0){
    assert(++outer<100000);
    if(attempt(x,y,d)){++leaves;return;}
    assert(d<24);
    if((x.h-x.l)*35>y.h-y.l){
        explore(child(x,false),y,d+1);explore(child(x,true),y,d+1);
    }else{
        explore(x,child(y,false),d+1);explore(x,child(y,true),d+1);
    }
}
int main(){
    int prec;cin>>prec;assert(cin&&prec==bits);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    read_rows(oldrows);read_rows(newrows);
    read_rows(central);read_rows(tiprows);
    for(auto row:newrows){
        int mask=0;
        for(int term:row)for(int j:keys[abs(term)-1])if(j>=617)mask|=1<<(j-617);
        if(mask==1)first.push_back(row);
        if(mask==2)second.push_back(row);
    }
    cache.setup();
    string extra;assert(!(cin>>extra));

    recover(band(532,553),{-1,-(920*S+999)/1000,-270*S/1000});
    assert(2*leaves-outer==1);
    cout<<"553 turn leaves "<<leaves<<endl;

    outer=leaves=0;
    project(band(532,553),{1,-S,0});
    project(band(532,553),{1,235*S/1000,S});
    project(band(532,553),{-1,0,S});
    project(band(532,552),{-1,-S,0});
    project(band(552,553),{-1,-S,-615*S/1000});
    project(band(552,553),{-1,-(606*S+999)/1000,0});
    assert(2*leaves-outer==6);
    cout<<"first tip leaves "<<leaves<<endl;

    circle={{1,0,(235*S+999)/1000}};
    for(int d:{-1,1})for(int s:{-1,1})
        rightCircle.push_back(s<0?Arc{d,-S,0}:Arc{d,0,S});
    for(auto [i,j,k,l]:{array{532,539,140,620},array{539,545,140,620},
                        array{545,553,140,300},array{545,553,300,620}}){
        inner=outer=leaves=0;
        explore(band(i,j),band(k,l));
        assert(2*leaves-outer==1);
        cout<<"positive "<<i<<" "<<j<<" "<<k<<" "<<l<<" leaves "<<leaves<<" visits "<<inner<<endl;
    }
}
