import {test} from "node:test";
import assert from "node:assert/strict";
import {existsSync,statSync} from "node:fs";
import {gpsRides,distanceAt} from "../rides.js";
import {videoPosition} from "../track.js";

for (const ride of gpsRides) {
  const {name,km,step,times,p,img,duration}=ride;
  test(name+" has timed checkpoints, elevation and seekable segments",()=>{
    assert.equal(p.length,times.length);
    assert.ok(p.every(Number.isFinite));
    assert.ok(times.every((t,i)=>!i||t>times[i-1]));
    assert.ok(Math.abs(km*1000-(times.length-1)*step)<0.001);
    for(const [s,m] of ride.clock){
      assert.ok(Math.abs(distanceAt(s,25,times,step)-m)<12);
    }
    for(let second=0;second<duration-301;second+=3){
      const meters=distanceAt(second+300,25,times,step);
      const {seconds,rate}=videoPosition(meters,5,25,times,step);
      assert.ok(Math.abs(seconds-second-300)<0.001);
      assert.ok(rate>0);
    }
    for(let i=0;i<Math.ceil(duration/300);i++){
      const file=new URL("../rides/"+img+"-"+String(i).padStart(2,"0")+".mp4",import.meta.url);
      assert.ok(existsSync(file),file.href);
      const bytes=statSync(file).size;
      assert.ok(bytes>100000&&bytes<100000000);
    }
  });
}
