// Single-parent, carbon-limited dispersal between six invented vent habitats.
// A tree node is one settled propagule and all its clonal modules for that season.
#define VENT_DESCENT 1
constexpr int VENTS=6, SLOTS=16, LIMIT=128, POP=VENTS*SLOTS, CELLS=1008;
constexpr int ROWS=LIMIT*POP+1;
struct Traits {double shift,breadth,valve,threshold,coat;};
struct Node {
    double id,parent,generation,vent,patch,children;
    Traits traits;
    double modules,carbon,reserve,packets,oxygen,calcite,temp,exposures;
};
constexpr Traits ancestral={0,.35,.55,30,1};
inline double unit(double n){return n<0?0:n>1?1:n;}
inline double sq(double x){return x*x;}
struct Occupants {
    Node *node[SLOTS];int who[CELLS];
    Traits traits[SLOTS];
    double efficiency[SLOTS],cost[SLOTS],shoulder[SLOTS];
    void bind(int i,Node &n,bool blind){
        node[i]=&n;
        const Traits &x=traits[i]=blind?ancestral:n.traits;
        // A broader reaction norm spends part of the attainable work.
        efficiency[i]=1-.23*sq(x.breadth)-.05*sq(x.shift/16);
        shoulder[i]=11*(x.breadth-.35);
        cost[i]=1+.10*sq(x.valve)+.08*sq(x.coat)+.04*sq(x.shift/16)+.03*sq((x.threshold-30)/18);
    }
    double offset(int i)const{return traits[who[i]].shift;}
    double bill(int i)const{return cost[who[i]];}
    double coat(int i)const{return traits[who[i]].coat;}
    double performance(int i,double T)const{
        int j=who[i];T-=traits[j].shift;
        return unit((T-9+shoulder[j])/22)*unit((71-T+shoulder[j])/19)*efficiency[j];
    }
    double adhesion(int i,double T)const{
        int j=who[i];T-=traits[j].shift;
        return unit((T-10+shoulder[j])/24)*unit((70-T+shoulder[j])/20);
    }
    double rejection(int d,double T)const{
        if(who[d]<0)return 0;
        auto &x=traits[who[d]];
        return x.valve*(1-unit((T-x.threshold)/13));
    }
    void account(int i,double T,double oxygen,double exchange){
        auto &n=*node[who[i]];
        n.oxygen+=oxygen;n.temp+=T;++n.exposures;
        if(exchange>0)n.calcite+=exchange;
    }
    void reserve(int i,double excess){node[who[i]]->reserve+=.25*excess;}
};
#include "../survey/engine.cpp"

struct Setting {double seed,mutation,migration,blind,uniform,cycles,pulse,days;};
struct Vent {double hot,flow,ca,feed,leak,anchor;};
constexpr Vent habitats[VENTS]={
    {123,1.6,3,.50,1,0},
    {152,1.32,5,.67,4,0},
    {181,.82,5,.72,2,4},
    {192,.60,5,.85,3,0},
    {202,.38,5,.92,2,4},
    {209,.21,4,1.1,2,0}
};
struct Record {double gen,vent,settlers,live,oxygen,stone,packets,heat,outlet;};
static inline double reflect(double v,double a,double b){
    if(v<a)return 2*a-v;
    return v>b?2*b-v:v;
}
struct World {
    Setting cfg;
    State wall;
    Node all[ROWS];
    int offsets[LIMIT+2],n,g;
    Record rows[(LIMIT+1)*VENTS];
    int tickets[POP];
    double maxChem,maxHeat,maxWater;
    void init(Setting settings){
        cfg=settings;n=1;g=0;maxChem=maxHeat=maxWater=0;
        offsets[0]=0;offsets[1]=1;
        all[0]={};all[0].id=0;all[0].parent=-1;all[0].generation=0;all[0].vent=-1;
        all[0].traits=ancestral;all[0].patch=254;
    }
    double roll(U id,U gen,U stream)const{return draw((U)cfg.seed,id,gen,stream);}
    double mutate(double v,double low,double high,double step,U slot,U gen,U which)const{
        U b=100+10*which;
        if(roll(slot,gen,b)>=cfg.mutation)return v;
        double d=-3;
        for(U k=1;k<=6;k++)d+=roll(slot,gen,b+k);
        return reflect(v+d*step*1.414213562373095,low,high);
    }
    Traits child(Traits x,int slot,int gen)const{
        return {mutate(x.shift,-16,16,2.8,slot,gen,1),
                mutate(x.breadth,0,1,.135,slot,gen,2),
                mutate(x.valve,0,1,.16,slot,gen,3),
                mutate(x.threshold,16,46,3.3,slot,gen,4),
                mutate(x.coat,.15,1.85,.24,slot,gen,5)};
    }
    Input conditions(int v,int gen)const{
        Vent a=gen==0?Vent{197.24,.84,5,.65,0,0}:habitats[cfg.uniform?3:v];
        // Optional forcing reversal at the same generation for every run in this treatment.
        if(cfg.pulse&&gen>cfg.cycles/2)a=habitats[cfg.uniform?3:VENTS-1-v];
        const double seed=1+int(roll(v,gen,91)*999998);
        return {seed,254,a.hot,a.flow,a.ca,.53,a.leak,a.anchor,6.2,1,a.feed,1,.25,6,.75,0,gen==0?32:cfg.days,1,0};
    }
    void settle(int v,int gen,int start,int stop){
        Input p=conditions(v,gen);auto &s=wall;
        s.init(p);
        for(int i=0;i<CELLS;i++)s.occupants.who[i]=-1;
        for(int i=start;i<stop;i++){
            Node &a=all[i];
            s.occupants.bind(i-start,a,cfg.blind);
            int patch=int(a.patch)-1;
            s.v[patch].carbon=5;s.occupants.who[patch]=i-start;
            ++s.live;++s.result.births;
        }
        // Existing wall ledger adds 5*founder, both founder input and initial stock are counted here.
        s.p.founder=stop-start;
    }
    void tick(){
        wall.step();
        for(int i=0;i<CELLS;i++)if(!wall.v[i].carbon)wall.occupants.who[i]=-1;
    }
    void grow(int v,int gen,int start,int stop){
        settle(v,gen,start,stop);
        auto &s=wall;
        for(int j=0;j<int(4*s.p.days);j++)tick();
        s.fields(false);
        const auto &r=s.result;
        maxChem=max(maxChem,max(max(r.carbonErr,r.mineralErr),max(max(r.oxygenErr,r.alkErr),max(r.calciumErr,r.dicErr))));
        maxHeat=max(maxHeat,r.energyErr);maxWater=max(maxWater,r.waterErr);
        for(int i=0;i<CELLS;i++)if(s.v[i].carbon){
            auto &a=all[start+s.occupants.who[i]];
            a.modules++;a.carbon+=s.v[i].carbon;
        }
        Record &summary=rows[gen*VENTS+v];
        summary={double(gen),double(v),double(stop-start),double(s.live),r.oxygenMg,r.calciteMg,0,r.heatW,r.outlet};
        for(int j=start;j<stop;j++){
            auto &a=all[j];
            // Five µmol C per packet. The founder retains no second copy.
            a.packets=int((a.carbon+a.reserve)/5);
            if(a.exposures)a.temp/=a.exposures;
            a.oxygen*=o2mg;a.calcite*=mg;
            summary.packets+=a.packets;
        }
    }
    void colonize(){
        const int start=offsets[g],stop=offsets[g+1],next=g+1;
        for(int i=start;i<stop;i++)tickets[i-start]=int(all[i].packets);
        int parents[POP],order[POP];
        for(int i=0;i<POP;i++)order[i]=i;
        // Random slot order prevents the first vent from always taking scarce packets.
        for(int i=0;i<POP;i++){
            int swap=i+int(roll(i,next,44)*(POP-i)),slot=order[swap];
            order[swap]=order[i];order[i]=slot;
            int v=slot/SLOTS;
            bool pool=g==0||roll(slot,next,40)<cfg.migration;
            int sum=0;
            for(int j=start;j<stop;j++)if(pool||all[j].vent==v)sum+=tickets[j-start];
            int pick=int(sum*roll(slot,next,41));parents[slot]=-1;
            if(!sum)continue;
            for(int j=start;j<stop;j++)if(pool||all[j].vent==v){
                pick-=tickets[j-start];
                if(pick<0){parents[slot]=j;--tickets[j-start];break;}
            }
        }
        for(int v=0;v<VENTS;v++){
            int patches[SLOTS];
            for(int i=0;i<SLOTS;i++){
                const int slot=v*SLOTS+i;
                int patch=1+int(roll(slot,next,43)*CELLS);
                for(int k=0;k<i;){
                    if(patches[k]==patch){patch=patch%CELLS+1;k=0;}else ++k;
                }
                patches[i]=patch;
                int id=parents[slot];
                if(id<0)continue;
                Node &parent=all[id];++parent.children;
                Node &a=all[n];a={};a.id=n++;a.parent=id;a.generation=next;a.vent=v;
                a.traits=child(parent.traits,slot,next);a.patch=patch;
            }
        }
        offsets[next+1]=n;++g;
    }
    void step(){
        if(g==0&&all[0].exposures==0){grow(0,0,0,1);return;}
        if(g>=cfg.cycles||g>=LIMIT)return;
        colonize();
        int j=offsets[g];
        for(int v=0;v<VENTS;v++){
            int a=j;
            while(j<n&&all[j].vent==v)++j;
            grow(v,g,a,j);
        }
    }
};
#ifdef __wasm__
static World world;
static Setting params;
// The viewer has its own instance. Only starting patch and inherited traits
// cross into this replay. Rewinding reconstructs the pristine substrate.
struct Arrival {double patch;Traits traits;};
static Arrival arrivals[SLOTS];
static int site,season,settlers;
static void restart(bool bare){
    int count=bare?0:settlers;
    for(int i=0;i<count;i++){
        world.all[i]={};
        world.all[i].patch=arrivals[i].patch;
        world.all[i].traits=arrivals[i].traits;
    }
    world.settle(site,season,0,count);
}
extern "C" {
Setting *settings(){return &params;}
Arrival *landings(){return arrivals;}
Input *inlet(){return &world.wall.p;}
Output *readout(){return &world.wall.result;}
Point *surface(){return world.wall.v;}
int *owners(){return world.wall.occupants.who;}
void begin(int gen,int vent,int n){
    if(gen<0||gen>LIMIT||vent<0||vent>=VENTS||n<0||n>SLOTS)__builtin_trap();
    for(int i=0;i<n;i++)if(!(arrivals[i].patch>=1&&arrivals[i].patch<=CELLS))__builtin_trap();
    world.init(params);site=vent;season=gen;settlers=n;
    restart(true);
}
void seek(int step){
    auto &s=world.wall;
    if(step < -1||step>4*s.p.days)__builtin_trap();
    if(step<0)restart(true);
    else{
        if(s.t>step||s.p.founder!=settlers)restart(false);
        while(s.t<step)world.tick();
    }
    // A read-only heat/chemistry pass after growth, including the final buds.
    s.fields(false);
}
void reset(){world.init(params);}
int advance(){world.step();return world.n;}
Node *tree(){return world.all;}
Record *reefs(){return world.rows;}
double *errors(){return &world.maxChem;}
}
#endif
