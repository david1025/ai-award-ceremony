import { Output, Mp4OutputFormat, WebMOutputFormat, BufferTarget, StreamTarget, CanvasSource, AudioBufferSource, canEncodeVideo, canEncodeAudio } from 'mediabunny';
import {exportSpec,frameTime} from './export-plan.js';
const yieldUI=()=>new Promise(r=>setTimeout(r,0));
const check=signal=>{if(signal?.aborted)throw new DOMException('已取消导出','AbortError');};
export async function checkCodecs({format,width,height,fps,bitrate,hasAudio}){
 const choices=format==='mp4'?['avc']:['vp9','vp8'];
 let codec,fullCodecString;
 for(const candidate of choices){
  // AVC level 4.2 supports 1080p60. Probe real device support at the requested rate.
  const strings=candidate==='avc'?['avc1.64002a','avc1.4d002a','avc1.42002a']:[undefined];
  for(const full of strings){
   if(full&&globalThis.VideoEncoder){const result=await VideoEncoder.isConfigSupported({codec:full,width,height,framerate:fps,bitrate,latencyMode:'quality',avc:{format:'avc'}}).catch(()=>null);if(!result?.supported)continue;}
   if(await canEncodeVideo(candidate,{width,height,bitrate,latencyMode:'quality',...(full?{fullCodecString:full}:{})}).catch(()=>false)){codec=candidate;fullCodecString=full;break;}
  }
  if(codec)break;
 }
 if(!codec)throw Error(format==='mp4'?'当前浏览器无法编码所选 H.264 参数，请尝试 Edge/Chrome、30 FPS 或明确选择 WebM。':'当前浏览器不支持 VP9/VP8 编码');
 const audioCodec=format==='mp4'?'aac':'opus';
 if(hasAudio&&!await canEncodeAudio(audioCodec,{numberOfChannels:2,sampleRate:48000,bitrate:192000}).catch(()=>false))throw Error('当前浏览器不支持 '+audioCodec.toUpperCase()+' 音频编码；请选择兼容格式或其他浏览器，不会静默丢弃音轨。');
 return {codec,fullCodecString,audioCodec};
}
// Every canvas frame is sampled at i/fps, independent of RAF or wall time.
// Use quality latency mode and await backpressure, never skip overdue frames.
export async function encodeMovie({canvas,renderFrame,seconds,fps=60,bitrate=16000000,format='mp4',audioBuffer=null,fileHandle=null,signal,onProgress=()=>{},codecs=null}){
 const spec=exportSpec(seconds,fps,bitrate);
 let file=null,output=null,finalized=false;
 check(signal);
 if(!fileHandle&&spec.estimatedBytes>256*1024*1024)throw Error('预计文件超过256MB，请使用直接保存到磁盘或分段导出。');
 const cfg=codecs||await checkCodecs({format,width:canvas.width,height:canvas.height,fps,bitrate,hasAudio:!!audioBuffer});
 check(signal);
 try{
  // Delay committing the FileSystemWritableFileStream until the muxer really
  // finalizes. Cancellation closes only the wrapper, then aborts the temp file.
  let target;
  if(fileHandle){
   file=await fileHandle.createWritable();
   target=new StreamTarget(new WritableStream({write:chunk=>file.write({type:'write',position:chunk.position,data:chunk.data})}));
  }else target=new BufferTarget();
  output=new Output({format:format==='mp4'?new Mp4OutputFormat({fastStart:file?'reserve':'in-memory'}):new WebMOutputFormat(),target});
  const video=new CanvasSource(canvas,{codec:cfg.codec,bitrate,latencyMode:'quality',keyFrameInterval:2,...(cfg.fullCodecString?{fullCodecString:cfg.fullCodecString}:{})});
  output.addVideoTrack(video,{frameRate:fps,maximumPacketCount:spec.frames+16});
  const sound=audioBuffer?new AudioBufferSource({codec:cfg.audioCodec,bitrate:192000}):null;
  if(sound)output.addAudioTrack(sound,{maximumPacketCount:Math.ceil(spec.duration*48000/256)+256});
  await output.start();
  const cancel=()=>{if(output.state==='started'||output.state==='pending')output.cancel().catch(()=>{});};
  signal?.addEventListener('abort',cancel,{once:true});
  try{
   const videoTask=async()=>{
    for(let i=0;i<spec.frames;i++){
     check(signal);renderFrame(frameTime(i,fps));
     await video.add(frameTime(i,fps),1/fps,{keyFrame:i%(fps*2)===0});
     if(i%6===0||i===spec.frames-1){onProgress(i+1,spec.frames,'video');await yieldUI();}
    }
    video.close();
   };
   const audioTask=async()=>{
    if(!sound)return;
    const rate=audioBuffer.sampleRate;
    for(let i=0;i<audioBuffer.length;i+=rate){
     check(signal);const n=Math.min(rate,audioBuffer.length-i);
     const part=new AudioBuffer({length:n,numberOfChannels:2,sampleRate:rate});
     for(let ch=0;ch<2;ch++)part.copyToChannel(audioBuffer.getChannelData(ch).subarray(i,i+n),ch);
     await sound.add(part);
    }
    sound.close();
   };
   // Concurrent producers permit muxer backpressure between the two tracks.
   const tasks=[videoTask(),audioTask()];try{await Promise.all(tasks);}catch(error){cancel();await Promise.allSettled(tasks);throw error;}check(signal);
   onProgress(spec.frames,spec.frames,'finalizing');await output.finalize();check(signal);
   if(file){await file.close();file=null;}
   finalized=true;
   return {spec,blob:fileHandle?null:new Blob([target.buffer],{type:format==='mp4'?'video/mp4':'video/webm'})};
  }finally{signal?.removeEventListener('abort',cancel);}
 }catch(e){
  if(output&&!finalized&&output.state!=='finalized'&&output.state!=='canceled')try{await output.cancel();}catch{}
  if(file)try{await file.abort();}catch{}
  throw e;
 }
}
