// All four bridge circles at 310 and 311 are free.
#define SEVEN_PRICE_LIBRARY
#include "long_straight_price569.cpp"
namespace hinge {
int cells[2];
long long cost[2];
int wedges;
vector<Case> fan[3][3];
void use(int i){
    for(int k=0;k<3;k++)price::rows[k]=fan[i][k];
    if(i==0){price::a={310,530,204};price::b={310,426,203};}
    if(i==1){price::a={311,531,204};price::b={311,532,205};}
    if(i==2){price::a={313,415,206};price::b={313,534,207};}
}
// The two consecutive cones WA and AB separate F from D along
// F--C--D. See the piecewise linear sign argument in the note.
bool crosses(V b,V c){
    V w=p[204]-p[310],a=p[530]-p[310],d=p[619]-p[310],f=p[426]-p[310];
    V u=p[310]-p[203],v=p[204]-p[203];
    B x=-(B(3)*B(10000).inv());
    // Positive multiple of F-W, using the exact old turn at 426.
    V diff=(u-v*2)*(-x)-u.cross(v)*2;
    V n=w-a*half,r=a-w*half,s=a-b*half;
    return n.dot(b).h<0 && n.dot(f).l>0 &&
      det(w,a,d).h<0 && det(a,b,d).h<0 &&
      det(w,a,diff).l>0 && det(w,c,diff).l>0 &&
      r.dot(c).l>0 && r.dot(d).l>0 &&
      s.dot(f).l>0 && s.dot(c).l>0 && s.dot(d).l>0;
}
int tries;
bool block(Arc x,Arc y,int depth){
    if(++tries>20000)return false;
    V b=tip(617,price::a,x);
    if(price::cache.hit(price::rows[0]))return true;
    V c=tip(618,price::b,y);
    if(price::cache.hit(price::rows[1]))return true;
    for(int sign:{1,-1}){
        int ok=root(619,310,b,c,sign);
        if(ok<0)return true;
        if(ok&&price::cache.hit(price::rows[2]))continue;
        if(ok&&crosses(b,c)){
            ++wedges;
            continue;
        }
        if(!depth)return false;
        if(width(x)>width(y))
            return block(child(x,false),y,depth-1)&&block(child(x,true),y,depth-1);
        return block(x,child(y,false),depth-1)&&block(x,child(y,true),depth-1);
    }
    return true;
}
long long wedge_count;

void solve(Arc x,int depth){
    use(0);
    tries=wedges=0;
    bool ok=true;
    for(int s:{-1,1})for(Arc y:{Arc{s,-S,0},Arc{s,0,S}})
        if(ok&&!block(x,y,25))ok=false;
    if(ok){
        ++cells[0];
        cost[0]+=tries;
        wedge_count+=wedges;
        return;
    }
    // 610 is a local name for the same 725 over this entire x band.
    use(1);
    tip(610,{310,530,204},x);
    if(price::complete_cover()){
        ++cells[1];
        cost[1]+=price::visits;
        return;
    }
    assert(depth>0);
    for(bool high:{false,true})solve(child(x,high),depth-1);
}

void run(){
    int prec;
    cin>>prec;
    assert(cin&&prec==bits);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z lo,hi;
        cin>>lo>>hi;
        assert(cin);
        *v=B(lo,hi);
    }
    for(auto &star:fan)for(auto &g:star)read_rows(g);
    vector<Case> control[3];
    for(auto &g:control)read_rows(g);
    cin>>ws;
    assert(cin.eof());
    price::cache.setup();

    // The earlier fit has 311 with the original 725. Removing the
    // central triangle from the 313 rows must also break that cover.
    use(1);
    assert(!price::complete_cover());
    use(2);
    for(int i=0;i<3;i++)price::rows[i]=control[i];
    assert(!price::complete_cover());
    use(2);
    assert(price::complete_cover());
    cout<<"313 "<<price::visits<<endl;

    for(int d:{-1,1})for(int i=-128;i<128;i++)
        solve({d,i*(S/128),(i+1)*(S/128)},6);
    assert(cells[0]&&cells[1]&&wedge_count);
    for(int i:{0,1})cout<<310+i<<" "<<cells[i]<<" "<<cost[i]<<endl;
    cout<<"hinge "<<wedge_count<<endl;
}
}
int main(){hinge::run();}
