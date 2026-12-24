// A10. One-block finite-volume check. With identical signals, zero offset
// and uniform initial density, every block evolves identically.
// Compile with g++ -std=c++17 -O3 wave.cpp -o wave
#include <cmath>
#include <vector>
#include <iostream>
#include <algorithm>
#include <numeric>
#include <iomanip>
#include <cassert>
using namespace std;
constexpr double jam=1./6.5, vmax=13.9;
constexpr int nFD=131072;
double up[nFD+1],downstream[nFD+1];
double eq(double k){
    if(k==0 || k>=jam) return 0;
    double a=0,b=vmax;
    for(int i=0;i<52;i++){
        double v=(a+b)*.5, tau=v/vmax, s=(2+1.2*v)/sqrt(1-tau*tau*tau*tau);
        if((s+4.5)*k>1)b=v;
        else a=v;
    }
    return k*(a+b)*.5;
}
template<bool idm>
double evolve(double k,double dt,double G,double peak){
    int n=floor(72/(dt*vmax)), period=lround(44/dt);
    const double dx=72./n, w=peak/(jam-peak/vmax);
    assert(dt*vmax<=dx);
    vector<double> r(n,k), send(n),receive(n);
    double count=0;
    const int settled=lround(1800/dt);
    for(int tick=0;tick<settled+period*41;tick++){
        for(int i=0;i<n;i++){
            if(idm){
                double u=clamp(r[i]*(nFD/jam),0.,double(nFD));
                int j=min(int(u),nFD-1);
                double a=u-j;
                send[i]=up[j]+a*(up[j+1]-up[j]);
                receive[i]=downstream[j]+a*(downstream[j+1]-downstream[j]);
            }else{
                send[i]=min(peak,vmax*r[i]);
                receive[i]=min(peak,w*(jam-r[i]));
            }
        }
        double green=clamp(G/dt-(tick%period),0.,1.);
        double through=green*min(send.back(),receive.front());
        if(tick>=settled) count+=through;
        double prev=through;
        for(int i=0;i<n-1;i++){
            double f=min(send[i],receive[i+1]);
            r[i]+=(prev-f)*(dt/dx);
            prev=f;
        }
        r.back()+=(prev-through)*(dt/dx);
    }
    assert(abs(accumulate(r.begin(),r.end(),0.)-n*k)<1e-7);
    return count/(period*41);
}
int main(){
    for(int i=0;i<=nFD;i++) up[i]=downstream[i]=eq(i*jam/nFD);
    for(int i=1;i<=nFD;i++) up[i]=max(up[i],up[i-1]);
    for(int i=nFD-1;i>=0;i--) downstream[i]=max(downstream[i],downstream[i+1]);
    const double peak=up[nFD];
    cout<<setprecision(12)<<"window,k,dt,triangle,idm_fd"<<endl;
    string tag; double qb;
    while(cin>>tag>>qb) for(double dt:{.025,.0125}){
        if(tag=="cold" && dt<.02) continue;
        for(int i=0;i<15;i++){
            double k=round(3456*(i?i*.01:.005))/3456., G=qb*44/peak;
            cout<<tag<<','<<k<<','<<dt<<','<<evolve<false>(k,dt,G,peak)<<','
                <<evolve<true>(k,dt,G,peak)<<endl;
        }
    }
}
