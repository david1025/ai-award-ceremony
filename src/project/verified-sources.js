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
    "status": "官方能力说明；无需用户实测",
    "urls": [
      "https://dev.meta.ai/docs/muse-wonder",
      "https://dev.meta.ai/models/muse-wonder"
    ],
    "facts": [
      "muse-wonder-1.0",
      "跨文件修改及验证"
    ],
    "missing": "无需新增实测；保留公开来源和评测口径",
    "checked": "2026-12-11",
    "assetType": "公开资料事实摘录（非截图）"
  },
  "a03": {
    "id": "a03",
    "status": "官方 T2VA 样片已收到（用户提供文件）",
    "urls": [
      "https://github.com/MiniMax-AI/MiniMax-H3/blob/main/assets/t2va.mp4",
      "https://github.com/MiniMax-AI/MiniMax-H3/blob/main/scripts/readme/reproducible-768p-t2va-request.sh",
      "https://huggingface.co/MiniMaxAI/MiniMax-H3/blob/main/LICENSE"
    ],
    "facts": [
      "用户提供 t2va.mp4：1344×768，24fps，10.125s，AAC 32kHz stereo",
      "SHA256 d66903241362e224085cc93f7a5e70fba6ab378d0ac6ff6af83acf2559849a42",
      "本地剪辑 4.5–7.5 秒；模型许可与第三方素材再发布权须核验"
    ],
    "missing": "本地导入官方样片；公开发布前确认使用权，不需生成额度",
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
    "status": "公开办公评测与产品能力",
    "urls": [
      "https://www.kimi.com/en/blog/kimi-k2-5",
      "https://www.kimi.com/en/help/docs-and-sheets/docs-and-sheets-overview"
    ],
    "facts": [
      "K2.5 相对 K2 Thinking：AI Office Bench +59.3%（官方正文，非绝对分数）",
      "官方图像替代文字与正文有差异，以正文为准",
      "General Agent Bench +24.3%（官方正文）"
    ],
    "missing": "无需新增实测；保留公开来源和评测口径",
    "checked": "2026-12-11",
    "assetType": "公开资料事实摘录（非截图）"
  },
  "a06": {
    "id": "a06",
    "status": "官方产品定位；编辑风格奖",
    "urls": [
      "https://help.x.com/en/using-x/about-grok"
    ],
    "facts": [
      "幽默与鲜明表达；不作量化排名"
    ],
    "missing": "无需新增实测；保留公开来源和评测口径",
    "checked": "2026-12-11",
    "assetType": "公开资料事实摘录（非截图）"
  },
  "a07": {
    "id": "a07",
    "status": "官方视觉计数评测",
    "urls": [
      "https://huggingface.co/tencent/Hy4/blob/main/README_CN.md"
    ],
    "facts": [
      "CountBenchQA 4-shot：Hy4 Base 90.6；Hy4 flash Base 86.6",
      "非图表推理；非端侧产品得分"
    ],
    "missing": "无需新增实测；保留公开来源和评测口径",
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
    "status": "官方模型卡与网页生成评测",
    "urls": [
      "https://huggingface.co/Qwen/Qwen3.6-27B",
      "https://huggingface.co/Qwen/Qwen3.5-35B-A3B"
    ],
    "facts": [
      "QwenWebBench（内部 Elo）：Qwen3.6-27B 1487；Qwen3.5-27B 1068",
      "Qwen3.5-35B-A3B：35B total / 3B activated"
    ],
    "missing": "无需新增实测；保留公开来源和评测口径",
    "checked": "2026-12-11",
    "assetType": "公开资料事实摘录（非截图）"
  },
  "a10": {
    "id": "a10",
    "status": "Google 2026-05-19 发布评测",
    "urls": [
      "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-5/"
    ],
    "facts": [
      "Terminal-Bench 2.1 76.2%",
      "MCP Atlas 83.6%",
      "GDPval-AA 1656 Elo",
      "官方发布时点，非年底最新排名"
    ],
    "missing": "无需新增实测；保留公开来源和评测口径",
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
    "status": "官方评估口径；无需新增实测",
    "urls": [
      "https://deploymentsafety.openai.com/gpt-6-2-astra-sol/hallucinations"
    ],
    "facts": [
      "2026-11-17",
      "1,000 份去标识历史报错对话",
      "按含至少一项重大错误的响应比例计；越低越好",
      "非全量 ChatGPT 错误率"
    ],
    "missing": "无需新增实测；保留公开来源和评测口径",
    "checked": "2026-12-11",
    "assetType": "公开资料事实摘录（非截图）"
  },
  "a14": {
    "id": "a14",
    "status": "Meta 2025 年 LlamaCon 历史里程碑",
    "urls": [
      "https://ai.meta.com/blog/llamacon-llama-news/"
    ],
    "facts": [
      "2025-04-29 宣布累计突破 10 亿下载",
      "非 2026 年度下载量；非独立用户数"
    ],
    "missing": "无需新增实测；保留公开来源和评测口径",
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
