// The second old turn, even without a bridge on 310--426.
#define SEVEN_BAND535_LIBRARY
#include "long_straight_band535.cpp"

namespace moving {
int finish(){
    close_return=true;
    read_input();
    for(int z=-147;z<0;z+=7){
        V v=Edge{203,310,204}.ray({1,z*(S/4096),(z+7)*(S/4096)});
        p[426]=p[203]+v;
        int ok=root(309,203,v,p[202]-p[203],1);
        if(ok!=1)return 1;
        for(int i=0;i<3;i++)p[309]=refine(p[309],p[203],p[426],p[202],B(1));
        for(auto w:table)if(w.b>0)
            for(int j=w.lo;j<w.hi;j+=6)
                if(!split({-1,j*(S/2048),min(w.hi,j+6)*(S/2048)},w,8))return 1;
    }
    cout<<"return boxes, visits "<<parts<<" "<<n313<<endl;
    return 0;
}
}
int main(){return moving::finish();}
