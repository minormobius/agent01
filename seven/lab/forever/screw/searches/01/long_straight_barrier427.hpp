#pragma once
// Compose two turns before taking the determinant for edge 376--427.
// Midpoint evaluation must use the unconstrained ray formula, since
// box midpoints need not be unit placements.
Arc wingTurn;
V middle(V a){return {mid(a.x),mid(a.y),mid(a.z)};}
V turn(V a,V b,V j,B z){
    V u=b-a,v=j-a;
    return a+u*half-((v-u*half)*(B(1)-z.sq())+u.cross(v)*(z*2))*(B(1)+z.sq()).inv();
}
struct Partials{V o,i,j;B t;};
Partials pull(V g,V a,V b,V j,B z){
    V u=b-a,v=j-a;
    B r=(B(1)+z.sq()).inv(),c=(z.sq()-B(1))*r,s=-z*B(2)*r;
    V iBar=g*((B(1)-c)*half)+v.cross(g)*s;
    V jBar=g*c+g.cross(u)*s;
    B tBar=g.dot((v-u*half)*(z*B(4))+u.cross(v)*((z.sq()-B(1))*B(2)))*r*r;
    return {g-iBar-jBar,iBar,jBar,tBar};
}
int sharpen(Arc x){
    assert(wingTurn.d==-1&&x.d==-1);
    B y(wingTurn.l,wingTurn.h),t(x.l,x.h);
    V o=p[109],u=p[233],v=p[110],a=p[376],b=p[427];
    V c=turn(middle(o),middle(u),middle(v),mid(y));
    V w=turn(middle(u),c,middle(o),mid(t));
    B q=det(middle(b)-middle(a),c-middle(a),w-middle(a));
    c=turn(o,u,v,y);
    w=turn(u,c,o,t);
    V db=(c-a).cross(w-a),dc=(w-a).cross(b-a),dw=(b-a).cross(c-a);
    auto f=pull(dw,u,c,o,t);
    auto h=pull(dc+f.i,o,u,v,y);
    B change=db.dot(b-middle(b))-(db+dc+dw).dot(a-middle(a))
          +(h.o+f.j).dot(o-middle(o))+(h.i+f.o).dot(u-middle(u))
          +h.j.dot(v-middle(v))+h.t*(y-mid(y))+f.t*(t-mid(t));
    return (q+change).sign();
}
int barrierCuts;
bool barrier(Arc x){
    if(x.d!=-1||x.l< -7*S/10||x.h> -S/2)return false;
    // 376--427 against triangle 233,386,617. The fourth test uses
    // [376,427,617,233]. The remaining sign uses the chain rule.
    V a=p[376],b=p[427],u=p[233],c=p[386],w=p[617];
    if(det(c-u,w-u,a-u).sign()!=-1||det(c-u,b-u,w-u).sign()!=-1
       ||det(b-a,u-a,c-a).sign()!=1||det(b-a,w-a,u-a).sign()!=1)return false;
    if(sharpen(x)!=1)return false;
    ++barrierCuts;
    return true;
}
