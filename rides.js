// Video, GPX checkpoints and landmark elevations © Fred Van Gestel.
// CC BY-NC-SA 4.0. Sources and adaptations: rides/README.md.
const recordings = [
  {
    name: "Menglon", img: "menglon", place: "Drôme, France", country: "fr",
    page: "france/le-petit-menglonnais", level: "Easy", gain: 154,
    // Elapsed seconds and metres sampled from the original GPX.
    clock: [[0,0],[300,2008],[600,4046],[900,5667],[1200,7053],[1500,9796],[1782,11979]],
    heights: [[0,498],[2008,506],[4046,535],[5667,575],[7053,620],[9796,526],[11979,498]],
    cues: [[400,"Glandasse viewpoint"],[5600,"Menglon"],[5960,"Walnut orchards"],[7800,"Luzerand"],[10250,"Col de Pennes view"]],
  },
  {
    name: "Col de Grimone", img: "grimone", place: "Drôme, France", country: "fr",
    page: "france/col-de-grimone-2", level: "Moderate", gain: 428,
    clock: [[0,0],[300,1248],[600,2142],[900,2961],[1200,3794],[1500,4639],[1800,5525],[2100,6426],[2400,7293],[2700,8469],[2738,8616]],
    heights: [[0,894],[1248,942],[1585,953],[2142,994],[2585,999],[2961,1042],[3585,1078],[3794,1094],[4639,1137],[5525,1185],[6426,1238],[7293,1290],[8469,1319],[8616,1322]],
    cues: [[1585,"4.6% section"],[2585,"7.9% section"],[3585,"5.3% section"],[4635,"4.1% section"],[5620,"6.6% section"],[6620,"5.5% section"],[7610,"Final kilometer"],[8550,"Summit"]],
  },
  {
    name: "Lahn Valley", img: "lahn", place: "Hesse, Germany", country: "de",
    page: "germany/lahntal-marburg", level: "Easy", gain: 27,
    clock: [[0,0],[300,2101],[600,4742],[1200,9527]],
    heights: [[0,228],[1250,219],[2150,246],[4742,210],[9527,196]],
    cues: [[750,"Lahn cycle path"],[1250,"Kernbach"],[2150,"Hilltop · 246 m"],[3280,"Caldern"],[6740,"Sterzhausen"]],
  },
];

function interpolate(points, x) {
  let i = 1;
  while (i < points.length - 1 && x > points[i][0]) i++;
  const [a,b] = points[i-1], [c,d] = points[i];
  return b + (d-b) * (x-a)/(c-a);
}
export const gpsRides = recordings.map(r => {
  const [duration, metres] = r.clock.at(-1);
  const count = Math.round(metres/50);
  const step = metres/count;
  const samples = Array.from({length:count+1},(_,i)=>i*step);
  const byDistance = r.clock.map(([s,m])=>[m,s]);
  return {...r, duration, km:metres/1000, step,
    p:samples.map(m=>interpolate(r.heights,m)),
    times:samples.map(m=>interpolate(byDistance,m))};
});

export function distanceAt(seconds,base,times,step=50) {
  if(!times)return seconds*base/3.6;
  let low=0,high=times.length-1;
  if(seconds>=times[high])return high*step;
  while(high-low>1){
    const mid=(low+high)>>1;
    if(times[mid]<=seconds)low=mid;
    else high=mid;
  }
  return step*(low+(seconds-times[low])/(times[high]-times[low]));
}

function release(v) {
  if(!v)return;
  v.onerror=v.onloadeddata=null;
  v.pause();
  v.removeAttribute("src");
  v.load();
  v.remove();
}

// Only preload the next five-minute segment near the boundary.
export class RoutePlayer {
  constructor(container,route,onStatus) {
    this.container=container;
    this.route=route;
    this.onStatus=onStatus;
    this.part=-1;
  }
  open(part){
    const v=document.createElement("video");
    v.muted=true;
    v.playsInline=true;
    v.preload="auto";
    v.src="rides/"+this.route.img+"-"+String(part).padStart(2,"0")+".mp4";
    this.container.append(v);
    return v;
  }
  switchTo(part){
    const v=part===this.part+1 && this.next ? this.next : this.open(part);
    if(this.next!==v)release(this.next);
    this.next=null;
    release(this.active);
    this.part=part;
    this.active=v;
    this.onStatus("Loading ride…");
    const ready=()=>{
      if(v!==this.active)return;
      v.className="visible";
      this.onStatus("GPS video");
      this.sync(this.seconds,this.rate,this.freeRun);
    };
    v.onerror=()=>this.fail(v);
    if(v.error)this.fail(v);
    else if(v.readyState>=2)ready();
    else v.onloadeddata=ready;
  }
  fail(v){
    if(v!==this.active)return;
    this.destroy();
    this.onStatus("Video unavailable · virtual road",true);
  }
  // A new segment can take several sync ticks to load on mobile. Preserve
  // a requested offset until the player has metadata and can actually seek.
  sync(seconds, rate, freeRun = false) {
    if (freeRun && !this.freeRun && this.active?.readyState === 0) {
      this.rate = rate;
      return;
    }
    this.freeRun=freeRun;
    this.seconds=seconds;
    this.rate=rate;
    const part=Math.floor(seconds/300);
    if(part!==this.part){this.switchTo(part);return;}
    const at=seconds-part*300, v=this.active;
    if(!v||v.readyState<1)return;
    if(rate<0.02)v.pause();
    if(!freeRun && !v.seeking && Math.abs(v.currentTime-at)>0.8) v.currentTime=Math.min(at,v.duration);
    if(rate<0.02)return;
    const desired=Math.max(0.1,Math.min(4,rate));
    if(v.playbackRate!==desired)v.playbackRate=desired;
    if(v.paused&&!v.ended)v.play().catch(e=>{if(e.name!=="AbortError")this.fail(v)});
    if(!this.next&&at>282&&(part+1)*300<this.route.duration){
      this.next=this.open(part+1);
    }
  }
  destroy(){
    release(this.active);
    release(this.next);
    this.active=this.next=null;
  }
}
