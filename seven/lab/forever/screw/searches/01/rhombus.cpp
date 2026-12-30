// Integer replay for rhombus.md. C++17, assertions required.
#include <algorithm>
#include <array>
#include <cassert>
#include <cmath>
#include <cstdio>
#include <cstring>
#include <vector>
using namespace std;
#ifdef NDEBUG
#error Enable assertions
#endif

// Inclusive endpoints scaled by Q. Square root estimates are corrected
// by integer comparisons. No floating point comparison decides a box.
using Z = long long;
using W = __int128;
constexpr Z Q = 1LL << 30;

Z quot(W x,Z y){
    assert(y>0);
    W v=x/y-(x%y<0);
    assert(v>-(W(1)<<54) && v<(W(1)<<54));
    return (Z)v;
}
Z root(Z x){
    assert(x>=0);
    W t=W(x)*Q;
    Z v=(Z)sqrt((double)t);
    while(W(v)*v>t)--v;
    while(W(v+1)*(v+1)<=t)++v;
    assert(W(v)*v<=t && W(v+1)*(v+1)>t);
    return v;
}
struct I{
    Z l,h;
    I(int x=0):l(Q*x),h(l){}
    I(Z a,Z b):l(a),h(b){}
    bool trim(I a){ l=max(l,a.l); h=min(h,a.h); return l<=h; }
    Z size()const{return h-l;}
    I operator-()const{return {-h,-l};}
};
I frac(int x,int y){return {quot(W(x)*Q,y),-quot(-W(x)*Q,y)};}
I operator+(I x,I y){return {x.l+y.l,x.h+y.h};}
I operator-(I x,I y){return x+(-y);}
I operator*(I x,I y){
    W a=W(x.l)*y.l,b=W(x.l)*y.h,c=W(x.h)*y.l,d=W(x.h)*y.h;
    return {quot(min({a,b,c,d}),Q),-quot(-max({a,b,c,d}),Q)};
}
I operator/(I x,I y){
    assert(y.l>0);
    return {quot(W(x.l)*Q,x.l>0?y.h:y.l),-quot(-W(x.h)*Q,x.h>0?y.l:y.h)};
}
I sq(I x){
    I z=x*x;
    z.l=max(Z(0),z.l);
    return z;
}
I rt(I x){assert(x.h>=0);return {root(max(Z(0),x.l)),root(x.h)+1};}
I half=frac(1,2), rad=frac(3,4), unit(-Q,Q), light(-4*Q,4*Q);
struct V{I x,y,z;};
V operator-(V a,V b){return {a.x-b.x,a.y-b.y,a.z-b.z};}
V cross(V a,V b){return {a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x};}
I dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
I len(V a){return sq(a.x)+sq(a.y)+sq(a.z);}

struct Tip{I s,h;};
// A shape box uses A, tip 0 parameter s, and signed midpoint gap skew.
I skew;
I D,U,VV;
V vec(Tip t){
    I p=U*(half*D-skew*t.h)+VV*t.s;
    I q=VV*(half*D+skew*t.h)+U*t.s;
    return {p,q,D*t.h};
}
// The next tip satisfies a*s+b*h=d in its own edge frame.
struct Line{
    I a,b,d,r;
    Line(int type,Tip X){
        V p=vec(X);
        if(type==0){
            // use scalar product around O1, y-axis
            I x=-p.x,y=p.y-D*VV,z=p.z+half*skew;
            a=x*VV+y*U;
            b=D*z+skew*(y*VV-x*U);
            d=half-half*(D*(x*U-y*VV)+skew*z);
        }else{
            I x=p.x-D*U,y=-p.y,z=p.z-half*skew;
            a=x*VV+y*U;
            b=D*z+skew*(y*VV-x*U);
            d=half-half*(D*(y*VV-x*U)-skew*z);
        }
        r=sq(a)+sq(b);
    }
    bool ok(Tip y){I t=a*y.s+b*y.h-d;return t.l<=0&&t.h>=0;}
    vector<Tip> options(I t){
        vector<Tip> out;
        I ds=rad*r-sq(d);
        if(ds.h<0)return out;
        if(r.l<=Q/1024)return {{unit,{-t.h,t.h}}};
        I f=rt(ds);
        for(int s:{1,-1}){
            I y=(a*d-s*b*f)/r,z=(b*d+s*a*f)/r;
            if(!y.trim(unit)||!z.trim({-t.h,t.h}))continue;
            I gap=rad-sq(y)-sq(z);
            if(gap.l<=0&&gap.h>=0&&ok({y,z}))out.push_back({y,z});
        }
        return out;
    }
};
// Demand dot(n,(-u,-v,1)) >=0.
bool contract(V n,I& u,I& v){
    if((n.x*u+n.y*v).l>n.z.h)return false;
    // A slope interval may straddle zero. Only trim when sign is certain.
    auto cut=[](I a,I b,I& x){
        if(a.l>0 && (a*x).h>b.h)x.h=min(x.h,quot(W(b.h)*Q,b.h>=0?a.l:a.h));
        if(a.h<0 && (a*x).h>b.h)x.l=max(x.l,-quot(W(b.h)*Q,b.h>=0?-a.h:-a.l));
        return x.l<=x.h;
    };
    return cut(n.x,n.z-n.y*v,u)&&cut(n.y,n.z-n.x*u,v);
}
Z visits=0, leaves=0, live=0, angles=0, contacts=0;
int maxDepth=0;
constexpr int limit=34;
bool useAngle=true, useContact=true;
// A displacement d from a near contact P to H, divided by
// (1 - |P-Q|^2)/2. Both are unit distances from R and E.
bool ratio(V P,V H,V R,V E,V Q0,V& out){
    V f=H-R,g=P-R;
    V n=cross(E-R,{f.x+g.x,f.y+g.y,f.z+g.z});
    I den=dot(n,R-Q0);
    if(den.h<0){den=-den;n={-n.x,-n.y,-n.z};}
    if(den.l<=Q/100)return false;
    out={n.x/den,n.y/den,n.z/den};
    return true;
}
bool contact(array<V,4> o,array<V,4> m,I u,I v){
    V P=o[1],Q0=o[3],E=m[0],F=m[1],G=m[2],H=m[3],d,e;
    if(!ratio(P,H,o[0],E,Q0,d)||!ratio(Q0,F,o[2],G,P,e))return false;
    I height=d.y+v*d.z;
    I area=dot(cross(e,G-P),{-u,-v,1})+dot(cross(d,E-Q0),{-u,-v,1});
    return height.l>0&&area.l>0;
}

bool block(array<V,4> m,I u,I v){
    V w={-u,-v,1};I s=rt(len(w));
    int narrow=0;
    for(int i=0;i<4;i++){
        V p=m[(i+1)%4]-m[i],q=m[(i+3)%4]-m[i];
        I d2=len(p-q);
        if(d2.l<=0||d2.h>=2*Q)continue;
        I num=dot(cross(p,q),w);
        I den=1-half*d2-(dot(p,w)*dot(q,w))/sq(s);
        if(den.l<=0)continue;
        // tan(angle) < |p-q|/2 and < 1/2.
        I bound=den*s*half;
        if(max(num.h,-num.l)<min(bound.l,(bound*rt(d2)).l)){
            if(num.l>=0||++narrow>=2)return true;
        }
    }
    return false;
}
bool possible(Tip x,Tip y,Tip z,Tip t,int depth){
    I a=D*U,b=D*VV,c=half*skew;
    array<V,4> o={V{a,0,c},V{0,b,-c},V{-a,0,c},V{0,-b,-c}};
    array<Tip,4> all={x,y,z,t};
    array<V,4> m;
    for(int i=0;i<4;i++){
        V p=vec(all[i]);
        m[i]={i==1||i==2?-p.x:p.x,i>=2?-p.y:p.y,p.z};
    }
    I u=light,v=light;
    V tests[21];
    int count=0;
    for(int i=0;i<4;i++){
        int k=(i+1)%4;
        for(auto pt:m)tests[count++]=cross(o[k]-o[i],pt-o[i]);
        tests[count++]=cross(o[k]-m[i],m[k]-m[i]);
    }
    tests[count++]=cross(m[2]-m[0],m[3]-m[1]);
    assert(count==21);
    // True means a view might survive. Retain both closed halves.
    auto verify=[&](auto&& self,I u,I v,int k)->bool{
        for(int n=0;n<5;n++){
            Z old=u.size()+v.size();
            for(int j=0;j<count;j++)if(!contract(tests[j],u,v))return false;
            if((sq(u)+sq(v)).l>=11*Q)return false;
            if(u.size()+v.size()==old)break;
        }
        if(useAngle && block(m,u,v)){angles++;return false;}
        if(useContact && contact(o,m,u,v)){contacts++;return false;}
        if(k>0 && max(u.size(),v.size())>Q/200){
            I& z=u.size()>=v.size()?u:v;
            Z h=z.h,mid=(z.l+z.h)/2;
            z.h=mid;
            if(self(self,u,v,k-1))return true;
            z=I(mid,h);
            return self(self,u,v,k-1);
        }
        return true;
    };
    return verify(verify,u,v,depth>=18?5:0);
}
bool test(I A,I s,int depth){
    I g=rt(A*(1-A));
    if((2*g).h<=3*Q/10)return false;
    D=rt(1-sq(skew));U=rt(A);VV=rt(1-A);
    if((rad-sq(s)).h<0)return false;
    Tip x={s,rt(rad-sq(s))};
    for(auto y:Line(0,x).options(x.h))
        for(auto t:Line(1,x).options(x.h)){
            Line r(1,y),l(0,t);
            for(auto z:(r.r.l>=l.r.l?r:l).options(x.h)){
                if(!r.ok(z)||!l.ok(z))continue;
                if(possible(x,y,z,t,depth))return true;
            }
        }
    return false;
}
void run(I a,I s,I tilt,int d){
    maxDepth=max(maxDepth,d);
    skew=tilt;
    visits++;
    if(!test(a,s,d)){leaves++;return;}
    if(d>=limit){++live;return;}
    I& z=tilt.size()*3>max(3*a.size(),s.size()) ? tilt : (a.size()*3>s.size()?a:s);
    Z l=z.l,h=z.h,m=(l+h)/2;
    assert(l<m&&m<h);
    z.h=m;run(a,s,tilt,d+1);
    z.l=m;z.h=h;run(a,s,tilt,d+1);
}

// Closed-box controls from square_fan.md and the pinched configuration
// in rhombus.md. The latter is a limit test only, not a graph.
void controls(){
    skew=0;
    I fixed=frac(-1,50);
    useAngle=false;
    assert(test(half,fixed,30));
    useAngle=true;
    assert(!test(half,fixed,30));
    I pinch=-rt(frac(1,12));
    useContact=false;
    assert(test(rad,pinch,30));
    useContact=true;
    assert(!test(rad,pinch,30));
    angles=contacts=0;
    puts("open band and coincident-tip controls passed");
}

int main(int argc,char**argv){
    controls();
    if(argc==2 && !strcmp(argv[1],"controls"))return 0;
    bool flat=argc==2 && !strcmp(argv[1],"flat");
    assert(argc==1 || flat);
    Z c=flat ? 0 : frac(1,25).h;
    Z h=frac(867,1000).h;
    run(I(Q/2,Q),I(-h,h),I(-c,c),0);
    printf("shape visits %lld, leaves %lld, unresolved %lld, depth %d\n",
           visits,leaves,live,maxDepth);
    printf("angle prunes %lld, contact prunes %lld\n",angles,contacts);
    assert(!live && visits==2*leaves-1);
}
