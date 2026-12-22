#include "descent.cpp"
#include <vector>
#include <cstdio>
#include <cassert>
#include <memory>
int main(){
    Setting p;std::vector<Setting> cfg;
    while(fread(&p,sizeof p,1,stdin)==1)cfg.push_back(p);
    std::vector<std::unique_ptr<World>> out(cfg.size());
    #pragma omp parallel for schedule(dynamic,1)
    for(int i=0;i<int(cfg.size());i++){
        auto w=std::make_unique<World>();
        assert(cfg[i].cycles>=1&&cfg[i].cycles<=LIMIT);
        w->init(cfg[i]);
        for(int j=0;j<=cfg[i].cycles;j++)w->step();
        assert(w->maxChem<1e-5&&w->maxHeat<1e-9&&w->maxWater<1e-9);
        out[i]=std::move(w);
    }
    for(auto &w:out){
        double header[]={double(w->n),w->maxChem,w->maxHeat,w->maxWater};
        fwrite(header,sizeof header,1,stdout);
        fwrite(w->all,sizeof(Node),w->n,stdout);
        fwrite(w->rows,sizeof(Record),VENTS*(1+w->g),stdout);
    }
}
