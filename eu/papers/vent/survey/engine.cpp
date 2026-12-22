// Europa 976. A single clonal founder on a fluted, through-flow chimney.
// Compiled both for the sweep and the interactive replay. No platform RNG or I/O here.
#ifdef __wasm__
extern "C" __attribute__((import_module("env"),import_name("log"))) double log(double);
#else
#include <cmath>
using std::log;
#endif
using U=unsigned int;
constexpr int M=1008,N=42, H=24;
constexpr double timeStep=21600, dt=.25, mg=0.1000869, o2mg=.031998;
struct Site { double r,area,exposure; int n,d[8]; };
struct Pair { double omega,x; };
#include "grid.h"
static inline double min(double x,double y){return x<y?x:y;}
static inline double max(double x,double y){return x>y?x:y;}
static inline double absval(double x){return x<0?-x:x;}
static inline double clip(double x){return max(0,min(1,x));}
static inline double draw(U seed,U id,U tick=0,U channel=0){
    U n=seed^((id+1)*0x9e3779b1u)^((tick+11)*0x21f0aaadu)^((channel+31)*0x735a2d97u);
    n=(n^(n>>16))*0x7feb352du; n=(n^(n>>15))*0x846ca68bu;
    return (n^(n>>16))/4294967296.;
}
static inline Pair mineral(int ca,double T,double net){
    int i=0;
    while(i<11&&temperatures[i+1]<T)++i;
    double y=clip((T-temperatures[i])/(temperatures[i+1]-temperatures[i]));
    int k=int(min(29,max(0,net/10)));
    double x=clip(net/10-k);
    auto a=table[ca-1][i]+k,b=table[ca-1][i+1]+k;
    double w=(1-y)*((1-x)*a[0].omega+x*a[1].omega)+y*((1-x)*b[0].omega+x*b[1].omega);
    double e=(1-y)*((1-x)*a[0].x+x*a[1].x)+y*((1-x)*b[0].x+x*b[1].x);
    return {w,w>=1?max(0,e):min(0,e)};
}
struct Input {
    double seed,patch,hot,flow,ca,eff,leak,anchor,bore,k,feed,rate,pore,route,recover,cost,days,feedback,founder;
};
struct Output {
    double live,peak,peakDay,firstBud,day10,day20,day40,lateMean,births,deaths,carbonMg,calciteMg,
        oxygenMgDay,oxygenMg,heatW,outlet,waterGps,bypass,diverted,founderT,founderOmega,founderNet,
        meanT,hotFraction,meanStone,carbonErr,oxygenErr,mineralErr,dicErr,calciumErr,alkErr,energyErr,waterErr;
};
struct Point {
    double carbon,stone,stress,T,omega,mm,oxygen,ratio;
};
struct Bid { int parent; double priority; };
struct State {
#ifdef VENT_DESCENT
    Occupants occupants;
#endif
    Input p; Output result;
    Point v[M];
    double base[M],res[M],g[M],cold[M],access[M],weight[M],mass[M],shade[M],perMM[M],blocked[M];
    double lastT[M],net[M],damage[M],rock[M];
    bool occupied[M];
    Bid winner[M];
    double totalFeed,carbonIn,loss,oxygenUse,oxygenMade,mineralSum,dic,calcium,alk,integrated,hotHeat,energyErr,waterErr;
    int t,live;
    void init(Input par){
        p=par;t=0;result={};
        carbonIn=loss=oxygenUse=oxygenMade=mineralSum=dic=calcium=alk=integrated=hotHeat=energyErr=waterErr=totalFeed=0;
        result.births=result.peak=live=(int)p.founder;
        for(int i=0;i<M;i++){
            v[i]={};lastT[i]=0;
            if(i==p.patch-1&&live)v[i].carbon=5;
            auto &s=S[i];
            double conductivity=(1.12+.58*draw(p.seed,i))*p.k;
            res[i]=s.r*log(s.r/p.bore)/conductivity;
            base[i]=__builtin_sqrt(p.flow/.84)*(.85+.22*s.exposure+.24*draw(p.seed,i,0,12));
            mass[i]=s.area*1e-6*timeStep;
            perMM[i]=100.0869/(2710*s.area);
            totalFeed+=.094*mass[i]*base[i];
        }
    }
    // Divert only unused incoming feed. No recirculation of effluent.
    // Donors retain the unblocked share. Blocked water traverses at most one edge.
    void distribute(){
        const int strategy=int(p.route);
        const double recovery=strategy?p.recover:0;
        double lost=0,carried=0;
        for(int i=0;i<M;i++){
            const auto &c=v[i];
            occupied[i]=c.carbon>0;
            shade[i]=clip(c.carbon/10);
            if(strategy==3||strategy==6)weight[i]=occupied[i]?6:1;
            if(strategy==4)weight[i]=occupied[i]?1:6;
            if(strategy==5)weight[i]=1+5*clip((lastT[i]-34)/20);
            winner[i].parent=-1;
        }
        for(int i=0;i<M;i++){
            auto &s=S[i]; auto &c=v[i];
            double canopy=0;
            if(p.feedback)for(int j=0;j<s.n;j++)canopy+=shade[s.d[j]];
            c.mm=c.stone*perMM[i];
            const double d=p.feedback?c.mm:0;
            // pore=0 disables extra mineral obstruction for the legacy check.
            const double open=(1-.32*canopy/8)*(p.pore>0?1-.82*d/(p.pore+d):1);
            access[i]=base[i]*open;
            const double excess=mass[i]*(base[i]-access[i]);
            lost+=excess*(1-recovery);
            blocked[i]=recovery*excess;
            g[i]=1000/(res[i]+d/.52)*(1+.28*d/(d+.09));
        }
        if(recovery>0)for(int i=0;i<M;i++){
            const double budget=blocked[i];
            if(budget<=0)continue;
            if(strategy==1||strategy==7){
                // Diagnostic 7 isolates local thermal gating without a neighbor transfer.
                double keep=strategy==7?clip((lastT[i]-30)/13):1;
                access[i]+=budget*keep/mass[i];lost+=budget*(1-keep);continue;
            }
            carried+=budget;
            auto &s=S[i];
            if(strategy==2||strategy==8){
                const double parcel=budget/s.n;
                for(int j=0;j<s.n;j++){
                    int d=s.d[j];double keep=strategy==8?clip((lastT[d]-30)/13):1;
                    lost+=parcel*(1-keep);carried-=parcel*(1-keep);
                    access[d]+=parcel*keep/mass[d];
                }
            } else {
                double w=0;
                for(int j=0;j<s.n;j++)w+=weight[s.d[j]];
                const double unit=budget/w;
                for(int j=0;j<s.n;j++){
                    const int d=s.d[j];
                    double parcel=unit*weight[d];
                    // Seventh treatment. A local temperature valve can reject a delivery.
                    // Observe only the previous tick. A cold start is closed.
                    if(strategy==6){
#ifdef VENT_DESCENT
                        const double reject=parcel*occupants.rejection(d,lastT[d]);
#else
                        const double reject=parcel*(1-clip((lastT[d]-30)/13));
#endif
                        lost+=reject;carried-=reject;parcel-=reject;
                    }
                    access[d]+=parcel/mass[d];
                }
            }
        }
        result.bypass=.094*lost/totalFeed;result.diverted=.094*carried/totalFeed;
    }
    void fields(bool record){
        distribute();
        const double cap=4.0*p.feed; // g/s times 4 J/(g K), 0 = thermostat test
        double Tin=p.hot,workIn=0,water=0,stone=0,C=0,fixed=0,resp=0,scav=0,exported=0,
               Tsum=0,hotCount=0,sumD=0,qsum=0,coldSum=0,xsum=0,dc=0,ca=0,ta=0;
        const double srcTA=TA[int(p.ca)-1];
        for(int row=0;row<H;row++){
            double UA=0,removed=0;
            const int start=row*N,end=start+N;
            for(int i=start;i<end;i++){
                cold[i]=115+235*access[i]+3900*(.094*access[i]);
                UA+=mass[i]/timeStep*g[i]*cold[i]/(cold[i]+g[i]);
            }
            // Midpoint exchange through this ring. Debit the exact wall flux, including work.
            const double Th=cap?4+(Tin-4)/(1+.5*UA/cap):p.hot;
            for(int i=start;i<end;i++){
                auto &c=v[i];
                const double J=.094*access[i],kg=mass[i]*J;
                c.ratio=access[i]/base[i];
                const double T0=4+g[i]*(Th-4)/(cold[i]+g[i]);
                double T=T0,f=0,respired=0,sink=0,work=0;
                if(occupied[i]){
                    const double tissue=clip(c.carbon/6);
                    for(int j=0;j<=5;j++){
#ifdef VENT_DESCENT
                        const double window=occupants.performance(i,T);
#else
                        const double window=clip((T-9)/22)*clip((71-T)/19);
#endif
                        work=min(g[i]*(Th-T)*(1-277.15/(T+273.15))*p.eff/100*window*tissue,300*.48*J);
                        if(j<5)T=T0-work/(cold[i]+g[i]);
                    }
                    f=work*mass[i]/.48;
#ifdef VENT_DESCENT
                    const double demand=(.36+.099*c.carbon+.03*max(0,T-52-occupants.offset(i)))*dt*occupants.bill(i);
#else
                    const double demand=(.36+.099*c.carbon+.03*max(0,T-52))*dt*(1+p.cost);
#endif
                    sink=min(f,2*p.leak*kg);respired=min(f-sink,demand);
                    damage[i]=dt*(respired<demand?1-respired/demand:-.55);
                    C+=c.carbon;Tsum+=T;hotCount+=T>52;sumD+=c.mm;
                }
                const double q=g[i]*(Th-T)*mass[i];
                removed+=q;
                coldSum+=cold[i]*(T-4)*mass[i];workIn+=work*mass[i];
                if(record)lastT[i]=T;
                 c.T=T;net[i]=f-respired;c.oxygen=(f-sink-respired)*4;
                const Pair chemistry=mineral(p.ca,T,net[i]/kg);
                c.omega=chemistry.omega;
#ifdef VENT_DESCENT
                const double transfer=kg*chemistry.x*(c.omega>1?(occupied[i]?.23*occupants.coat(i):.035):.16)*p.rate;
#else
                const double transfer=kg*chemistry.x*(c.omega>1?(occupied[i]?.23:.035):.16)*p.rate;
#endif
                rock[i]=max(-c.stone,transfer);
#ifdef VENT_DESCENT
                if(record&&occupied[i])occupants.account(i,c.T,c.oxygen*dt,rock[i]);
#endif
                stone+=c.stone;xsum+=rock[i];
                dc+=1000*kg-net[i]-rock[i];ca+=1000*p.ca*kg-rock[i];ta+=srcTA*kg-2*rock[i];
                water+=kg;fixed+=f;resp+=respired;scav+=sink;exported+=f-sink-respired;
            }
            qsum+=removed;
            if(cap)Tin-=removed/(timeStep*cap);
            if(Tin<4-1e-8)__builtin_trap();
        }
        const double W=qsum/timeStep;
        double err=absval(qsum-coldSum-workIn)/max(1,qsum);
        if(cap)err=max(err,absval((p.hot-Tin)*cap-W)/max(1,W));
        err=max(err,absval(workIn-.48*fixed)/max(1,workIn));
        energyErr=max(err,energyErr);
        waterErr=max(waterErr,absval(water/totalFeed+result.bypass-1));
        int origin=int(p.patch)-1;
        if(!t){
            result.founderT=v[origin].T;result.founderOmega=v[origin].omega;
            result.founderNet=net[origin]*4;
        }
        result.live=live;result.carbonMg=C*.012011;result.calciteMg=stone*mg;
        result.oxygenMgDay=exported*4*o2mg;result.heatW=W;result.outlet=Tin;
        result.waterGps=water*1000/timeStep;
        result.meanT=live?Tsum/live:0;result.hotFraction=live?hotCount/live:0;
        result.meanStone=live?sumD/live:0;
        if(!record){
            result.carbonErr=absval(5*p.founder+carbonIn-loss-C);
            result.oxygenErr=absval(oxygenMade-oxygenUse-integrated);
            result.mineralErr=absval(mineralSum-stone);
            result.dicErr=absval(dic-carbonIn-stone);
            result.calciumErr=absval(calcium-stone);
            result.alkErr=absval(alk-2*stone);
            result.energyErr=energyErr;result.waterErr=waterErr;result.oxygenMg=integrated*o2mg;
            return;
        }
        carbonIn+=fixed-resp;oxygenMade+=fixed;oxygenUse+=resp+scav;integrated+=exported;
        mineralSum+=xsum;dic+=1000*water-dc;calcium+=p.ca*1000*water-ca;alk+=srcTA*water-ta;
    }
    void step(){
        fields(true);++t;
        for(int i=0;i<M;i++){
            auto &c=v[i];
            c.stone+=rock[i];
            if(!occupied[i])continue;
            c.carbon+=net[i];
            c.stress=max(0,c.stress+damage[i]);
            if(c.stress>=1.25){loss+=c.carbon;c.carbon=0;result.deaths++;--live;continue;}
#ifdef VENT_DESCENT
            if(c.carbon>18)occupants.reserve(i,c.carbon-18);
#endif
            if(c.carbon>18){loss+=c.carbon-18;c.carbon=18;}
            if(c.carbon<10||c.stress||c.mm<p.anchor*.001)continue;
            auto &s=S[i];int free[8],count=0;
            for(int j=0;j<s.n;j++)if(!occupied[s.d[j]])free[count++]=j;
            if(!count)continue;
            int start=free[int(draw(p.seed,i,t,2)*count)],dir=draw(p.seed,i,t,3)<.5?1:-1;
            for(int walk=0;walk<3&&walk<count;walk++){
                int j=start+dir*walk;
                if(s.n!=8&&(j<0||j>=s.n))break;
                int dest=s.d[(j+s.n)%s.n];
                if(occupied[dest])break;
                auto &d=S[dest];auto &field=v[dest];
                int bonds=0;for(int k=0;k<d.n;k++)bonds+=occupied[d.d[k]];
#ifdef VENT_DESCENT
                const double affinity=occupants.adhesion(i,field.T);
#else
                const double affinity=clip((field.T-10)/24)*clip((70-field.T)/20);
#endif
                const double grip=.45+.45*clip(field.mm/.1);
                const double rate=affinity*grip*(bonds==1?.78:bonds<=4?1:.61);
                if(draw(p.seed,i,t,10+walk)>=rate)continue;
                double rank=draw(p.seed,i,t,8);
                if(winner[dest].parent<0||rank<winner[dest].priority)winner[dest]={i,rank};
                break;
            }
        }
        for(int i=0;i<M;i++)if(winner[i].parent>=0){
            v[winner[i].parent].carbon-=4.5;
            v[i].carbon=4.5;v[i].stress=0;++live;result.births++;
#ifdef VENT_DESCENT
            occupants.who[i]=occupants.who[winner[i].parent];
#endif
            if(!result.firstBud)result.firstBud=t*dt;
        }
        if(live>result.peak){result.peak=live;result.peakDay=t*dt;}
        if(t==40)result.day10=live;
        if(t==80)result.day20=live;
        if(t==160)result.day40=live;
        if(t>4*p.days-40)result.lateMean+=live/40.;
    }
};
#if defined(__wasm__) && !defined(VENT_DESCENT)
static State m;
static Input p;
extern "C" {
Input* parameters(){return &p;}
Output* readout(){return &m.result;}
Point* surface(){return m.v;}
void reset(){m.init(p);}
void seek(int tick){
    if(tick<m.t)m.init(p);
    while(m.t<tick)m.step();
    m.fields(false);
}
}
#endif
