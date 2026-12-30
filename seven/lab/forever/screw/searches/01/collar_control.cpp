// Two controls for collar.md. Real algebraic coordinates, integer enclosures.
#include "fan_check.hpp"

void build(){
    I r=frac(12,25),h=radical(half+r-sq(r));
    I a=1+4*sq(h),b=2*r-4*sq(h),c=sq(r)-2*sq(h);
    I d=radical(sq(b)-4*a*c),R=(-b+d)/(2*a),S=(-b-d)/(2*a);
    p[0]={half,-half,0};p[2]={half,half,0};
    p[4]={-half,half,0};p[6]={-half,-half,0};
    p[1]={R,0,(r+R)/(2*h)};p[5]={-S,0,(r+S)/(2*h)};
    p[3]={0,r,h};p[7]={0,-r,h};
    for(int i=0;i<8;i++){
        Face face={i,(i+1)%8,(i+2)%8};
        if(!(i%2))swap(face[0],face[2]);
        faces.push_back(face);
    }
    for(int i:{1,5}){
        V q=step(p[i+2]-p[i],frac(i==1?47:-1,125),-1);
        V m=step(q,0,i==1?1:-1);
        int j=i==1?8:11;
        p[j]=p[i]+q;
        p[j+1]=p[i]+m;
        p[j+2]=p[i]+V{q.x,-q.y,q.z};
        int link[]={i+2,j,j+1,j+2,(i+6)%8};
        for(int k=0;k<4;k++)faces.push_back({i,link[k],link[k+1]});
    }
}

int main(){
    build();
    check(12,11);
    int count=0;
    for(int i=0;i<12;i++)for(int j=0;j<i;j++){
        bool common=false;
        for(int x:faces[i])for(int y:faces[j])common|=x==y;
        if(!common){assert(separated(faces[i],faces[j]));count++;}
    }
    printf("12 faces embedded, %d nonincident pairs separated\n",count);
    check(16,14);
    // Edge 12 to 5 passes through triangle 2,1,0. Cramer's rule.
    V a=p[5]-p[12],b=p[2]-p[1],c=p[2]-p[0],d=p[2]-p[12];
    I s=dot(a,cross(b,c)),t=dot(d,cross(b,c));
    I x=dot(a,cross(d,c)),y=dot(a,cross(b,d));
    assert(sign(s)==sign(t)&&sign(s)==sign(s-t));
    assert(sign(s)==sign(x)&&sign(s)==sign(y)&&sign(s)==sign(s-x-y));
    puts("16 faces locally project at every vertex, with a spatial crossing");
}
