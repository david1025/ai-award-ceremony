// All choreography is pure time, shared by preview, seek and offline render.
const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return clamp(x*x*x*(x*(x*6-15)+10));};
export const HATCH_TIMING=Object.freeze({unlock:.55,openStart:.8,openEnd:2.15,liftStart:2.25,liftEnd:4.7,holdEnd:6});
export function hatchState(t){
 const aperture=smooth((t-HATCH_TIMING.openStart)/(HATCH_TIMING.openEnd-HATCH_TIMING.openStart));
 const lift=smooth((t-HATCH_TIMING.liftStart)/(HATCH_TIMING.liftEnd-HATCH_TIMING.liftStart));
 return {aperture,lift,locked:t<HATCH_TIMING.unlock,visible:t<HATCH_TIMING.liftStart?false:true,phase:t<.8?'机关启动':t<2.15?'金属光圈开启':t<2.25?'升降井解锁':t<4.7?'奖杯升起':t<6?'奖杯完整亮相':'荣耀展示',ringGlow:.12+.88*smooth((t-.35)/1.6)};
}
// At y<0 every trophy material is clipped, not just the body. The lift
// travels by its actual bounding-box height, not a fixed guessed distance.
export function liftY(lift,height){const remaining=1-clamp(lift);return remaining===0?0:-(height+.12)*remaining;}

// Keep the mechanism subdued until the award actually emerges.
export function revealLighting(t){const u=smooth((t-2.25)/2.45);const close=smooth((t-16)/3)*(1-smooth((t-24.5)/2));return {key:(28+162*u)*(1-.25*close),rim:(12+36*u)*(1-.15*close),fill:(.18+.94*u)*(1-.18*close),reflection:(.8+.64*u)*(1-.24*close),exposure:.92-.09*close,roughness:.28+.055*close};}
