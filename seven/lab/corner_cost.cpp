// Stress test of the cost bounds in corner_box.cpp, table and direct, against the rule written out in long double.
//   g++ (flags as in corner_box.cpp) -o corner_cost corner_cost.cpp;  RULE=<rule file> ./corner_cost <seconds> <seed>     last line COSTS OK or COSTS BAD
// For random ranges of height, speed and fold, from 1e-15 wide up, the bound must not exceed the true payment at any point inside, ends included.
#define main corner_program_main
#include "corner_box.cpp"
#undef main
typedef long double L;
static L pay(L t,L g,L th){ const L m=min((L)1,g); L tt=t/m,s=tt<0?-1:1; tt=fabsl(tt); auto T=[&](L k){return tanhl(k*logl(g));}; auto Z=[&](L k){return 1/coshl(k*logl(g));}; const L z=fabsl(t)/sqrtl(g),t2=tt*tt;
    const L P=1+A[6]*T(.5L)+A[10]*T(1)+A[14]*T(3)+tt*(A[27]*T(.25L)+A[29]*T(1)+A[31]*T(3))+t2*(A[28]*T(.25L)+A[30]*T(1)+A[32]*T(3));
    L Q=(tt*(A[36]+A[37]*Z(1)+A[38]*Z(.25L))+t2*(A[39]+A[40]*Z(1)+A[41]*Z(.25L)))/acosl(-1.L)-A[4]*tt-A[5]*t2*tt; const L e[4]={1,19/12.L,2.5L,4}; for(int k=0;k<4;k++)Q-=A[k]*powl(z,e[k]);
    const L v=P+s*th*Q; return v>0?v*powl(m,(L)S):v; }
int main(int c,char**v){ S=.25; const D secs=atof(v[1]); FILE*f=fopen(getenv("RULE"),"r"); int k;D x; if(!f)return 1; while(fscanf(f,"%d %lf",&k,&x)==2)A[k]=x; fclose(f); init(); fine(); mt19937_64 g(atoi(v[2])); uniform_real_distribution<D> U(0,1); auto sc_=[&](D a,D b){return pow(10,a+(b-a)*U(g));}; auto t0=chrono::steady_clock::now(); long n=0,m=0,bad=0; L gap=1e9,wide=0; long nw=0;
    while(chrono::duration<D>(chrono::steady_clock::now()-t0).count()<secs)for(int r=0;r<2000;r++){
        D g0=U(g)<.3?1+(U(g)<.5?-1:1)*sc_(-14,-1):sc_(-8,8),g1=g0*(1+(U(g)<.1?0:sc_(-15,-2))),cap=min(1.,g1),ta=cap*(U(g)<.2?0:U(g)<.3?1-sc_(-15,-1):U(g)),tb=min(cap,ta+(U(g)<.1?0:sc_(-15,-2)));
        D l=U(g)<.3?(U(g)<.5?-1:1)*(PI-sc_(-15,-1)):PI*(2*U(g)-1),u=min(PI,l+(U(g)<.1?0:sc_(-15,-2))); const D b=direct(ta,tb,g0,g1,l,u); if(b>1e8){ if(ta<=min(1.,g1)*(1-1e-9)&&ta<=min(1.,g1)){bad++;printf("BAD dropped\n");} continue; } n++;
        // the tables, over every fine cell that meets [g0,g1]
        float w=1e9; for(int i=0;i<R;i++)if(rc[i].g1>=g0&&rc[i].g0<=g1)for(int s=0;s<SUB;s++)if(sg1[i][s]>=g0&&sg0[i][s]<=g1){float p=1e9,q=1e9; least(i,s,ta,tb,(float)l-1e-6f,(float)u+1e-6f,p,q,g0,g1); float y=min(p,q)-4e-6f; if(y>1e8)continue; y=y>=0?gF[i*SUB+s]*y:y; w=min(w,y);}
        for(int q=0;q<12;q++){ auto pk=[&](int d,D a,D b){return q<8?((q>>d)&1?b:a):a+(b-a)*U(g);}; const D G=pk(0,g0,g1),t=min(pk(1,ta,tb),min((D)1,G)),th=pk(2,l,u); if(t<ta)continue; m++; const L y=pay(t,G,th); if(b>y||w>y){ if(bad++<20)printf("BAD t %.17g g %.17g th %.17g: true %.12Lg direct %.12g table %.9g\n",t,G,th,y,b,w); } gap=min(gap,y-(L)b); } if(g1<g0*1.0001&&tb-ta<1e-5*cap&&u-l<1e-5){wide+=b-w;nw++;} }
    printf("%ld ranges, %ld points: %ld bad; least room of the direct bound %.2Le; on narrow ranges it is %.4Lf better than the tables\nCOSTS %s\n",n,m,bad,gap,nw?wide/nw:0,bad||m<100000?"BAD":"OK"); return bad||m<100000; }
