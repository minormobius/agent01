// Necessary tests for independent coherent local views. Included by collar.cpp.
#pragma once
#include "band.hpp"

Z contactCount[3]={};
bool localContact(array<V,4> o,array<V,4> m,I u,I v){
    I pad=slopeError(u,v);
    for(int i=0;i<2;i++){
        V R=o[i],P=o[i+1],S=o[i+2],Q0=o[(i+3)%4],E=m[i],F=m[i+1],G=m[i+2],H=m[(i+3)%4],d,e;
        if(!ratio(P,H,R,E,Q0,d)||!ratio(Q0,F,S,G,P,e))continue;
        V w={-u+pad,-v+pad,1};
        // y-p=lambda*t. At r the fan reads p,z,y,a.
        // At z it reads y,r,p,b. Each fan chooses its own view.
        for(int j=0;j<2;j++){
            V r=j?S:R,p=j?Q0:P,z=j?G:E,y=j?F:H,t=j?e:d;
            V a=j?P:Q0,b=j?H:F;
            if(dot(cross(p-r,a-r),w).l>0){
                if(dot(cross(r-z,b-z),w).h<0){
                    I f1=dot(cross(p-r,t),w),f2=dot(cross(b-z,t),w);
                    if((f1.l>0&&f2.h<0)||(f2.l>0&&f1.h<0)){++contactCount[0];return true;}
                }
                if(dot(cross(y-z,b-z),w).l<=0)continue;
                I a1=dot(cross(p-r,t),w),a2=dot(cross(p-z,t),w);
                if((a1.l>0&&a2.l>0)||(a1.h<0&&a2.h<0)){++contactCount[1];return true;}
            }
        }
        I r=dot(cross(d,E-R),w),s=dot(cross(e,G-S),w);
        if((r.l>0&&s.h<0)||(r.h<0&&s.l>0)){++contactCount[2];return true;}
    }
    return false;
}

// Only the reference area tests are shared. For every face separately,
// propagate its sign back through an enlarged box. The two side tests
// on a short fan are imposed together in that fan's own view.
bool localPossible(const array<V,4>& o,const array<V,4>& m,I a,I b,int depth,bool useContact){
    I u(-10*Q,10*Q),v=u;
    V both=cross(m[2]-m[0],m[3]-m[1]);
    both.z=both.z+4*a*b;
    V faces[8],turn[8],side[8][2];
    for(int i=0;i<4;i++){
        int k=(i+1)%4,j=(i+3)%4;
        faces[i]=cross(o[k]-o[i],m[i]-o[i]);
        faces[i+4]=cross(o[k]-m[i],m[k]-m[i]);
        // O fan order o[k],m[i],m[j],o[j]. M fan order m[j],o[i],o[k],m[k]
        turn[i]=cross(o[k]-o[i],o[j]-o[i]);
        side[i][0]=cross(o[k]-o[i],m[j]-o[i]);
        side[i][1]=cross(m[i]-o[i],o[j]-o[i]);
        turn[i+4]=cross(m[j]-m[i],m[k]-m[i]);
        side[i+4][0]=cross(m[j]-m[i],o[k]-m[i]);
        side[i+4][1]=cross(o[i]-m[i],m[k]-m[i]);
    }
    auto verify=[&](auto&& self,I u,I v,int k)->bool{
        for(int n=0;n<5;n++){
            Z old=u.size()+v.size();
            if(!contract(both,u,v))return false;
            if(((1+sq(u)+sq(v))*frac(1,100)).l>sq(2*a*b).h)return false;
            I twice=8*a*b-dot(both,{-u,-v,1});
            if(twice.h<0||sq(twice).h<((1+sq(u)+sq(v))*frac(4,25)).l)return false;
            I pad=slopeError(u,v),U=u+pad,Vv=v+pad;
            for(auto f:faces){
                if(!contract(f,U,Vv))return false;
                if(!u.trim(U+pad)||!v.trim(Vv+pad))return false;
                U=u+pad;Vv=v+pad;
            }
            for(int i=0;i<8;i++){
                if(dot(turn[i],{-U,-Vv,1}).l>0){
                    if(!contract(side[i][0],U,Vv)||!contract(side[i][1],U,Vv))return false;
                    if(!u.trim(U+pad)||!v.trim(Vv+pad))return false;
                    U=u+pad;Vv=v+pad;
                }
            }
            if(u.size()+v.size()==old)break;
        }
        if(useContact&&localContact(o,m,u,v))return false;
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
