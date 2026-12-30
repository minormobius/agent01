// One embedded completion well away from the square. See skew.md.
#include "skew.hpp"
#include "fan_check.hpp"

Pt nextTip(Row r,int dir){
    assert(r.d.l>0&&r.d.h<rad.l);
    I f=radical(3/r.d-4),e=4*(1-r.d);
    return {(r.m-dir*r.n*f)/e,(r.n+dir*r.m*f)/e};
}
I build(I k){
    Shape b(frac(563,1000),k);
    I s=frac(9576,100000);
    Pt x={s,radical(rad-sq(s))};
    Pt y=nextTip(b.line(0,x),-1),t=nextTip(b.line(1,x),1);
    Pt z=nextTip(b.line(0,t),-1);
    I a=b.D*b.U,c=b.D*b.Vv;
    p[0]={a,0,half*k};p[2]={0,c,-half*k};
    p[4]={-a,0,half*k};p[6]={0,-c,-half*k};
    p[1]=b.xyz(x,0);p[3]=b.xyz(y,1);p[5]=b.xyz(z,2);p[7]=b.xyz(t,3);
    Row l=b.line(1,y);
    return l.m*z.s+l.n*z.h-l.d;
}
int main(){
    I lo=frac(72382620,1000000000),hi=frac(72382850,1000000000);
    I f=build(lo),g=build(hi);
    printf("residual [%lld,%lld] [%lld,%lld]\n",f.l,f.h,g.l,g.h);
    assert(f.l>0&&g.h<0);
    build(I(lo.l,hi.h));
    V a=step(p[5]-p[3],frac(-4323963,10000000),1);
    V b=step(p[1]-p[3],frac(1748449,10000000),1);
    V d=cross(a,b);
    I t=half/(1+dot(a,b));
    V center={t*(a.x+b.x),t*(a.y+b.y),t*(a.z+b.z)};
    I u=radical((1-len(center))/len(d));
    p[8]=p[3]+a;p[10]=p[3]+b;
    p[9]=p[3]+center-V{u*d.x,u*d.y,u*d.z};
    view={frac(-281164,1000000),frac(407642,1000000),1};
    for(int i=0;i<8;i++){
        Face face={i,(i+1)%8,(i+2)%8};
        if(!(i%2))swap(face[0],face[2]);
        faces.push_back(face);
    }
    int link[]={5,8,9,10,1};
    for(int i=0;i<4;i++)faces.push_back({3,link[i],link[i+1]});
    for(int i:{0,2,4,6}){
        V edge=p[(i+2)%8]-p[i];
        assert(dot(view,cross(edge,p[(i+4)%8]-p[i])).l>0);
        for(int j:{1,3,5,7})
            assert(dot(view,cross(edge,p[j]-p[i])).l>0);
    }
    check(12,11,Q/1000);
    int count=0;
    for(int i=0;i<12;i++)for(int j=0;j<i;j++){
        bool common=false;
        for(int x:faces[i])for(int y:faces[j])common|=x==y;
        if(!common){assert(separated(faces[i],faces[j]));count++;}
    }
    printf("12 faces embedded, %d nonincident pairs separated\n",count);
}
