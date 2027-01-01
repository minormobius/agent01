#pragma once
// Independent cover for the positive sign of the last vertex at 233.
// Release 234, 590 and all old constraints coupling v to j.
vector<Case> pre235,final235;
int probes,initial,total,accepted;

void read235(){
    int n;cin>>n;assert(cin&&n>0);
    while(n--){
        Case row;
        for(int &i:row){cin>>i;assert(cin&&i>=0&&i<=622);}
        auto &group=find(row.begin(),row.end(),622)==row.end()?pre235:final235;
        group.push_back(terms(row));
    }
}

// The moving tip at 235--591 has the full circle. The other tip has
// the two arcs from the old filter, including the entire short chart.
bool blocked235(Arc x,Arc y,int depth=0){
    assert(++probes<10000000);
    if(probes-initial>2500)return false;
    V a=tip(620,{235,591,115},x),b=tip(621,{235,588,116},y);
    if(cache.hit(pre235))return true;
    for(int s:{1,-1}){
        int z=root(622,235,a,b,s);
        if(z<0)return true;
        if(z&&cache.hit(final235))continue;
        if(depth>=20)return false;
        if(x.h-x.l>y.h-y.l)
            return blocked235(child(x,false),y,depth+1)&&blocked235(child(x,true),y,depth+1);
        return blocked235(x,child(y,false),depth+1)&&blocked235(x,child(y,true),depth+1);
    }
    return true;
}

bool check235(Arc j,Arc v,Arc x,Arc y){
    initial=probes;
    p[591]=p[115]+Edge{115,235,116}.ray(j);
    p[386]=p[109]+Edge{109,233,110}.ray(v);
    V a=tip(617,{233,386,109},x),b=tip(618,{233,553,110},y);
    int z=root(619,233,a,b,1);
    if(z<0)return true;
    if(!z)return false;
    p[619]=refine(p[619],p[233],p[617],p[618],B(1));
    for(int d:{-1,1})for(int h:{-1,1}){
        auto r=h==1?Arc{d,0,S}:Arc{d,-S,0};
        for(Arc t:{Arc{-1,-(422*S+999)/1000,-115*S/1000},Arc{1,-(16*S+999)/1000,0}})
            if(!blocked235(r,t))return false;
    }
    return true;
}
void joint235(array<Arc,4> a,int depth=0){
    assert(++total<100000);
    if(check235(a[0],a[1],a[2],a[3])){++accepted;return;}
    assert(depth<20);
    int k=0;
    int weight[]={1,4,2,1};
    for(int i=1;i<4;i++)if(weight[i]*(a[i].h-a[i].l)>weight[k]*(a[k].h-a[k].l))k=i;
    auto b=a;
    a[k]=child(a[k],false);
    b[k]=child(b[k],true);
    joint235(a,depth+1);
    joint235(b,depth+1);
}
void positive235(){
    // Pad both ends outwards by up to one grid step in addition to
    // rounding. This includes both artificial cut boundaries.
    auto turn=[](int l,int h){return Arc{-1,(l*S-999)/1000,(h*S+999)/1000};};
    joint235({turn(3,25),turn(293,315),turn(-605,-555),turn(40,149)});
    assert(2*accepted-total==1);
    cout<<"positive 233 vs 235 leaves "<<accepted<<" inner visits "<<probes<<endl;
}
