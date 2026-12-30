// Force a spatial crossing for every exact outer square. See collar.md.
#include "band.hpp"

Z neighbors=0,middle=0,hits=0;
const I lo=frac(46,100),hi=frac(55,100),side=frac(8,100);
const I bottom=frac(82,100),top=frac(90,100),slope=frac(7,5);
I range(I a,I b){return {a.l,b.h};}

// The two singular limits in collar.md §6. Partial derivatives at fixed r,u,v.
bool checkDerivative=false;
void derivative(){
    I u=range(frac(-581,1000),frac(-53,100)),v=range(frac(-6,100),frac(6,100));
    I r=range(frac(498,1000),half);
    I y=range(frac(-3,1000),frac(3,1000));
    I H=half+r-sq(r),h=rt(H);
    I a=1+4*H,b=2*r-4*H,c=sq(r)-2*H;
    I S=(-b-rt(sq(b)-4*a*c))/(2*a),g=(r+S)/(2*h),k=h-g;
    I l=1-sq(r),t=half+r*y,ds=l*(1-sq(y))-sq(t);
    assert(ds.l>0);
    I x=(S*t+k*rt(ds))/l,z=(k*t-S*rt(ds))/l;
    I den=x*k-S*z;
    I dx=(-y*k-z*r)/den,dz=(x*r+S*y)/den;
    assert(x.l>=lo.l&&x.h<=hi.h&&z.l>=bottom.l&&z.h<=top.h);
    assert((1+v*dz).l>0&&(1+v*dz+slope*(dx+u*dz)).h<0);
    // Other root, near a projection to D itself.
    y=range(frac(-503,1000),frac(-497,1000));
    t=half+r*y;ds=l*(1-sq(y))-sq(t);
    assert(ds.l>0);
    x=(S*t-k*rt(ds))/l;z=(k*t+S*rt(ds))/l;
    den=S*z-x*k;
    dx=(y*k+z*r)/den;dz=-(x*r+S*y)/den;
    assert((1+v*dz).l>0&&(dx+u*dz).h<0);
    checkDerivative=true;
}
// Enclose every unit neighbor q of D-C with given q_y.
// If the bounds fail, return false and refine the shape or the view.
bool neighbor(V A,V C,V D,I u,I v,I y,int depth){
    neighbors++;
    V b=D-C;
    I l=sq(b.x)+sq(b.z),t=half-b.y*y,f=l*(1-sq(y))-sq(t);
    if(f.h<0)return true;
    for(int sign:{1,-1}){
        I z=sign*rt(f);
        V q={(b.x*t-b.z*z)/l,y,(b.z*t+b.x*z)/l};
        V w={-u,-v,1};
        if((q.y-b.y+v*(q.z-b.z)).h<0||(q.x-b.x+u*(q.z-b.z)).h<0)continue;
        if(sign==1 && D.y.h<=frac(-498,1000).l && y.l>=frac(-503,1000).h &&
           y.h<=frac(-497,1000).l && u.h<=frac(-53,100).l){
            assert(checkDerivative);
            continue;
        }
        if(dot(w,cross(b,q)).h<0||dot(w,cross(A-D,q-b)).h<0)continue;
        if(sign==-1 && D.y.h<=frac(-498,1000).l && y.l>=frac(-3,1000).h &&
           y.h<=frac(3,1000).l && u.h<=frac(-53,100).l){
            assert(checkDerivative);
            continue;
        }
        I X=q.x+u*q.z;
        if(q.x.l>=lo.l&&q.x.h<=hi.h&&q.z.l>=bottom.l&&q.z.h<=top.h
            &&y.l>=-side.h&&y.h<=side.h&&(y+v*q.z+slope*X).l>0)continue;
        if(depth>=18)return false;
        Z m=(y.l+y.h)/2;
        return neighbor(A,C,D,u,v,I(y.l,m),depth+1)&&neighbor(A,C,D,u,v,I(m,y.h),depth+1);
    }
    return true;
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
    I x=r.x+range(frac(-581,1000),frac(-455,1000))*r.z;
    I y=r.y+range(frac(-6,100),frac(6,100))*r.z;
    if((slope*x).h<max(y.l,-y.h)||x.h<0)return;
    if(pierces(A,C,r)){hits++;return;}
    assert(depth<60);
    I& z=r.x.size()>=max(r.y.size(),r.z.size())?r.x:(r.y.size()>=r.z.size()?r.y:r.z);
    Z h=z.h,m=(z.l+h)/2;
    z.h=m;spoke(A,C,r,depth+1);
    z=I(m,h);spoke(A,C,r,depth+1);
}

Z visits=0;
void run(I r,I u,I v,int depth){
    visits++;
    I H=half+r-sq(r),h=rt(H);
    I a=1+4*H,b=2*r-4*H,c=sq(r)-2*H;
    I d=rt(sq(b)-4*a*c),R=(-b+d)/(2*a),S=(-b-d)/(2*a);
    V A={R,0,(r+R)/(2*h)},C={-S,0,(r+S)/(2*h)},D={0,-r,h},B={0,r,h};
    V ne={half,half,0},nw={-half,half,0},sw={-half,-half,0},se={half,-half,0};
    if((A.x+u*A.z).l>half.h||(r+v*h).l>half.h||(r-v*h).l>half.h||(u*h).h< -half.h)return;
    V w={-u,-v,1};
    if(dot(w,cross(ne-A,B-A)).h<0||dot(w,cross(nw-B,C-B)).h<0||
        dot(w,cross(sw-C,D-C)).h<0||dot(w,cross(se-D,A-D)).h<0||
        (A.x-C.x+u*(A.z-C.z)).h<0)return;
    if(r.size()<Q/500&&v.size()<Q/100&&u.size()<Q/100&&neighbor(A,C,D,u,v,unit,0))return;
    assert(depth<54);
    I& z=r.size()*4>max(u.size(),v.size())?r:(v.size()>u.size()?v:u);
    Z high=z.h,m=(z.l+z.h)/2;
    z.h=m;run(r,u,v,depth+1);z=I(m,high);run(r,u,v,depth+1);
}
int main(){
    I u=range(frac(-581,1000),frac(-455,1000)),v=range(frac(-6,100),frac(6,100));
    constexpr int last=5000;
    derivative();
    run(range(frac(45,100),frac(last,10000)),u,v,0);
    printf("shape visits %lld tips %lld\n",visits,neighbors);fflush(stdout);
    for(int i=4500;i<last;i++){
        I r=range(frac(i,10000),frac(i+1,10000));
        I H=half+r-sq(r),h=rt(H);
        I a=1+4*H,b=2*r-4*H,c=sq(r)-2*H;
        I d=rt(sq(b)-4*a*c),R=(-b+d)/(2*a),S=(-b-d)/(2*a);
        V A={R,0,(r+R)/(2*h)},C={-S,0,(r+S)/(2*h)};
        spoke(A,C,{unit,unit,unit},0);
    }
    assert(hits>0);
    printf("middle boxes %lld hits %lld\n",middle,hits);
}
