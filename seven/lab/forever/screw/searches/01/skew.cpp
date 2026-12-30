#include "skew.hpp"
#include <cstdlib>
V operator*(I k,V a){return {a.x*k,a.y*k,a.z*k};}
V operator+(V a,V b){return {a.x+b.x,a.y+b.y,a.z+b.z};}
bool fits(I a,int x,int y){I p=range(x,y);return a.l>=p.l&&a.h<=p.h;}
bool pos(I a){return a.l>0;}
I d(int a){return frac(a,1000);}
#include "wedge.hpp"
bool solve1(Row r,Pt& x){
    I test=r.m*x.h-r.n*x.s;
    return test.l>0?solve(r,1,x):test.h<0?solve(r,-1,x):r.ok(x);
}
bool circle(Pt& p,int i){
    if(i==3){
        if(!p.h.trim(sym(rt(rad-sq(p.s)))))return false;
        p.s=-rt(rad-sq(p.h));
    }else{
        if(!p.s.trim(sym(rt(rad-sq(p.h)))))return false;
        p.h=rt(rad-sq(p.s));
    }
    return true;
}
bool drift=false,localViews=false,hinge=false,force=false;
// Independent local views require only one face test at a time.
// Intersect its enlarged slope intervals before propagating back.
bool allowed(V t,I& u,I& v,I pad){
    if(!localViews)return contract(t,u,v);
    I x=u+pad,y=v+pad;
    return contract(t,x,y)&&u.trim(x+pad)&&v.trim(y+pad);
}
int prunes[40]={},mx=0,vis=0,unknown=0;
// Returns a positive leaf code on exclusion or successful inclusion.
// A negative result requests a smaller shape box.
int screen(I A,I S,I& K,int depth){
    Pt p[4]={{S,rt(rad-sq(S))},{range(200,500),range(650,867)},{range(-200,200),range(700,867)},{range(-867,-800),range(-100,250)}};
    for(int it=0;it<4;it++){
        Shape b(A,K);
        if(!solve1(b.line(0,p[0]),p[1])||!solve1(b.line(1,p[0]),p[3]))return 1;
        if(!circle(p[1],1)||!circle(p[3],3))return 1;
        if(!solve1(b.line(1,p[1]),p[2])||!solve1(b.line(0,p[3]),p[2])||!circle(p[2],2))return 1;
        Z old=K.size();
        int ok=squeeze(A,S,K,p);
        if(ok<0)return 2;
        if(!ok)break;
        for(int i=1;i<4;i++)if(!circle(p[i],i))return 1;
        if(2*K.size()>=old)break;
    }
    Shape shape(A,K);
    I a=shape.D*shape.U,b=shape.D*shape.Vv,c=half*K;
    V o[4]={{a,0,c},{0,b,-c},{-a,0,c},{0,-b,-c}},m[4];
    for(int i=0;i<4;i++)m[i]=shape.xyz(p[i],i);
    I u=localViews?I(-10*Q,10*Q):I(-5*Q,5*Q),v=u;
    I innerPad=I(-frac(1,4000).h,frac(1,4000).h);
    V n[21];
    int num=0;
    for(int i=0;i<4;i++){
        int j=(i+1)%4;
        n[num++]=cross(o[j]-m[i],m[j]-m[i]);
        if(localViews)n[num++]=cross(o[j]-o[i],m[i]-o[i]);
        else for(auto t:m)n[num++]=cross(o[j]-o[i],t-o[i]);
    }
    if(!localViews)n[num++]=cross(m[2]-m[0],m[3]-m[1]);
    for(int r=0;r<8;r++){
        Z old=u.size()+v.size();
        I outerPad=slopeError(u,v);
        for(int j=0;j<num;j++)if(!allowed(n[j],u,v,outerPad))return 3;
        if(old==u.size()+v.size())break;
    }
    // The inner circuit is now D,A,B,C. Translate C to the origin.
    // F denotes the position of A to avoid confusion with the chart parameter.
    V W0={-u,-v,1},C=m[3],D=m[0]-C,B=m[2]-C,F=m[1]-C;
    I beta=half*rt(len(B-D));
    if(!fits(beta,440,515))return -4;
    I l=rt(1-sq(beta));
    V Y=(half/beta)*(B-D),Z0=(half/l)*(D+B),X=cross(Y,Z0);
    I fz=half*len(F)/l,fx=dot(X,F);
    if(fx.l<=0)return -5;
    I den=dot(W0,Z0);
    if(small(den)||(localViews&&!pos(4*sq(den)-len(W0))))return -5;
    I U=part(-dot(W0,X),den),Vv=part(-dot(W0,Y),den);
    V P=o[1]-C,R=o[2]-C;
    I ax=rt(2*l*fz-sq(fz));
    if(ax.l<=0)return -5;
    if(!fits(fz/ax,566,610)||len(P).h>=9*Q/10||len(R).h>=9*Q/10||len(F).h>=9*Q/10)return -6;
    V nn=cross(P,R);
    I px=dot(nn,X);
    if(small(px)||!fits(part(dot(nn,Y),px),-210,210)||!fits(part(dot(nn,Z0),px),610,1120))return -7;
    I ay=dot(P,Y),by=dot(R,Y);
    if(!pos(-ay-d(300))||!pos(by-d(300))||!pos(px-d(70)))return -8;
    for(int i=0;i<2;i++){
        V z=i?R:P;
        I h=i?-by:ay;
        I jy=dot(cross(F,z),Y);
        if(!fits(jy/(ax*(-h)),-385,385))return -9;
    }
    // Extra strict tests on the other diagonals and the planes at CD.
    // H here denotes the vertex called S in hinge.md.
    if(hinge){
        V T=o[0]-C,H=o[3]-C;
        if(!pos(len(T-F)-1)||!pos(len(H-F)-1))return -18;
        if(!pos(d(240)-dot(H,D))||!pos(d(240)-dot(T,B)))return -19;
        if(!pos(dot(cross(D,T),P))||!pos(-dot(cross(D,T),H)))return -20;
    }
    if(force){
        V T=o[0]-C,H=o[3]-C;
        V strip[]={V{},T,D,P,F,R,B,H};
        // All three-step chords must be nonzero and nonunit.
        for(int i=0;i<8;i++){
            I q=len(strip[i]-strip[(i+3)%8]);
            if(!pos(q)||(!pos(q-1)&&!pos(1-q)))return -30;
        }
        int i=wedge(V{},T,D,P,F,R,B,1);
        if(i>0)return i;
        return wedge(V{},H,B,R,F,P,D,-1);
    }
    // Change all view constraints to the frame of the inner rim.
    for(int j=0;j<num;j++){
        V& t=n[j];
        V q={dot(t,X),dot(t,Y),dot(t,Z0)};
        t=den.l>0?q:(-1)*q;
    }
    auto view=[&](auto&& self,I u,I v,int d0)->int{
        for(int r=0;r<4;r++){
            Z old=u.size()+v.size();
            for(int j=0;j<num;j++)if(!allowed(n[j],u,v,innerPad))return 10;
            if(old==u.size()+v.size())break;
        }
        // Extra slope freedom for varying views, see drift.md.
        I pad=drift?innerPad:I(0);
        auto bound=[&](I v,V p0,I yp)->int{
            if(!fits(u,-1450,-1140)||!fits(v,-210,210))return -11;
            I d1=-u*l,g=beta-v*l,xx=ax+u*fz,yy=v*fz;
            if(!pos(xx)||!pos(g+yy))return -12;
            I rho=(yy+g)/(xx+d1);
            if(!pos(rho-d(250))||!pos(d(125)-g+rho*d1-d(600)*v))return -13;
            I h=dot(p0,Z0)-l,dx=dot(p0,X)+u*h,dy=yp+beta+v*h;
            if(!pos(dx)||!pos(dy+d(200)*dx)||(drift&&!pos(d(150)*dx-dy))||!pos(rho*dx-dy))return -14;
            I ell=l+v*beta;
            for(int sign=0;sign<2;sign++){
                if((!sign&&v.l>d(drift?51:50).h)||(sign&&v.h<d(drift?49:50).l))continue;
                I K=sign?d(1400):d(1200),lam=(g-d1*rho)/(rho+K);
                V w={-u,-v,1},t=V{1,-K,0}-(K*beta/ell)*w;
                if(!pos(-dot(w,t)/ell-lam*len(t)))return -15;
            }
            return 16;
        };
        // Use the same test after reflecting the frame and exchanging B,D.
        I save=u;
        u=u+pad;
        V st=cross(o[3]-C,o[0]-C);
        int h=(!drift||pos(dot(st,Z0)-u*dot(st,X)-(v+pad)*dot(st,Y)))?bound(v+pad,P,ay):-17;
        if(h>0)h=bound(-v+pad,R,-by);
        // Both old rays S,T point into the negative hemisphere at C.
        if(hinge&&h>0)for(int i:{0,3}){
            V z=o[i]-C;
            if(!pos(u*dot(z,X)+(v+pad)*dot(z,Y)-dot(z,Z0)))h=-21;
        }
        u=save;
        if(h>0||d0<=0||max(u.size(),v.size())<=Q/300)return h;
        I& z=u.size()>=v.size()?u:v;
        Z r=z.h,c=(z.h+z.l)/2;
        z.h=c;int val=self(self,u,v,d0-1);
        if(val<0)return val;
        z=I(c,r);return self(self,u,v,d0-1);
    };
    return view(view,U,Vv,depth>=20?8:3);
}
void cut(I a,I s,I k,int dep){
    ++vis;mx=max(mx,dep);
    int t=screen(a,s,k,dep);
    if(t>0){prunes[t]++;return;}
    if(dep>=40){
        printf("Unresolved, code %d at %lld %lld %lld\n",t,a.l,s.l,k.l);
        ++unknown;
        exit(1);
    }
    I& z=(k.size()>max(a.size(),s.size())?k:(3*a.size()>=s.size()?a:s));
    Z h=z.h,m=(z.l+z.h)/2;
    assert(z.l<m&&m<z.h);
    z.h=m;cut(a,s,k,dep+1);
    z=I(m,h);cut(a,s,k,dep+1);
}
int main(int argc,char**argv){
    // The five runs cover the entire chart. No arguments runs all five.
    const int ends[]={500,512,524,536,548,590};
    if(argc>1&&!strcmp(argv[1],"wedge")){force=hinge=drift=localViews=true;--argc;++argv;}
    else if(argc>1&&!strcmp(argv[1],"hinge")){hinge=drift=localViews=true;--argc;++argv;}
    else if(argc>1&&!strcmp(argv[1],"local")){drift=localViews=true;--argc;++argv;}
    else if(argc>1&&!strcmp(argv[1],"drift")){drift=true;--argc;++argv;}
    assert(argc<=2);
    int first=0,last=4;
    if(argc==2){
        assert(strlen(argv[1])==1);
        first=last=argv[1][0]-'0';
        assert(0<=first&&first<=4);
    }
    for(int i=first;i<=last;i++){
        vis=mx=unknown=0;
        fill(begin(prunes),end(prunes),0);
        cut(range(ends[i],ends[i+1]),range(-200,200),range(-100,100),0);
        int leaves=prunes[1]+prunes[2]+prunes[3]+prunes[10]+prunes[16];
        printf("part %d visits %d depth %d unresolved %d leaves %d by code %d %d %d %d %d\n",
            i,vis,mx,unknown,leaves,prunes[1],prunes[2],prunes[3],prunes[10],prunes[16]);
        fflush(stdout);
        assert(unknown==0&&vis==2*leaves-1&&prunes[16]>0);
    }
}
