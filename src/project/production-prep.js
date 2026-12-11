import {SCENE_PRESETS,EFFECT_PRESETS,PRESETS} from './ceremony-presets.js';
export function missingPresetAssignments(assets){
 const all=[...SCENE_PRESETS,...EFFECT_PRESETS.map(file=>[PRESETS[file].slot,file])];
 return all.filter(([id])=>!assets[id]?.duration);
}
export function productionOverview(report,assets){
 const voices=report.readyVoice.length+report.staleVoice.length+report.unverifiedVoice.length+report.missingVoice.length;
 return [
 ['配音',report.readyVoice.length+' / '+voices+' 已核对',report.missingVoice.length+' 缺失 · '+report.staleVoice.length+' 过期 · '+report.unverifiedVoice.length+' 未核对'],
 ['品牌 Logo',report.missingLogos.length?'缺失 '+report.missingLogos.length+' 个':'所需品牌齐全',report.missingLogos.join('、')],
 ['配乐与音效',missingPresetAssignments(assets).length?'可补齐 '+missingPresetAssignments(assets).length+' 个内置音轨':'推荐音轨齐全',report.muted?'当前静音':report.noMusic?'缺少背景音乐':'背景音乐已配置'],
 ['时间轴',report.duration+' 秒',report.warnings.length+' 段旁白超时']
 ];
}
export function exportDiagnostic(error){
 const message=String(error?.message||error||'未知错误');
 if(/编码|codec|H\.264|AAC|VP9|VP8/i.test(message))return '建议：使用桌面 Chrome/Edge，尝试30 FPS或WebM，并先执行3秒编码测试。';
 if(/内存|256MB|memory|allocation/i.test(message))return '建议：直接写入磁盘或选择分章节导出，关闭其他高内存页面。';
 if(/权限|permission|NotAllowed|磁盘|文件|disk/i.test(message+' '+error?.name))return '建议：检查目标目录权限和剩余空间，重新选择文件夹。';
 return '建议：先导出3秒样片定位问题，保留错误信息；若批量导出中断，可单独导出未完成章节。';
}
