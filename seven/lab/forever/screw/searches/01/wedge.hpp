// A local force test on T D P A, for a strip in order B S C T D P A R B.
// Included by skew.cpp. The last B is needed for the last face normal.
#pragma once
I det3(V a,V b,V c){return dot(cross(a,b),c);}
bool expand(V x,V a,V b,V c,V& out){
    I w=det3(a,b,c);
    if(small(w))return false;
    out={part(det3(x,b,c),w),part(det3(a,x,c),w),part(det3(a,b,x),w)};
    return true;
}
int wedge(V C,V T,V D,V P,V A,V R,V B,int sign){
    // The other end uses reversed order, hence negated crosses.
    V c=C-D,t=T-D,p=P-D,a=A-D,z=A-P;
    V n=sign*cross(c,t),l=sign*cross(t,p),k=sign*cross(p,a);
    V h=sign*cross(R-P,z),j=sign*cross(R-A,B-A);
    V u,v,y,r;
    if(!expand(p,t,n,l,u)||!expand(t,p,k,h,v)||
       !expand(z,p,k,h,y)||!expand(z,a,k,j,r))return -22;
    if(!pos(-u.y)||!pos(-u.z)||!pos(r.y)||!pos(r.z))return -23;
    if(!pos(len(A-C)-d(670))||!pos(d(900)-len(A-C)))return -24;
    // Pick a strictly positive multiplier of the PA bar equation.
    if(!pos(-y.y))return -25;
    I mm=part(v.y,-y.y);
    Z pick=max(Z(0),mm.h)+Q/100000;
    I m(pick,pick);
    if(!pos(-v.y-m*y.y)||!pos(-v.z-m*y.z))return -25;
    V g=(v.x+m*y.x-1)*p-half*t-(m*r.x)*a;
    I den=det3(n,l,g);
    if(!pos(den)&&!pos(-den))return -26;
    // Positive multiples of the columns of the inverse row matrix.
    for(V b:{cross(l,g),cross(g,n),cross(n,l)}){
        if(den.h<0)b=(-1)*b;
        if(!pos(dot(k,b))||!pos(sign*dot(cross(p,c),b)))return -27;
        if(!pos(-dot(c,b))||!pos(dot(a,b)))return -28;
        if(!pos(-d(350)*dot(t,b)-sym(dot(cross(a,c),b))))return -29;
    }
    return 16;
}
