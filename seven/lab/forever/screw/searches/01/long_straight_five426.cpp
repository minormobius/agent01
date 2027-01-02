// Project both shared-bridge ends first. Cover one free fan over the projection.
#define SEVEN_FAN_LIBRARY
#include "long_straight_free311.cpp"

int a,b,d,J,L,r,q;  // t is the first endpoint, d the second, c=176.
vector<Case> contacts[4];
constexpr Z unit=S/512;
int products,retained,extra,excluded;
bool central;
long long fan_visits;
vector<pair<Arc,Arc>> cells;

// A second form centred on the angular origin or its antipode.
// T+ at zero identifies two different old labels, forbidden here.
V turn(int label,Edge axis,Arc x){
    auto [o,i,j]=axis;
    V ray=tip(label,axis,x);
    B z(x.l,x.h);
    V u=p[i]-p[o],v=p[j]-p[o];
    V diff=((u-v*2)*z+u.cross(v)*2)*(z*(B(1)+z.sq()).inv());
    V w=x.d>0?p[j]+diff:p[i]-v-diff;
    V h=p[label];
    p[label]={meet(w.x,h.x),meet(w.y,h.y),meet(w.z,h.z)};
    V y=p[label]-p[o];
    return {meet(ray.x,y.x),meet(ray.y,y.y),meet(ray.z,y.z)};
}

int survive(Arc y){
    V u=turn(d,{c,t,r},y);
    if(cache.hit(contacts[1]))return 0;
    int mask=0;
    for(int sign:{-1,1}){
        int ok=root(a,c,u,p[J]-p[c],sign);
        if(ok<0)break;
        if(!ok)return 3;
        for(int i=0;i<2;i++)p[a]=refine(p[a],p[c],p[d],p[J],B(1));
        if(cache.hit(contacts[2]))continue;
        if(central){
            mask|=sign>0?1:2;
            continue;
        }
        for(int w:{-1,1}){
            int good=root(b,J,p[a]-p[J],p[L]-p[J],w);
            if(good<0)break;
            if(good){
                for(int i=0;i<2;i++)p[b]=refine(p[b],p[J],p[a],p[L],B(1));
                if(cache.hit(contacts[3]))continue;
            }
            mask|=sign>0?1:2;
            break;
        }
    }
    return mask;
}

#ifndef SEVEN_ENDS_LIBRARY
void second(Arc x,Arc y){
    ++products;
    int mask=survive(y);
    if(!mask)return;
    if(width(y)>unit){
        for(bool high:{false,true})second(x,child(y,high));
        return;
    }
    ++retained;
    // Separate the positive branch and the two leftmost columns of T− by finer old-disk tests.
    if(mask!=2 || (t==568 && x.l < -278*unit)){
        ++extra;
        assert(t==568 && (mask==1 || mask==2));
        const Z w=unit/8;
        for(Z i=x.l;i<x.h;i+=w){
            turn(t,{c,r,q},{x.d,i,i+w});
            if(cache.hit(contacts[0]))continue;
            for(Z z=y.l;z<y.h;z+=w)assert(!survive({y.d,z,z+w}));
        }
        turn(t,{c,r,q},x);
        return;
    }
    assert(x.d==(t==569?1:-1) && y.d==-x.d);
    assert(width(x)==unit && width(y)==unit);
    cells.emplace_back(x,y);
}

void first(Arc x){
    turn(t,{c,r,q},x);
    if(cache.hit(contacts[0]))return;
    if(width(x)>unit){
        for(bool high:{false,true})first(child(x,high));
        return;
    }
    for(int s:{1,-1})for(Arc y:{Arc{s,-S,0},Arc{s,0,S}})second(x,y);
}

// The retained cells have the same chart pair. Enlarge each consecutive
// run at fixed x into bands of at most four adjacent cells, filling gaps.
void fan(Arc x,Arc y){
    turn(t,{c,r,q},x);
    turn(d,{c,t,r},y);
    visits=0;
    vector<Arc> left,right;
    for(int s:{1,-1})for(Arc z:{Arc{s,0,S},Arc{s,-S,0}}){
        screen(0,z,left);
        screen(1,z,right);
    }
    for(Arc l:left)for(Arc u:right)
        for(int s:{-1,1})for(Arc z:{Arc{s,0,S},Arc{s,-S,0}}){
            if(cover(l,u,z,45))continue;
            if(width(y)>unit){
                for(bool high:{false,true})fan(x,child(y,high));
            }else{
                assert(width(x)>unit/8);
                for(bool h:{false,true})for(bool w:{false,true})fan(child(x,h),child(y,w));
            }
            return;
        }
    ++excluded;
    fan_visits+=visits;
}

int main(int argc,char** argv){
    central=(argc==2 && string(argv[1])=="--central");
    bool cells_only=(argc==2 && string(argv[1])=="--cells-only");
    assert(argc==1 || central || cells_only);
    int prec;
    cin>>prec>>a>>b>>t>>d>>J>>L>>r>>q;
    assert(cin && prec==bits && (t==569||t==568));
    for(int i=0;i<617;i++)for(B *v:{&p[i].x,&p[i].y,&p[i].z}){
        Z lo,hi;
        cin>>lo>>hi;
        assert(cin);
        *v=B(lo,hi);
    }
    for(auto &group:contacts)read_rows(group);
    int center;
    cin>>center>>j>>k>>c;
    assert(cin && center==t && j==r && k==d && c==176);
    for(auto &group:rows)read_rows(group);
    cin>>ws;
    assert(cin.eof());
    cache.setup();
    for(int s:{1,-1})for(Arc x:{Arc{s,-S,0},Arc{s,0,S}})first(x);
    cout<<products<<" "<<retained<<" "<<extra<<" "<<cells.size()<<endl;
    for(size_t i=0;i<cells.size();){
        auto [x,y]=cells[i++];
        assert(x.l%unit==0 && y.l%unit==0);
        cout<<x.l/unit<<" "<<y.l/unit<<"\n";
        while(i<cells.size() && cells[i].first.l==x.l
              && cells[i].second.h-y.l<=4*unit){
            Arc next=cells[i++].second;
            assert(next.l>=y.h && next.l%unit==0);
            cout<<x.l/unit<<" "<<next.l/unit<<"\n";
            y.h=next.h;
        }
        if(!cells_only)fan(x,y);
    }
    cout<<excluded<<" "<<fan_visits<<endl;
}
#endif
