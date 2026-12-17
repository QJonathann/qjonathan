'use strict';
// A rolling performance budget. Sample only visible frames and restore
// detail more slowly than we remove it to avoid oscillation under load.
function adaptiveQuality(){
  let target=1, value=1, elapsed=0, work=0, samples=0, fast=0;
  function reset(){
    elapsed=work=samples=fast=0;
  }
  function record(interval,cost){
    if(interval<1||interval>250)return;
    elapsed+=interval;
    work+=Math.min(cost,100);
    samples++;
    if(elapsed>=1250&&samples>=8){
      const mean=elapsed/samples,render=work/samples;
      if(mean>53||render>26){
        target=Math.max(.36,target-(mean>69||render>43 ? .21 : .12));
        fast=0;
      }else if(mean<43&&render<17){
        if(++fast>=3){target=Math.min(1,target+.08);fast=0}
      }else fast=0;
      elapsed=work=samples=0;
    }
    value+=Math.max(-.012,Math.min(.008,target-value));
  }
  return {record,reset,get value(){return value}};
}
