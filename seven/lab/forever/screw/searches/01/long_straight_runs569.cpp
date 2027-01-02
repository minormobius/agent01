// Two consecutive turns on the fifth boundary, with a sphere root at each end.
#include "long_straight_refine.hpp"

int o,j,a,b,k,c,d,l,level;
V old_a;
Cache cache;
vector<Case> base_rows,left_rows,middle_rows,right_rows,both_rows;
int first_count, second_count, kept;

int root_test(int v,int center,V ray,int first,int last,int sign,vector<Case>& rows){
    int ok=root(v,center,ray,p[last]-p[center],sign);
    if(ok<=0)return ok;
    for(int m=0;m<2;m++)p[v]=refine(p[v],p[center],p[first],p[last],B(1));
    return cache.hit(rows) ? -1 : 1;
}

int possible(Arc y,V u){
    ++second_count;
    V v=tip(c,{o,a,j},y);
    if(cache.hit(middle_rows))return 0;
    int mask=0;
    for(int s:{-1,1}){
        int right=root_test(d,o,v,c,l,s,right_rows);
        if(right<0)continue;
        for(int t:{-1,1}){
            int left=root_test(b,j,u,a,k,t,left_rows);
            if(left<0)continue;
            if(left && right && cache.hit(both_rows))continue;
            mask|=1<<(2*(s>0)+(t>0));
        }
    }
    return mask;
}

void second(Arc x,Arc y,V u,int depth){
    int mask=possible(y,u);
    if(!mask)return;
    if(depth){
        for(bool high:{false,true})second(x,child(y,high),u,depth-1);
        return;
    }
    ++kept;
    Z unit=S>>level;
    assert(x.h-x.l==unit && y.h-y.l==unit && x.l%unit==0 && y.l%unit==0);
    cout<<x.d<<" "<<x.l/unit<<" "<<y.d<<" "<<y.l/unit<<" "<<mask<<"\n";
}

void first(Arc x,int depth){
    ++first_count;
    p[a]=old_a;
    V u=Edge{j,o,a}.ray(x);
    p[a]=p[j]+u;
    if(cache.hit(base_rows))return;
    if(root_test(b,j,u,a,k,-1,left_rows)<0 && root_test(b,j,u,a,k,1,left_rows)<0)return;
    if(depth){
        for(bool high:{false,true})first(child(x,high),depth-1);
        return;
    }
    for(int s:{1,-1})for(Arc y:{Arc{s,-S,0},Arc{s,0,S}})second(x,y,u,level);
}

int main(){
    int precision;
    cin>>precision>>level>>o>>j>>a>>b>>k>>c>>d>>l;
    assert(cin && precision==bits && 5<=level && level<=10);
    for(int i:{o,j,a,b,k,c,d,l})assert(0<=i && i<617);
    for(int i=0;i<617;i++)for(B *z:{&p[i].x,&p[i].y,&p[i].z}){
        Z lo,hi;cin>>lo>>hi;assert(cin);*z=B(lo,hi);
    }
    for(auto rows:{&base_rows,&left_rows,&middle_rows,&right_rows,&both_rows})read_rows(*rows);
    cin>>ws;
    assert(cin.eof());
    cache.setup();
    old_a=p[a];
    for(int s:{1,-1})for(Arc x:{Arc{s,-S,0},Arc{s,0,S}})first(x,level);
    cout<<first_count<<" "<<second_count<<" "<<kept<<endl;
}
