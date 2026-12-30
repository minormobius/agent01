// Integer replay for collar.md. C++17, assertions required.
#include "local.hpp"
#include <cstdlib>

// The next tip satisfies a*s+b*h=d in its own edge frame.
struct Line{
    I a,b,d,r;
    Line(int type,Tip X){
        I A=type?sq(VV):sq(U),k=type?-skew:skew,g=U*VV;
        a=(2*A-1)*X.s+g*(2*k*X.h-D);
        b=2*g*k*X.s+(1-2*A*sq(k))*X.h+A*D*k;
        d=(1+2*A*sq(D))*half*half+D*(g*X.s-A*k*X.h);
        r=4*d*(1-d);
    }
    bool ok(Tip y){I t=a*y.s+b*y.h-d;return t.l<=0&&t.h>=0;}
    vector<Tip> options(I t){
        vector<Tip> out;
        if(!d.trim({0,rad.h}))return out;
        if(d.l<=Q/4096)return {{unit,{-t.h,t.h}}};
        I f=rt(3/d-4),e=4*(1-d);
        for(int s:{1,-1}){
            I y=(a-s*b*f)/e,z=(b+s*a*f)/e;
            if(!y.trim(unit)||!z.trim({-t.h,t.h}))continue;
            I gap=rad-sq(y)-sq(z);
            if(gap.l<=0&&gap.h>=0&&ok({y,z}))out.push_back({y,z});
        }
        return out;
    }
};

// Cases 0-3 mean two crossed rims. Cases 4-7 mean concave O.
// In either case reflex is the first (or only) negative corner.
// Case 8 means convex O.
int reflex=-1;
bool crossed=false;
Z visits=0, leaves=0, live=0, angles=0, contacts=0;
int maxDepth=0;
constexpr int limit=54;
bool useAngle=true, useContact=true;
bool chart=false,localViews=false;
Z admitted=0;

// In chart mode the angle test stays off. Finish this branch only if
// the entire tip box enters the smaller domain in skew.md.
bool captured(Tip x,Tip y,Tip z,Tip t){
    if(max(-skew.l,skew.h)>Q/10||sq(U).h>=59*Q/100
        ||x.s.l<=-Q/5||x.s.h>=Q/5||z.h.l<=7*Q/10||z.s.l<=-Q/5||z.s.h>=Q/5)
        return false;
    for(int i=0;i<2;i++){
        Tip a=i?t:y,c=i?y:t;
        if(a.h.l>65*Q/100&&a.s.l>Q/5&&a.s.h<Q/2&&c.h.l> -Q/10&&c.h.h<Q/4&&c.s.h<-8*Q/10)
            return true;
    }
    return false;
}

bool contact(array<V,4> o,array<V,4> m,I u,I v){
    V P=o[1],Q0=o[3],E=m[0],F=m[1],G=m[2],H=m[3],d,e;
    if(!ratio(P,H,o[0],E,Q0,d)||!ratio(Q0,F,o[2],G,P,e))return false;
    if(crossed){
        V w={-u,-v,1};
        I r=dot(cross(d,E-o[0]),w),s=dot(cross(e,G-o[2]),w);
        return (r.l>0&&s.h<0)||(r.h<0&&s.l>0);
    }
    I height=reflex==1? -(e.y+v*e.z):d.y+v*d.z;
    I area=dot(cross(e,G-P),{-u,-v,1})+dot(cross(d,E-Q0),{-u,-v,1});
    return height.l>0&&area.l>0;
}

// A narrow corner with a small latitude change must satisfy
// cos(alpha) <= 1 - d^2/4. See collar.md for the other branch.
// Block every adjacent pair, allowing one uncertain reflex vertex.
bool blockPairs(array<V,4> m,I u,I v){
    V w={-u,-v,1};I s=rt(len(w));
    int narrow[4]={},sure[4]={},ref=-1;
    for(int i=0;i<4;i++){
        V p=m[(i+1)%4]-m[i],q=m[(i+3)%4]-m[i];
        I d2=len(p-q);
        I num=dot(cross(p,q),w);
        if(num.h<0){
            if(ref!=-1)return true;
            ref=i;
        }
        if(d2.l<=0||d2.h>=3*Q)continue;
        I den=1-half*d2-(dot(p,w)*dot(q,w))/sq(s);
        if(den.l<=0)continue;
        I x=den*s;
        I y=I(0,max(num.h,-num.l));
        I margin=x+2*(1-half*d2)*rt(sq(x)+sq(y))-rt(3)*y;
        I c=4-d2;
        if(margin.l>0 && (d2*(8-d2)*sq(x)-sq(c)*sq(y)).l>0){
            narrow[i]=1;sure[i]=num.l>=0;
        }
    }
    for(int i=0;i<4;i++){
        int j=(i+1)%4;
        if(ref!=-1&&((i!=ref&&narrow[i])||(j!=ref&&narrow[j])))continue;
        if(!sure[i]&&!sure[j]&&narrow[i]+narrow[j]<2)return false;
    }
    return true;
}

bool possible(Tip x,Tip y,Tip z,Tip t,int depth){
    if(chart&&captured(x,y,z,t)){admitted++;return false;}
    I a=D*U,b=D*VV,c=half*skew;
    array<V,4> o={V{a,0,c},V{0,b,-c},V{-a,0,c},V{0,-b,-c}};
    array<Tip,4> all={x,y,z,t};
    array<V,4> m;
    for(int i=0;i<4;i++){
        V p=vec(all[i]);
        m[i]={i==1||i==2?-p.x:p.x,i>=2?-p.y:p.y,p.z};
    }
    if(localViews)return localPossible(o,m,a,b,depth,useContact);
    I u=crossed?I(-10*Q,10*Q):I(-5*Q,5*Q),v=u;
    V tests[35];V side[4][4];
    int count=0;
    // orientation of 8 faces and inner circuit
    for(int i=0;i<4;i++){
        int k=(i+1)%4;
        for(int j=0;j<4;j++)side[i][j]=cross(o[k]-o[i],m[j]-o[i]);
        tests[count++]=side[i][i];
        tests[count++]=cross(o[k]-m[i],m[k]-m[i]);
    }
    V both=cross(m[2]-m[0],m[3]-m[1]);
    if(crossed)both.z=both.z+4*a*b;
    tests[count++]=both;
    for(int i=0;i<4;i++){
        int k=(i+1)%4;
        V n=cross(o[k]-o[i],o[(i+2)%4]-o[i]);
        if(crossed){
            if(k==reflex||i==reflex)tests[count++]={-n.x,-n.y,-n.z};
            else{
                tests[count++]=n;
                tests[count++]=side[i][k];
                tests[count++]=side[k][i];
            }
            continue;
        }
        if(i!=reflex&&k!=reflex){
            for(int j=0;j<4;j++)if(i!=j)tests[count++]=side[i][j];
        }
        else if(i==reflex)tests[count++]=side[i][k];
        else tests[count++]=side[i][(i+3)%4];
        if(k==reflex){
            tests[count++]={-n.x,-n.y,-n.z};
            for(auto pt:m)tests[count++]=cross(o[(i+2)%4]-o[i],pt-o[i]);
        }else tests[count++]=n;
    }
    assert(count<=30);
    // True means a view might survive. Retain both closed halves.
    auto verify=[&](auto&& self,I u,I v,int k)->bool{
        for(int n=0;n<5;n++){
            Z old=u.size()+v.size();
            for(int j=0;j<count;j++)if(!contract(tests[j],u,v))return false;
            if(crossed){
                if(((1+sq(u)+sq(v))*frac(1,100)).l>sq(2*a*b).h)return false;
                I twice=8*a*b-dot(both,{-u,-v,1});
                if(twice.h<0||sq(twice).h<((1+sq(u)+sq(v))*frac(4,25)).l)return false;
            }else if(((1+sq(u)+sq(v))*frac(1,25)).l>sq(2*a*b).h)return false;
            if(!crossed&&reflex>=0){
                for(int j=0;j<4;j++){
                    I a=u,b=v;
                    if(!contract(side[reflex][j],a,b)&&!contract(side[(reflex+3)%4][j],u,v))return false;
                }
            }
            if(u.size()+v.size()==old)break;
        }
        if(!crossed && reflex<0 && useAngle && blockPairs(m,u,v)){angles++;return false;}
        if(useContact && contact(o,m,u,v)){contacts++;return false;}
        if(k>0 && max(u.size(),v.size())>Q/2000){
            I& z=u.size()>=v.size()?u:v;
            Z h=z.h,mid=(z.l+z.h)/2;
            z.h=mid;
            if(self(self,u,v,k-1))return true;
            z=I(mid,h);
            return self(self,u,v,k-1);
        }
        return true;
    };
    return verify(verify,u,v,depth>=30?10:(depth>=18?5:0));
}
bool test(I A,I s,int depth){
    I g=rt(A*(1-A));
    if((2*g).h<=(crossed?Q/10:Q/5))return false;
    D=rt(1-sq(skew));U=rt(A);VV=rt(1-A);
    if((rad-sq(s)).h<0)return false;
    Tip x={s,rt(rad-sq(s))};
    Line f(0,x),j(1,x);
    if(min(f.d.h,j.d.h)<Q/64){
        bool flip=f.d.h<j.d.h;
        for(auto y:(flip?j:f).options(x.h)){
            Line r(!flip,y);
            for(auto z:r.options(x.h)){
                Line l(flip,z),n=flip?f:j;
                for(auto t:(l.r.l>n.r.l?l:n).options(x.h)){
                    if(!l.ok(t)||!n.ok(t))continue;
                    if(possible(x,flip?t:y,z,flip?y:t,depth))return true;
                }
            }
        }
        return false;
    }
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
    if(d>=limit){
        if(live>=32)exit(2);
        if(!live)printf("Unresolved scaled lower endpoints %lld %lld %lld\n",a.l,s.l,tilt.l);
        ++live;
        return;
    }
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
    // A skew band box. Test survives with angle pruning off.
    skew=frac(64101678,1000000000);
    I A=frac(555814803,1000000000),s=frac(84293243,1000000000);
    useAngle=false;
    assert(test(A,s,32));
    useAngle=true;
    assert(!test(A,s,32));
    skew=0;
    // Both crossed, pinched. An opposite pair of signed areas
    // must resolve in conflicting directions, even with uncertain view.
    crossed=true;
    skew=-half;
    for(int i:{0,2}){
        reflex=i;
        useContact=false;
        assert(test(frac(2,3),0,30));
        useContact=true;
        assert(!test(frac(2,3),0,30));
    }
    angles=contacts=0;
    puts("open band and both coincident-tip controls passed");
}

void replay(int id){
    assert(0<=id&&id<=8);
    visits=leaves=live=angles=contacts=maxDepth=0;
    crossed=id<4;
    reflex=id==8?-1:id%4;
    Z c=frac(crossed?95:90,100).h,h=frac(867,1000).h;
    run(I(Q/2,Q),I(-h,h),I(-c,c),0);
    printf("case %d shapes %lld leaves %lld unresolved %lld depth %d angles %lld contacts %lld\n",
           id,visits,leaves,live,maxDepth,angles,contacts);
    fflush(stdout);
    assert(!live&&visits==2*leaves-1);
}

int main(int argc,char**argv){
    controls();
    if(argc>=2&&!strcmp(argv[1],"local")){
        assert(argc==2||argc==3);
        const int ends[]={500,590,710,800,1000};
        localViews=crossed=true; // use the wider area and shape ranges
        useAngle=false;
        // Both singular limits survive without the divided tests.
        for(int i=0;i<2;i++){
            skew=i?I(0):-half;
            I a=i?rad:frac(2,3),s=i?-rt(frac(1,12)):I(0);
            useContact=false;
            assert(test(a,s,30));
            useContact=true;
            assert(!test(a,s,30));
        }
        skew=0;
        assert(test(half,frac(-1,50),30));
        chart=true;
        int first=0,last=3;
        if(argc==3){
            assert(strlen(argv[2])==1);
            first=last=argv[2][0]-'0';
            assert(first>=0&&first<=3);
        }
        for(int i=first;i<=last;i++){
            visits=leaves=live=maxDepth=admitted=0;
            fill(begin(contactCount),end(contactCount),0);
            Z h=frac(867,1000).h,c=frac(95,100).h;
            run(I(frac(ends[i],1000).l,frac(ends[i+1],1000).h),I(-h,h),I(-c,c),0);
            printf("local %d visits %lld leaves %lld depth %d unresolved %lld admitted %lld contacts %lld %lld %lld\n",
                   i,visits,leaves,maxDepth,live,admitted,contactCount[0],contactCount[1],contactCount[2]);
            fflush(stdout);
            assert(!live&&visits==2*leaves-1);
        }
        return 0;
    }
    if(argc==2&&!strcmp(argv[1],"chart")){
        chart=true;
        useAngle=false;
        replay(8);
        printf("admitted branch boxes %lld\n",admitted);
        assert(admitted>0&&angles==0);
        return 0;
    }
    if(argc==1)for(int i=0;i<=8;i++)replay(i);
    for(int i=1;i<argc;i++){
        if(!strcmp(argv[i],"controls"))continue;
        assert(strlen(argv[i])==1);
        replay(argv[i][0]-'0');
    }
}
