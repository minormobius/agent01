// Repeat the 313 tip bound without either old face involving 306.
#define SEVEN_BAND535_LIBRARY
#include "long_straight_band535.cpp"
#include <string>

int main(int argc,char**argv){
    if(argc==2){
        assert(string(argv[1])=="--mirror314");
        moving::read_input();
        for(int j=-469;j<-397;j+=6)
            if(!moving::split({-1,j*(S/2048),(j+6)*(S/2048)},
                              {-469,-397,100,0,35,-5},8))return 1;
        cout<<"314 reflected, boxes, visits and sectors "<<moving::parts<<" "
            <<moving::n313<<" "<<moving::n344<<" "<<moving::nsector<<endl;
        return 0;
    }
    assert(argc==1);
    int prec;cin>>prec;
    assert(cin && prec==bits);
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z lo,hi;cin>>lo>>hi;assert(cin);*v=B(lo,hi);
    }
    for(auto &group:price::rows)read_rows(group);
    cin>>ws;assert(cin.eof());
    price::cache.setup();
    price::a={313,415,206};price::b={313,534,207};
    for(int d:{-1,1})for(Arc y:{Arc{d,0,S},Arc{d,-S,0}})
        for(Arc x:{Arc{1,-S,0},Arc{1,0,S},Arc{-1,-S,-27*(S/128)}})
            if(!price::cover(x,y,42))return 1;
    cout<<"313 projection without 306 "<<price::visits<<endl;
    return 0;
}
