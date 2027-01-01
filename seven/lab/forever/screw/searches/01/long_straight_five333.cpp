#include "long_straight_refine.hpp"
// Five turn parameters. The first two, s and w, must satisfy the old
// quadratic, while a,b,x specify the fan as in long_straight_free311.cpp.
constexpr int t=429,j=334,k=333,c=187;
vector<Case> rows[4];
Cache cache;
int visits;
Z width(Arc z){return z.h-z.l;}
B D;
V v,b,va;
Arc ot,ow;
int prep(Arc z,Arc w){
 // s is positive and the 333 turn parameter is -s on T-.
 // Include the derivative over the closed interval around its midpoint.
 B s(z.l,z.h),m=mid(s); B k=(B(1)+s.sq()).inv();
 V deltaA=((va-v*half)*(s*B(4))+v.cross(va)*((B(1)-s.sq())*B(2)))*((s-m)*k*k);
 V A=Edge{187,188,89}.ray({-1,-m.h,-m.l})+deltaA;
 p[333]=p[187]+A;
 B e=(A-b).mag()*half,f=(A-b).cross(v).dot(b);
 B r(w.l,w.h);
 // D = (2f + (D-e)w)w. Narrow w only for a resolved denominator.
 for(int ii=0;ii<2;++ii){
    if(((D-e)*r.sq()+B(2)*f*r-D).sign())return -1;
    B den=(D-e)*r+B(2)*f;
    if(den.h>=-S/100000)break;
    B x=-(D*(-den).inv());
    if(x.l>r.h || r.l>x.h)return -1;
    r=meet(x,r);
 }
 if(root(523,188,p[333]-p[188],p[522]-p[188],-1)!=1)return 0;
 p[523]=refine(p[523],p[188],p[333],p[522],B(1));
 // Relative to 188, including the normalized difference for orientations.
 V q=(A-v*B(2))*r+A.cross(v)*B(2);
 p[429]=p[188]+q*(r*(B(1)+r.sq()).inv());
 delta[429]={188,q*B(-1)};
 ot=z;ow={1,r.l,r.h};return 1;
}
bool cover(Arc a,Arc b,Arc x,int depth);
bool slice(Arc z,Arc w,Arc a,Arc b,Arc x,int depth){
 int i=prep(z,w);
 if(i<0)return true;
 assert(i==1);
 return cover(a,b,x,depth);
}
bool cover(Arc a,Arc b,Arc x,int depth){
    if(++visits>2000000)return false;
    tip(617,{t,j,c},a);
    if(cache.hit(rows[0])){return true;}
    V v=tip(618,{t,k,c},b);
    if(cache.hit(rows[1])){return true;}
    V u=tip(619,{t,617,j},x);
    if(cache.hit(rows[2])){return true;}
    for(int sign:{-1,1}){
        int ok=root(620,t,u,v,sign);
        if(ok<0)break;
        if(ok&&cache.hit(rows[3]))continue;
        Arc z=ot,w=ow;
        if(!depth)return false;
        Z M=max({width(x),width(a),width(b)});
        if(max(width(z),width(w)*2)*6>=M){
            if(width(z)>width(w)*2) return slice(child(z,false),w,a,b,x,depth-1)&&slice(child(z,true),w,a,b,x,depth-1);
            return slice(z,child(w,false),a,b,x,depth-1)&&slice(z,child(w,true),a,b,x,depth-1);
        }
        // A recursive call can change the current old box. Always
        // restore it before checking a sibling in a new variable.
        if(M==width(x))return cover(a,b,child(x,false),depth-1)&&slice(z,w,a,b,child(x,true),depth-1);
        if(M==width(a))return cover(child(a,false),b,x,depth-1)&&slice(z,w,child(a,true),b,x,depth-1);
        return cover(a,child(b,false),x,depth-1)&&slice(z,w,a,child(b,true),x,depth-1);
    }
    return true;
}
void screen(int side,Arc z,vector<Arc>& keep){
    tip(617+side,{t,side?k:j,c},z);
    if(cache.hit(rows[side]))return;
    if(width(z)<=S/512){
        if(!keep.empty()&&keep.back().h==z.l&&keep.back().d==z.d&&
           width(keep.back())<S/64&&(keep.back().l>=0||z.h<=0))keep.back().h=z.h;
        else keep.push_back(z);
        return;
    }
    for(bool high:{false,true})screen(side,child(z,high),keep);
}
bool solve(Arc z,Arc w){
    int ok=prep(z,w);
    if(ok<0)return true;
    assert(ok==1);
    w=ow;
    if(width(w)>S/1024)return solve(z,child(w,false))&&solve(z,child(w,true));
    vector<Arc> a,b,turn;
    for(int d:{-1,1})for(Arc r:{Arc{d,0,S},Arc{d,-S,0}}){
        screen(0,r,a);screen(1,r,b);turn.push_back(r);
    }
    for(Arc l:a)for(Arc r:b)for(Arc x:turn)if(!slice(z,w,l,r,x,80))return false;
    return true;
}
int main(int argc,char**argv){
    int prec,n,T,J,K,C;
    cin>>prec>>n>>T>>J>>K>>C;
    assert(T==t&&J==j&&K==k&&C==c);
    assert(cin&&prec==bits&&n==617);
    for(int i=0;i<n;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z l,h;cin>>l>>h;assert(cin);*v=B(l,h);
    }
    for(auto &group:rows)read_rows(group);
    cin>>ws;assert(cin.eof());cache.setup();
    b=p[334]-p[187];v=p[188]-p[187];va=p[89]-p[187];
    D=meet(half-b.dot(v),((b-v).mag()-B(1))*half);
    assert(D.l>0);
    assert(argc==2);
    Z lo=atoi(argv[1]);
    assert(1399<=lo && lo<1964);
    int parts=lo<1408?8:1;
    Z m=S/2048/parts;
    for(int i=0;i<parts;i++){
        Z start=lo*(S/2048)+i*m;
        if(!solve({-1,start,start+m},{1,-(S+39)/40,0}))return 1;
    }
    cout<<lo<<" "<<visits<<endl;
}
