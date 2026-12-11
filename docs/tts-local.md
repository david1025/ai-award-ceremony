# V0.3.0 本地 AI 配音工作台

## 启动（macOS / Linux / Windows）

需要 Node.js 22、Python 3.9+。本地服务仅监听 127.0.0.1，静态网页和 TTS 接口同源，无需跨域代理、第三方 Python 依赖或公网部署。

    git clone https://github.com/david1025/ai-award-ceremony.git
    cd ai-award-ceremony
    npm install
    npm run build
    python3 server/tts_server.py --ask-key

Windows 可以用 `py -3 server/tts_server.py --ask-key`。在终端输入 Token Plan Key（不回显，不写入文件）。打开 http://127.0.0.1:8765/。

普通按量 API：`python3 server/tts_server.py --provider payg --ask-key`。也可以预先在进程环境配置 QWEN_TOKEN_PLAN_KEY（或 ANTHROPIC_AUTH_TOKEN）与 QWEN_API_KEY，直接启动脚本。不要把密钥写入 Git、HTML、项目备份或聊天。

## 配音

在旁白面板检查服务，选择接口、模型、音色，先试听一小段，再生成当前阶段、当前片段或全部。Token Plan 默认 qwen-audio-3.0-tts-plus / longanhuan_v3.6；普通 API 默认 3.1-plus，实际音色与权限以账号为准。每次生成前显示请求段数和字符数。批量串行，失败保留已生成内容，不自动重试。缓存位于 .tts-cache，按接口、模型、音色和文本哈希复用；清理该目录会失去缓存，后续可能重新计费。缓存和音频属于本地项目数据，应妥善保存。

15 个奖项各 3 段，加 5 个独立章节，默认共 50 段。生成后音频进入浏览器 IndexedDB，与原音轨共用预览、离线混音和项目备份。分阶段音频优先于旧整段旁白；删除所有该奖项的分阶段素材后恢复整段旁白。当前时间槽沿用现有时间轴，过长时会提示并截断播放，尚未实现逐阶段自动延时或真实语音字幕时间戳。先试听后调整文字，勿直接导出整片。

GitHub Pages 仍可手动导入；其浏览器存储与 localhost 相互独立。若已有项目和 Logo，先在旧网页导出项目 JSON，再在本地工作台恢复。密钥不包含在备份中。

接口依据：
- https://platform.qianwenai.com/docs/token-plan/best-practices/speech-synthesis
- https://platform.qianwenai.com/docs/api-reference/speech-synthesis/qwen-audio-tts/http-api

测试：`npm run test:project`、`npm run test:tts`（Windows 可使用 py -3 -m unittest discover -s server -p "test_*.py"）、`npm run build`、`npm run test:browser`。模拟 TTS 返回音频，无真实调用。
