// Integer replay for rhombus.md. C++17, assertions required.
#include "band.hpp"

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
Z visits=0, leaves=0, live=0, angles=0, contacts=0;
int maxDepth=0;
constexpr int limit=34;
bool useAngle=true, useContact=true;
bool contact(array<V,4> o,array<V,4> m,I u,I v){
    V P=o[1],Q0=o[3],E=m[0],F=m[1],G=m[2],H=m[3],d,e;
    if(!ratio(P,H,o[0],E,Q0,d)||!ratio(Q0,F,o[2],G,P,e))return false;
    I height=d.y+v*d.z;
    I area=dot(cross(e,G-P),{-u,-v,1})+dot(cross(d,E-Q0),{-u,-v,1});
    return height.l>0&&area.l>0;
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
