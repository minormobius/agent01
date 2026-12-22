// Assay terminal traits on two standardized vents. Pair positions by swapping sides.
#include "descent.cpp"
#include <cstdio>
#include <cassert>
#include <memory>
#include <vector>
struct Test {double seed,vent;Traits traits[SLOTS];};
struct Outcome {double packets[2],area[2],oxygen[2];};
int main(){
    Test p;std::vector<Test> cases;
    while(fread(&p,sizeof p,1,stdin)==1)cases.push_back(p);
    std::vector<Outcome> out(cases.size());
    #pragma omp parallel
    {
        auto w=std::make_unique<World>();
        #pragma omp for schedule(dynamic,8)
        for(int i=0;i<int(cases.size());i++){
            Test &c=cases[i];int v=int(c.vent);
            w->init({c.seed,0,0,0,0,1,0,16});
            for(int j=0;j<SLOTS;j++){
                Node &a=w->all[j];a={};a.id=j;a.traits=c.traits[j];
                int patch=int(draw(c.seed,j,280,412)*CELLS)+1;
                for(int k=0;k<j;){
                    if(w->all[k].patch==patch){patch=patch%CELLS+1;k=0;}else ++k;
                }
                a.patch=patch;
            }
            w->grow(v,1,0,SLOTS);
            for(int j=0;j<SLOTS;j++){
                Node &a=w->all[j];int group=j/(SLOTS/2);
                out[i].packets[group]+=a.packets;
                out[i].area[group]+=a.modules;
                out[i].oxygen[group]+=a.oxygen;
            }
            assert(w->maxChem<1e-5&&w->maxWater<1e-9&&w->maxHeat<1e-9);
        }
    }
    fwrite(out.data(),sizeof(Outcome),out.size(),stdout);
}
