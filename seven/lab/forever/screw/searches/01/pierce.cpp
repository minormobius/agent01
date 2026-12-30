// Force a spatial crossing in the square control family. See collar.md.
#include "band.hpp"

Z neighbors=0,middle=0,hits=0;
const I lo=frac(47,100),hi=frac(54,100),side=frac(5,100);
const I bottom=frac(84,100),top=frac(89,100),slope=frac(2,5);
I range(I a,I b){return {a.l,b.h};}

// On spoke D-C, enclose every unit neighbor q with given q_y.
// Its tip must be in the gap at D and the new face must turn positively.
void neighbor(V A,V C,V D,I u,I y,int depth){
    neighbors++;
    if(y.h<D.y.l)return;
    V b=D-C;
    I l=sq(b.x)+sq(b.z),t=half-b.y*y,f=l*(1-sq(y))-sq(t);
    if(f.h<0)return;
    for(int sign:{1,-1}){
        I z=sign*rt(f);
        V q={(b.x*t-b.z*z)/l,y,(b.z*t+b.x*z)/l};
        V w={-u,0,1};
        if(dot(w,cross(b,q)).h<0||dot(w,cross(A-D,q-b)).h<0)continue;
        I X=q.x+u*q.z;
        if(q.x.l>=lo.l&&q.x.h<=hi.h&&q.z.l>=bottom.l&&q.z.h<=top.h
            &&y.l>=-side.h&&y.h<=side.h&&X.l>0&&(y+slope*X).l>0)continue;
        assert(depth<28);
        Z m=(y.l+y.h)/2;
        neighbor(A,C,D,u,I(y.l,m),depth+1);
        neighbor(A,C,D,u,I(m,y.h),depth+1);
        return;
    }
}
bool inside(I k,I d){return k.l>0&&(d-k).l>0;}
// Segment C to C+r against the face on the right edge of the square.
bool pierces(V A,V C,V r){
    V P={half,half,0},Q0={half,-half,0};
    V b=P-A,c=P-Q0,d=P-C;
    I det=dot(r,cross(b,c)),t=dot(d,cross(b,c));
    I x=dot(r,cross(d,c)),y=dot(r,cross(b,d));
    if(det.h<0){det=-det;t=-t;x=-x;y=-y;}
    return inside(t,det)&&x.l>0&&y.l>0&&(det-x-y).l>0;
}
void spoke(V A,V C,V r,int depth){
    middle++;
    I l=len(r);
    if(l.l>Q||l.h<Q)return;
    V q={range(lo,hi),range(-side,side),range(bottom,top)};
    I d=dot(q,r);
    if(d.l>half.h||d.h<half.l)return;
    I x=r.x+range(frac(-51,100),frac(-49,100))*r.z;
    if((slope*x).h<max(r.y.l,-r.y.h)||x.h<0)return;
    if(pierces(A,C,r)){hits++;return;}
    assert(depth<60);
    I& z=r.x.size()>=max(r.y.size(),r.z.size())?r.x:(r.y.size()>=r.z.size()?r.y:r.z);
    Z h=z.h,m=(z.l+h)/2;
    z.h=m;spoke(A,C,r,depth+1);
    z=I(m,h);spoke(A,C,r,depth+1);
}
int main(){
    I u=range(frac(-51,100),frac(-49,100));
    for(int i=4800;i<4900;i++){
        I r=range(frac(i,10000),frac(i+1,10000));
        I H=half+r-sq(r),h=rt(H);
        I a=1+4*H,b=2*r-4*H,c=sq(r)-2*H;
        I d=rt(sq(b)-4*a*c),R=(-b+d)/(2*a),S=(-b-d)/(2*a);
        V A={R,0,(r+R)/(2*h)},C={-S,0,(r+S)/(2*h)},D={0,-r,h};
        assert((C.x+u*C.z-u*h).l>0);
        assert(dot(V{-u,0,1},cross(A-D,C-D)).l>0);
        neighbor(A,C,D,u,unit,0);
        spoke(A,C,{unit,unit,unit},0);
    }
    assert(hits>0);
    printf("tip boxes %lld, middle boxes %lld, crossing certificates %lld\n",neighbors,middle,hits);
}
