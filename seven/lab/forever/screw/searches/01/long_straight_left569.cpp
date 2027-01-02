// Use the other end of the last run. Order 566,567,346,405.
#define SEVEN_ENDS_LIBRARY
#include "long_straight_five426.cpp"

constexpr Z step=S/128;
int refined, narrow_calls, narrow_inputs;

// Extra old-only test for the lower end of the near interval.
bool possible(Arc x,Arc y,int depth){
    ++narrow_calls;
    turn(t,{c,r,q},x);
    if(cache.hit(contacts[0]) || !survive(y))return false;
    if(depth==0)return true;
    for(bool i:{false,true})for(bool j:{false,true})
        if(possible(child(x,i),child(y,j),depth-1))return true;
    return false;
}

void sweep(Arc x,Arc y){
    ++products;
    int mask=survive(y);
    if(!mask)return;
    if(width(y)>step){
        for(bool h:{false,true})sweep(x,child(y,h));
        return;
    }
    assert(width(x)==step && width(y)==step && !(x.l%step) && !(y.l%step));
    bool middle=-79*step<=x.l && x.h<=-18*step;
    bool end=x.l==-99*step && y.d==1 && -107*step<=y.l && y.h<=-98*step;
    if(x.d==-1 && (middle || end) && mask==2){
        // Ambiguous cells with the opposite 346 sign. Check all four
        // subcells, including the first-face test on the narrower x.
        ++refined;
        for(bool h:{false,true}){
            turn(t,{c,r,q},child(x,h));
            if(cache.hit(contacts[0]))continue;
            for(bool high:{false,true})assert(survive(child(y,high))==0);
        }
        turn(t,{c,r,q},x);
        return;
    }
    if(x.d==-1 && -18*step<=x.l && x.h<=-8*step){
        ++narrow_inputs;
        for(bool i:{false,true})for(bool j:{false,true})
            assert(!possible(child(x,i),child(y,j),2));
        turn(t,{c,r,q},x);
        return;
    }
    ++retained;
    cout<<x.d<<" "<<x.l/step<<" "<<y.d<<" "<<y.l/step<<" "<<mask<<"\n";
}

void start(Arc x){
    turn(t,{c,r,q},x);
    if(cache.hit(contacts[0]))return;
    if(width(x)>step){
        for(bool h:{false,true})start(child(x,h));
        return;
    }
    for(int s:{1,-1})for(Arc y:{Arc{s,-S,0},Arc{s,0,S}})sweep(x,y);
}

// Second pass for selected cells. Keep the new tips completely free.
long long fan_cost;
int leaves_ok, splits;

bool blocked(Arc x,Arc y,int sign){
    turn(566,{175,345,176},x);
    V u=turn(567,{175,566,345},y);
    int ok=root(346,175,u,p[171]-p[175],sign);
    if(ok<0)return true;
    if(!ok)return false;
    for(int m=0;m<3;m++)p[346]=refine(p[346],p[175],p[567],p[171],B(1));
    vector<Arc> left,right;
    for(int s:{-1,1})for(Arc z:{Arc{s,0,S},Arc{s,-S,0}}){
        screen(0,z,left);
        screen(1,z,right);
    }
    visits=0;
    for(Arc u:left)for(Arc v:right)
        for(int s:{-1,1})for(Arc z:{Arc{s,-S,0},Arc{s,0,S}})
            if(!cover(u,v,z,38))return false;
    fan_cost+=visits;
    return true;
}

void test(Arc x,Arc y,int sign,int depth){
    if(blocked(x,y,sign)){
        ++leaves_ok;
        return;
    }
    assert(depth>0);
    ++splits;
    for(bool hi:{false,true})for(bool other:{false,true})
        test(child(x,hi),child(y,other),sign,depth-1);
}

int main(int argc,char**argv){
    c=175; a=346; b=405; t=566; d=567; J=171; L=347; r=345; q=176;
    int prec;
    cin>>prec;
    assert(cin && prec==bits);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z lo,hi;
        cin>>lo>>hi;
        assert(cin);
        *v=B(lo,hi);
    }
    if(argc>1){
        assert(argc==2 && string(argv[1])=="--fan");
        cin>>t>>j>>k>>c;
        assert(cin && t==569 && j==345 && k==568 && c==176);
        for(auto &group:rows)read_rows(group);
        cache.setup();
        int n;
        cin>>n;
        assert(cin && n>0 && n<=4000);
        for(int z=0;z<n;z++){
            int i,s,w,bit;
            cin>>i>>s>>w>>bit;
            assert(cin && (s==1 || s==-1));
            assert((-99<=i && i<-79) || (-8<=i && i<=-6 && s==1 && w<0)
                   || (-8<=i && i<10 && s==1 && 17<=w && w<64 && bit==1));
            assert(-128<=w && w<128 && (bit==1 || bit==2));
            test({-1,i*step,(i+1)*step},{s,w*step,(w+1)*step},bit==1?1:-1,3);
        }
        cin>>ws;
        assert(cin.eof() && leaves_ok==n+3*splits);
        cout<<n<<" "<<splits<<" "<<leaves_ok<<" "<<fan_cost<<endl;
        return 0;
    }
    for(auto &group:contacts)read_rows(group);
    cin>>ws;
    assert(cin.eof());
    cache.setup();
    for(int s:{1,-1})for(Arc x:{Arc{s,-S,0},Arc{s,0,S}})start(x);
    cout<<products<<" "<<refined<<" "<<narrow_inputs<<" "<<narrow_calls<<" "<<retained<<endl;
}
