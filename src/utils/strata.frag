uniform float approach,pulse,fold,scan,split,band,focus;
uniform vec2 edges;
varying vec3 rock;
varying vec3 eye;
varying vec2 row;

float hash(vec3 p){
  p=fract(p*.1031);
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float noise(vec3 p){
  vec3 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  vec2 u=vec2(1.,0.);
  return mix(mix(mix(hash(i),hash(i+u.xyy),f.x),mix(hash(i+u.yxy),hash(i+u.xxy),f.x),f.y),
    mix(mix(hash(i+u.yyx),hash(i+u.xyx),f.x),mix(hash(i+u.yxx),hash(i+1.),f.x),f.y),f.z);
}
void main(){
  float t=row.x/61.;
  vec3 n=normalize(cross(dFdx(eye),dFdy(eye)));
  float light=dot(n,normalize(vec3(-.72,.74,.38)));
  float rockNoise=noise(rock*.06)*.58+noise(rock*.19)*.28+noise(rock*.63)*.14;
  float grain=hash(floor(rock*2.));
  float snow=1.-smoothstep(.20,.35,t+(rockNoise-.5)*.24-light*.04);
  vec3 stone=mix(vec3(.21,.32,.38),vec3(.62,.67,.67),rockNoise);
  vec3 alpine=mix(stone,vec3(.16,.42,.34),smoothstep(.29,.50,t+rockNoise*.12));
  vec3 surface=mix(alpine,vec3(.91,.97,.99),snow);
  vec3 mineral=band<.5?surface:band<1.5?vec3(.41,.70,.76):band<2.5?vec3(.22,.62,.54):vec3(.11,.34,.37);
  float sweep=scan*1.4-.2;
  float distanceToBeam=t-sweep;
  float exposed=1.-smoothstep(-.03,.03,distanceToBeam);
  vec3 color=mix(surface,mineral,exposed);
  float vein=sin(rock.y*1.2+rockNoise*12.+rock.x*.07);
  color*=.67+.40*light+.48*(rockNoise-.45)+.13*grain+.05*vein;
  color+=vec3(.98,.54,.34)*pow(1.-abs(n.z),3.)*.45;
  float line=1.-smoothstep(0.,max(.08,fwidth(row.x)),abs(fract(row.x+.5)-.5));
  vec3 topo=mix(vec3(.91,.99,1.),vec3(.12,.30,.32),t)+line*.09;
  color=mix(topo,color,fold);
  color+=vec3(.62,.95,.89)*(line+.12)*exp(-abs(1.2-pulse*1.4-t)*16.);
  if(row.y>.5){
    float radial=length(rock.xz-vec2(84.-94.*t,0.))/max(1.,t*344.);
    color=mineral*(.31+.38*radial+.26*rockNoise+.07*cos(radial*70.+rockNoise*4.));
    color+=vec3(.05,.46,.43)*pow(min(radial,1.),5.);
  }
  float seam=min(edges.x>0.?row.x-edges.x:99.,edges.y<61.?edges.y-row.x:99.);
  float shade=smoothstep(.04,.76,split)*smoothstep(0.,1.,band);
  color*=1.-shade*(.31*exp(-abs(row.x-edges.x)*.42)+.14*row.y);
  float fire=exp(-max(0.,seam)*2.7)*exposed*(1.-row.y);
  float beam=exp(-abs(distanceToBeam)*36.);
  color+=vec3(.99,.52,.32)*fire*(1.55-split*.86);
  color+=vec3(.45,1.,.92)*(beam*.85+pow(beam,6.)+line*beam);
  color*=1.+focus*.44;
  color+=vec3(.95,.43,.22)*max(focus,0.)*(.06+row.y*.33+fire);
  if(approach>0.){
    float joined=smoothstep(.04,.31,approach);
    float wave=exp(-abs(1.12-approach*4.7-t)*30.);
    float detail=noise(rock*1.17);
    vec3 hillside=surface*(.52+.45*light+.35*rockNoise+.18*detail);
    float track=abs(rock.x-34.-sin(rock.y*.077)*35.-rock.y*.27);
    hillside+=vec3(.76,.43,.22)*(1.-smoothstep(.2,1.7,track))*smoothstep(.29,.5,t);
    color=mix(color,hillside,joined);
    color+=vec3(1.,.51,.31)*wave*(line+.24+fire);
    // March through successive layers of cloud as the lens nears the slope.
    if(approach>.32){
      float mist=0.;
      for(int i=0;i<5;i++){
        vec3 q=vec3(eye.xy*.013,approach*8.+float(i)*.45);
        mist+=noise(q)*.19;
      }
      color=mix(color,vec3(.6,.73,.81),smoothstep(.31,.59,approach)*(.42+mist));
    }
  }
  gl_FragColor=vec4(color,1.);
}
