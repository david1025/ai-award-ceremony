// Assets are bundled under public/; base supports GitHub Pages subpaths.
export const PRESETS=Object.freeze({
 'five-armies.ogg':{slot:'music',title:'Five Armies'},
 'space-ambient.ogg':{slot:'music',title:'Observing the Star'},
 'ceremony-reveal.wav':{slot:'winner',title:'荣耀揭晓'},
 'hatch-metal.wav':{slot:'fx:hatch',title:'机械光圈开启'},
 'trophy-rise.wav':{slot:'fx:lift',title:'荣耀升起'},
 'suspense-drums.wav':{slot:'fx:suspense',title:'悬念鼓点'},
 'ceremony-applause.wav':{slot:'fx:applause',title:'合成掌声'},
 'award-fanfare.ogg':{slot:'winner',title:'Award Fanfare'}
});
export const DEFAULT_PRESETS=Object.freeze(['five-armies.ogg','ceremony-reveal.wav']);
export function presetUrl(base,file){
 if(!Object.hasOwn(PRESETS,file))throw Error('未知典礼音频');
 return base+'audio/ceremony/'+file;
}
export async function fetchPreset(base,file,fetcher=fetch){
 const url=presetUrl(base,file),response=await fetcher(url);
 if(!response.ok)throw Error('内置音频读取失败：'+file);
 const blob=await response.blob();
 if(!blob.size||blob.size>50*1024*1024)throw Error('内置音频大小无效：'+file);
 return {id:PRESETS[file].slot,name:file,blob};
}

// Reuse licensed bundled recordings; no new external media or TTS costs.
export const SCENE_PRESETS=Object.freeze([['music:opening','space-ambient.ogg'],['music:intro','five-armies.ogg'],['music:recap','space-ambient.ogg'],['music:award','space-ambient.ogg'],['music:finale','five-armies.ogg'],['music:closing','space-ambient.ogg'],['winner','ceremony-reveal.wav']]);

export const EFFECT_PRESETS=Object.freeze(["hatch-metal.wav","trophy-rise.wav","suspense-drums.wav","ceremony-applause.wav"]);
