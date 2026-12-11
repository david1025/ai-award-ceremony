// Frozen, manually checked source records. No third-party image/video is redistributed.
export const VERIFIED_SOURCES={
  "a01": {
    "id": "a01",
    "status": "公开发布与权重文件已核对",
    "urls": [
      "https://www.aboutamazon.com/amazon-ergo",
      "https://huggingface.co/Amazon-FMR/Ergo",
      "https://huggingface.co/Amazon-FMR/Ergo/blob/main/model-00001-of-00065.safetensors",
      "https://docs.aws.amazon.com/bedrock/latest/userguide/model-card-amazon-ergo-1-0-license.html"
    ],
    "facts": [
      "2026-12-01 发布",
      "Amazon Ergo Open-Weights License",
      "model-00001-of-00065.safetensors"
    ],
    "missing": "权重页可重绘；无需自行运行",
    "checked": "2026-12-11",
    "assetType": "公开资料事实摘录（非截图）"
  },
  "a02": {
    "id": "a02",
    "status": "官方能力已核对",
    "urls": [
      "https://dev.meta.ai/docs/muse-wonder",
      "https://dev.meta.ai/models/muse-wonder"
    ],
    "facts": [
      "muse-wonder-1.0",
      "跨文件修改及验证"
    ],
    "missing": "实测可选：任务单、文件 diff、测试输出",
    "checked": "2026-12-11",
    "assetType": "公开资料事实摘录（非截图）"
  },
  "a03": {
    "id": "a03",
    "status": "官方规格已核对；官方视频候选已定位",
    "urls": [
      "https://www.minimax.io/news/minimax-h3-open-source",
      "https://github.com/MiniMax-AI/MiniMax-H3/blob/main/assets/t2va.mp4",
      "https://github.com/MiniMax-AI/MiniMax-H3/blob/main/scripts/readme/reproducible-768p-t2va-request.sh",
      "https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/LICENSE"
    ],
    "facts": [
      "32 kHz stereo",
      "4–15 秒",
      "24 FPS"
    ],
    "missing": "官方样片包含配乐，未下载或授权；优先自制无音乐有声视频",
    "checked": "2026-12-11",
    "assetType": "公开资料事实摘录（非截图）"
  },
  "a04": {
    "id": "a04",
    "status": "官方实验已核对",
    "urls": [
      "https://z.ai/blog/glm-5.1?trk=public_profile__posts-text",
      "https://huggingface.co/zai-org/GLM-5.1/blob/main/README.md"
    ],
    "facts": [
      "SIFT-1M / Recall ≥ 95%",
      "600+ iterations；6,000+ tool calls",
      "21.5k QPS；50-turn best 3,547 QPS"
    ],
    "missing": "原始实验逐轮数据未下载；可用官方公布关键值重绘，不把 3,547 当成本轮初值",
    "checked": "2026-12-11",
    "assetType": "公开资料事实摘录（非截图）"
  },
  "a05": {
    "id": "a05",
    "status": "官方文件交付能力已核对",
    "urls": [
      "https://www.kimi.com/en/help/docs-and-sheets/docs-and-sheets-overview",
      "https://www.kimi.ai/help/agent/agent-overview"
    ],
    "facts": [
      "可下载和编辑 XLSX"
    ],
    "missing": "必需实测：中文会议纪要、表格、修改单元格",
    "checked": "2026-12-11",
    "assetType": "公开资料事实摘录（非截图）"
  },
  "a06": {
    "id": "a06",
    "status": "官方产品风格说明已核对",
    "urls": [
      "https://help.x.com/en/using-x/about-grok"
    ],
    "facts": [
      "幽默对话定位"
    ],
    "missing": "必需实测：原问题和真实一答，版本",
    "checked": "2026-12-11",
    "assetType": "公开资料事实摘录（非截图）"
  },
  "a07": {
    "id": "a07",
    "status": "官方视觉能力已核对",
    "urls": [
      "https://huggingface.co/tencent/Hy4",
      "https://www.tencent.com/tencent-launches-hy4-joining-the-ranks-of-the-worlds-leading-open-source-ai-models/"
    ],
    "facts": [
      "Hy4 支持文本与图像理解"
    ],
    "missing": "必需实测：实际视觉版本、折线图、原答",
    "checked": "2026-12-11",
    "assetType": "公开资料事实摘录（非截图）"
  },
  "a08": {
    "id": "a08",
    "status": "平台统计与两例社区衍生已核对",
    "urls": [
      "https://huggingface.co/blog/state-of-open-models-summer-2026?trk=article-ssr-frontend-pulse_little-text-block",
      "https://huggingface.co/vvsotnikov/Qwen3.6-27B-GGUF/blob/main/README.md?code=true",
      "https://huggingface.co/pt-ml/FineVine-Qwen3.5-35B-A3B-Vision-MLX-V18-6bit/blob/main/README.md"
    ],
    "facts": [
      "2026 年 1–7 月约 180–210 个新衍生仓库/日",
      "vvsotnikov/Qwen3.6-27B-GGUF：量化",
      "pt-ml/FineVine-Qwen3.5-35B-A3B-Vision-MLX-V18-6bit：微调"
    ],
    "missing": "可重绘已核对的 base_model 关系；无需额外录屏",
    "checked": "2026-12-11",
    "assetType": "公开资料事实摘录（非截图）"
  },
  "a09": {
    "id": "a09",
    "status": "两张官方模型卡已核对",
    "urls": [
      "https://huggingface.co/Qwen/Qwen3.6-27B",
      "https://huggingface.co/Qwen/Qwen3.5-35B-A3B"
    ],
    "facts": [
      "Qwen3.6-27B dense / image-text-to-text",
      "Qwen3.5-35B-A3B：35B total / 3B activated"
    ],
    "missing": "补一段 27B 看草图生成网页实测；不能用其他 Qwen 代际替代",
    "checked": "2026-12-11",
    "assetType": "公开资料事实摘录（非截图）"
  },
  "a10": {
    "id": "a10",
    "status": "发布说明已定位",
    "urls": [
      "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-5/"
    ],
    "facts": [
      "Gemini 3.5 Flash"
    ],
    "missing": "必需实测：小表、工具调用、核算与复查行",
    "checked": "2026-12-11",
    "assetType": "公开资料事实摘录（非截图）"
  },
  "a11": {
    "id": "a11",
    "status": "历史周榜精确行已核对",
    "urls": [
      "https://statvero.tech/models/usage/"
    ],
    "facts": [
      "deepseek/deepseek-v4.1-flash-20260910",
      "609700570 requests",
      "23475740355117 tokens",
      "2026-10-16—2026-10-22 UTC",
      "2026-10-23 captured；top20 cohort；OpenRouter CC BY 4.0",
      "snapshot f4bc9bc364105eabda3145e40069c2038b28a7c2bf660894c8728d07961630be"
    ],
    "missing": "已保存数据行；不需用户再截图",
    "checked": "2026-12-11",
    "assetType": "公开资料事实摘录（非截图）"
  },
  "a12": {
    "id": "a12",
    "status": "发布与模型卡/文件已核对",
    "urls": [
      "https://www.deepseek.com/en/news/deepseek-v4-1-flash/",
      "https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash?inference_provider=coreweave",
      "https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/blob/main/model-00035-of-00048.safetensors"
    ],
    "facts": [
      "2026-09-10 发布",
      "MIT；model-00035-of-00048.safetensors",
      "DeepSeek-V4.1-Flash: Pushing the Limits of KV Cache Compression"
    ],
    "missing": "仓库提交 SHA 与报告封面原图未取得；可先重绘",
    "checked": "2026-12-11",
    "assetType": "公开资料事实摘录（非截图）"
  },
  "a13": {
    "id": "a13",
    "status": "官方事实错误评估已核对（Astra/Sol 版本）",
    "urls": [
      "https://deploymentsafety.openai.com/gpt-6-2-astra-sol/hallucinations"
    ],
    "facts": [
      "2026-11-17",
      "1,000 份去标识历史报错对话",
      "按含至少一项重大错误的响应比例计；越低越好",
      "非全量 ChatGPT 错误率"
    ],
    "missing": "原始图的精确数值尚未取得；不编造分数；可选真实可复核错答",
    "checked": "2026-12-11",
    "assetType": "公开资料事实摘录（非截图）"
  },
  "a14": {
    "id": "a14",
    "status": "官方历史发布页已核对",
    "urls": [
      "https://ai.meta.com/blog/llama-4-multimodal-intelligence/"
    ],
    "facts": [
      "2025-04-05 Llama 4 Scout / Maverick"
    ],
    "missing": "补本地运行录屏，或使用场景重现",
    "checked": "2026-12-11",
    "assetType": "公开资料事实摘录（非截图）"
  },
  "a15": {
    "id": "a15",
    "status": "原论文及财报测试说明已核对",
    "urls": [
      "https://cs.stanford.edu/~knuth/papers/claude-cycles.pdf",
      "https://www.anthropic.com/claude-opus-5-5",
      "https://claude.com/resources/articles/using-claude-opus-5-5-as-your-daily-driver-for-knowledge-work"
    ],
    "facts": [
      "Knuth 2026-02-28；修订 2026-04-14",
      "odd m>1；3 directed Hamiltonian cycles",
      "Opus 5.5 财报测试逐项核对数字和引文"
    ],
    "missing": "论文构造可独立实现并校验；财报原报告未公开取得，不虚构",
    "checked": "2026-12-11",
    "assetType": "公开资料事实摘录（非截图）"
  }
};
