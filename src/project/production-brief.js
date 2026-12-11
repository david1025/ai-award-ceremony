import {VERIFIED_SOURCES} from './verified-sources.js';
// Source: docs/2026-ai-awards-production-brief.md. Do not claim real recordings.
export const PRODUCTION_BRIEF = [
  {
    "id": "a01",
    "brand": "Amazon Ergo",
    "title": "年度开放权重新秀奖",
    "winner": "Amazon Ergo",
    "model": "Ergo",
    "claim": "工程团队多了一种可以自行部署的选择",
    "narration": "十二月登场的 Ergo，把面向软件工程的模型权重交到了开发者手里。工程团队多了一种可以自行部署的选择。",
    "source": "Amazon 发布说明",
    "links": [
      "https://www.aboutamazon.com/amazon-ergo"
    ],
    "heading": "开放权重",
    "steps": [
      "发布材料",
      "权重入口",
      "模型卡与文件清单"
    ],
    "asOf": "2026-12-11",
    "mediaFile": null,
    "clip": null,
    "basis": "公开资料与官方评测；图解为自制，非节目实测",
    "mode": "示意",
    "status": "公开证据方案；无需新增实测"
  },
  {
    "id": "a02",
    "brand": "Muse Wonder",
    "title": "年度工程旗舰新秀奖",
    "winner": "Muse Wonder",
    "model": "muse-wonder-1.0",
    "claim": "跨文件修改，再验证这些改动",
    "narration": "Meta 的 Muse Wonder 面向软件工程任务，强调跨文件修改与验证。这个奖看重的是工程任务的完整性，而不是一次临时测试。",
    "source": "Meta 模型文档",
    "links": [
      "https://dev.meta.ai/docs/models"
    ],
    "heading": "跨文件工程",
    "steps": [
      "官方模型文档",
      "跨文件工程",
      "修改与验证"
    ],
    "asOf": "2026-12-11",
    "mediaFile": null,
    "clip": null,
    "basis": "公开资料与官方评测；图解为自制，非节目实测",
    "mode": "示意",
    "status": "公开证据方案；无需新增实测"
  },
  {
    "id": "a03",
    "brand": "MiniMax",
    "title": "年度声画生成奖",
    "winner": "MiniMax H3",
    "model": "H3",
    "claim": "原生生成画面和立体声",
    "narration": "海螺 H3 可以把画面和立体声放进同一次生成。它把声音从后期配音，变成视频创作本身的一部分。",
    "source": "MiniMax H3 发布说明",
    "links": [
      "https://www.minimax.io/news/minimax-h3-open-source",
      "https://github.com/MiniMax-AI/MiniMax-H3/blob/main/assets/t2va.mp4"
    ],
    "heading": "声画同步",
    "steps": [
      "场景提示",
      "生成画面",
      "左右声道"
    ],
    "asOf": "2026-12-11",
    "mediaFile": null,
    "clip": null,
    "basis": "公开资料与官方评测；图解为自制，非节目实测",
    "mode": "示意",
    "status": "官方样片可本地导入；发布权利待确认"
  },
  {
    "id": "a04",
    "brand": "GLM",
    "title": "年度持续优化奖",
    "winner": "GLM-5.1",
    "model": "GLM-5.1",
    "claim": "同一道数据库优化题，数百轮迭代",
    "narration": "GLM 五点一读取测试结果，再找下一个瓶颈，把修改、测试、找瓶颈的过程做了数百轮。",
    "source": "GLM-5.1 模型卡",
    "links": [
      "https://huggingface.co/zai-org/GLM-5.1/blob/main/README.md"
    ],
    "heading": "持续优化",
    "steps": [
      "修改查询",
      "重新测试",
      "定位下一处瓶颈"
    ],
    "asOf": "2026-12-11",
    "mediaFile": null,
    "clip": null,
    "basis": "公开资料与官方评测；图解为自制，非节目实测",
    "mode": "示意",
    "status": "公开证据方案；无需新增实测"
  },
  {
    "id": "a05",
    "brand": "Kimi",
    "title": "年度中文办公奖",
    "winner": "Kimi Agent",
    "model": "Kimi Agent / K2.5 办公评测",
    "claim": "办公智能体端到端交付可编辑文件",
    "narration": "今年 Kimi 把办公任务带出了聊天框。官方技术文章称，K2.5 在内部 AI Office 评测上较 K2 Thinking 提升百分之五十九点三，并支持端到端生成文档、表格和演示文稿。",
    "source": "Kimi K2.5 技术博客／产品帮助",
    "links": [
      "https://www.kimi.com/en/blog/kimi-k2-5",
      "https://www.kimi.com/en/help/docs-and-sheets/docs-and-sheets-overview"
    ],
    "heading": "办公评测与文件交付",
    "steps": [
      "AI Office Bench +59.3%",
      "K2 Thinking 为对照",
      "可编辑文件"
    ],
    "asOf": "2026-12-11",
    "mediaFile": null,
    "clip": null,
    "basis": "公开资料与官方评测；图解为自制，非节目实测",
    "mode": "示意",
    "status": "公开证据方案；无需新增实测"
  },
  {
    "id": "a06",
    "brand": "Grok",
    "title": "年度对话个性奖",
    "winner": "Grok",
    "model": "Grok 产品系列",
    "claim": "聊天有可以辨认的个性",
    "narration": "在越来越相似的聊天助手里，Grok 选择了鲜明的表达方式。官方产品介绍也强调幽默和不拘一格的对话风格。这个奖是我们对产品个性的编辑选择，不是一项统一能力排名。",
    "source": "Grok 产品说明",
    "links": [
      "https://help.x.com/en/using-x/about-grok"
    ],
    "heading": "对话个性",
    "steps": [
      "幽默",
      "鲜明表达",
      "编辑选择"
    ],
    "asOf": "2026-12-11",
    "mediaFile": null,
    "clip": null,
    "basis": "公开资料与官方评测；图解为自制，非节目实测",
    "mode": "示意",
    "status": "公开证据方案；无需新增实测"
  },
  {
    "id": "a07",
    "brand": "腾讯混元 Hy",
    "title": "年度视觉理解奖",
    "winner": "腾讯混元 Hy4",
    "model": "Hy4 Base / Hy4 flash Base",
    "claim": "Hy4 Base 视觉计数评测 90.6",
    "narration": "混元 Hy 四把文本和图像理解纳入新一代模型。在官方模型卡的视觉计数评测 CountBenchQA 四样本设置中，Hy 四 Base 得分九十点六，Flash Base 为八十六点六。这个奖看重的是视觉能力的拓展。",
    "source": "Hy4 模型卡",
    "links": [
      "https://huggingface.co/tencent/Hy4/blob/main/README_CN.md"
    ],
    "heading": "视觉理解",
    "steps": [
      "CountBenchQA",
      "Hy4 Base 90.6",
      "Hy4 flash Base 86.6"
    ],
    "asOf": "2026-12-11",
    "mediaFile": null,
    "clip": null,
    "basis": "公开资料与官方评测；图解为自制，非节目实测",
    "mode": "示意",
    "status": "公开证据方案；无需新增实测"
  },
  {
    "id": "a08",
    "brand": "Qwen",
    "title": "年度社区底座奖",
    "winner": "Qwen 家族",
    "model": "Qwen 家族",
    "claim": "约 180–210 个新衍生仓库／日",
    "narration": "一个底座有没有生命力，也看别人拿它做了什么。根据交接稿引用的 Hugging Face 年中观察，今年前七个月，千问衍生模型仓库每天大约增加一百八十到二百一十个。",
    "source": "Hugging Face 年中观察",
    "links": [
      "https://huggingface.co/blog/state-of-open-models-summer-2026"
    ],
    "heading": "社区衍生",
    "steps": [
      "底座模型",
      "base_model",
      "社区衍生仓库"
    ],
    "asOf": "2026-12-11",
    "mediaFile": null,
    "clip": null,
    "basis": "公开资料与官方评测；图解为自制，非节目实测",
    "mode": "示意",
    "status": "公开证据方案；无需新增实测"
  },
  {
    "id": "a09",
    "brand": "Qwen",
    "title": "年度中型模型设计奖",
    "winner": "Qwen3.6-27B 与 Qwen3.5-35B-A3B",
    "model": "Qwen3.6-27B；Qwen3.5-35B-A3B",
    "claim": "稠密与混合专家，两种中型模型设计",
    "narration": "千问三点六的二十七 B 稠密模型，在官方内部网页生成评测中获得一千四百八十七 Elo。三点五的三十五 B 混合专家模型则每个词元激活约三 B 参数。它们代表两种中型模型设计。激活参数不等于全部权重的显存需求。",
    "source": "Qwen 两张官方模型卡",
    "links": [
      "https://huggingface.co/Qwen/Qwen3.6-27B",
      "https://huggingface.co/Qwen/Qwen3.5-35B-A3B"
    ],
    "heading": "中型设计",
    "steps": [
      "QwenWebBench 1487 Elo",
      "稠密 27B",
      "MoE：35B 总量／3B 激活"
    ],
    "asOf": "2026-12-11",
    "mediaFile": null,
    "clip": null,
    "basis": "公开资料与官方评测；图解为自制，非节目实测",
    "mode": "示意",
    "status": "公开证据方案；无需新增实测"
  },
  {
    "id": "a10",
    "brand": "Gemini",
    "title": "年度快速智能体奖",
    "winner": "Gemini 3.5 Flash",
    "model": "Gemini 3.5 Flash",
    "claim": "Terminal-Bench 2.1：76.2%｜MCP Atlas：83.6%",
    "narration": "五月发布的 Gemini 三点五 Flash，让快速模型也能承担复杂任务。谷歌公布的 Terminal Bench 二点一成绩为百分之七十六点二，MCP Atlas 为百分之八十三点六。这是发布时的官方评测，不是年底综合排名。",
    "source": "Google 发布说明",
    "links": [
      "https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-5/"
    ],
    "heading": "智能体与工具评测",
    "steps": [
      "Terminal-Bench 2.1 76.2%",
      "MCP Atlas 83.6%",
      "2026.05.19"
    ],
    "asOf": "2026-12-11",
    "mediaFile": null,
    "clip": null,
    "basis": "公开资料与官方评测；图解为自制，非节目实测",
    "mode": "示意",
    "status": "公开证据方案；无需新增实测"
  },
  {
    "id": "a11",
    "brand": "DeepSeek",
    "title": "年度规模应用奖",
    "winner": "DeepSeek V4.1 Flash",
    "model": "V4.1 Flash · 20260910",
    "claim": "6.10 亿次请求｜OpenRouter 周榜",
    "narration": "只看 OpenRouter 上的一个版本，十月十六日至二十二日这七天，DeepSeek 四点一 Flash 约有六点一亿次请求。这个数字仅代表该平台与该版本的周榜记录。",
    "source": "Statvero 保存的 OpenRouter 周榜",
    "links": [
      "https://statvero.tech/models/usage/",
      "https://openrouter.ai/state-of-ai/2026"
    ],
    "heading": "周榜请求数",
    "steps": [
      "609,700,570 requests",
      "2026.10.16–10.22 UTC",
      "V4.1 Flash · 0910 版"
    ],
    "asOf": "2026-12-11",
    "mediaFile": null,
    "clip": null,
    "basis": "公开资料与官方评测；图解为自制，非节目实测",
    "mode": "示意",
    "status": "公开证据方案；无需新增实测"
  },
  {
    "id": "a12",
    "brand": "DeepSeek",
    "title": "年度开放技术资料奖",
    "winner": "DeepSeek V4.1 Flash",
    "model": "DeepSeek V4.1 Flash",
    "claim": "可以下载，也可以研究",
    "narration": "六亿次请求讲的是有多少次使用。换一个角度，开发者自己能拿到什么？权重、模型说明，还有可以顺着读下去的技术资料。",
    "source": "DeepSeek 模型仓库",
    "links": [
      "https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/blob/main/README.md"
    ],
    "heading": "开放技术资料",
    "steps": [
      "权重分片",
      "模型说明",
      "对应版本技术资料"
    ],
    "asOf": "2026-12-11",
    "mediaFile": null,
    "clip": null,
    "basis": "公开资料与官方评测；图解为自制，非节目实测",
    "mode": "示意",
    "status": "公开证据方案；无需新增实测"
  },
  {
    "id": "a13",
    "brand": "GPT",
    "title": "年度遗憾：事实核对",
    "winner": "GPT",
    "model": "GPT-6.2",
    "claim": "期待回答里的事实少让人核对一次",
    "narration": "我们今年对 GPT 有一个朴素的期待：回答里的事实，能少让人核对一次。对应版本的公开安全评估是核对的起点，这份遗憾是本节目的编辑选择。",
    "source": "GPT-6.2 对应版本安全评估",
    "links": [
      "https://deploymentsafety.openai.com/gpt-6-2-chatgpt/safety-overview"
    ],
    "heading": "事实核对",
    "steps": [
      "公开评估",
      "任务、版本、分母",
      "逐项核对原始资料"
    ],
    "asOf": "2026-12-11",
    "mediaFile": null,
    "clip": null,
    "basis": "公开资料与官方评测；图解为自制，非节目实测",
    "mode": "示意",
    "status": "公开证据方案；无需新增实测"
  },
  {
    "id": "a14",
    "brand": "Llama",
    "title": "年度致敬奖",
    "winner": "Llama",
    "model": "Llama 系列（历史累计）",
    "claim": "2025 年 4 月，Llama 系列下载突破 10 亿",
    "narration": "有些模型的价值不只在最新跑分。二〇二五年四月，Meta 宣布 Llama 下载量突破十亿次。它让更多人参与开放权重模型的部署和改造。这座奖致敬的是那段历史，不是今年的性能排名。",
    "source": "Meta LlamaCon 2025",
    "links": [
      "https://ai.meta.com/blog/llamacon-llama-news/",
      "https://ai.meta.com/blog/llama-4-multimodal-intelligence/"
    ],
    "heading": "历史下载里程碑",
    "steps": [
      "2025.04.29",
      "累计突破10亿下载",
      "非2026年度下载量"
    ],
    "asOf": "2026-12-11",
    "mediaFile": null,
    "clip": null,
    "basis": "公开资料与官方评测；图解为自制，非节目实测",
    "mode": "示意",
    "status": "公开证据方案；无需新增实测"
  },
  {
    "id": "a15",
    "brand": "Claude",
    "title": "年度研究与推理奖",
    "winner": "Claude Opus 系列",
    "model": "Opus 4.6；Opus 5.5",
    "claim": "两件作品，都留下可检查的过程",
    "narration": "在高德纳研究的一类三维有向网格里，Opus 四点六找到了一个构造。当每边点数是大于一的奇数，所有有向边能分成三条回路，每条都恰好经过每个点一次。另一次，Opus 五点五要从网页快照里翻出财报。评分程序逐项核对数字和引文。我们看重的是不只给出结论，还留下让别人能够检查的东西。",
    "source": "Knuth《Claude’s Cycles》；Anthropic 财报任务说明",
    "links": [
      "https://cs.stanford.edu/~knuth/papers/claude-cycles.pdf",
      "https://claude.com/resources/articles/using-claude-opus-5-5-as-your-daily-driver-for-knowledge-work"
    ],
    "heading": "研究与推理",
    "steps": [
      "奇数边长有向网格",
      "Opus 4.6 构造 / Knuth 整理与论证",
      "Opus 5.5 财报核对"
    ],
    "asOf": "2026-12-11",
    "mediaFile": null,
    "clip": null,
    "basis": "公开资料与官方评测；图解为自制，非节目实测",
    "mode": "示意",
    "status": "公开证据方案；无需新增实测"
  }
];
export const briefEntry=id=>PRODUCTION_BRIEF.find(x=>x.id===id);
export function awardEvidence(award){const e=briefEntry(award?.id);return e&&award.title===e.title&&award.winner===e.winner&&award.reason===e.claim?e:null;}
export function evidenceRegister(awards,media={}){return awards.map(a=>{const e=briefEntry(a.id),m=media[a.id]?.record;return {...e,verified:VERIFIED_SOURCES[a.id],...(m?{mediaFile:m.name,mediaSource:m.source,mediaDate:m.date,mediaBasis:m.basis,mode:'用户提供截图（未独立核验）'}:{}),active:!!awardEvidence(a),currentTitle:a.title,currentWinner:a.winner};});}

export const PREVIOUS_BRIEF_FIELDS={
  "a02": {
    "title": "年度工程旗舰新秀奖",
    "winner": "Muse Wonder",
    "reason": "跨文件修改，再验证这些改动",
    "narration": "Meta 的 Muse Wonder 面向软件工程任务，可以跨文件修改，再回头验证这些改动。这里是官方能力说明的示意，不是实测记录。"
  },
  "a03": {
    "title": "年度声画生成奖",
    "winner": "MiniMax H3",
    "reason": "原生生成画面和立体声",
    "narration": "海螺 H3 可以同时生成画面和立体声。这里展示的是原生声画生成流程示意，并非模型实际输出。"
  },
  "a05": {
    "title": "年度中文办公奖",
    "winner": "Kimi Agent",
    "reason": "中文会议记录变成可编辑的表格",
    "narration": "Kimi 智能体可以将中文资料整理成可继续编辑的文件。比如把周五交初稿写进截止日期栏。这里是办公流程示意。"
  },
  "a06": {
    "title": "年度对话个性奖",
    "winner": "Grok",
    "reason": "聊天有可以辨认的个性",
    "narration": "我们想给 Grok 出一道小题：用一句话安慰一个刚把周一当成周五的人。这是创作者的风格奖，实际回答留待录制。"
  },
  "a07": {
    "title": "年度图表理解奖",
    "winner": "腾讯混元 Hy4",
    "reason": "读横轴、图例与线段",
    "narration": "图上哪一段降得最快？混元 Hy 四需要同时读懂横轴、图例和线段，才能回答这一题。这里是自制题目示意，尚未展示实测答案。"
  },
  "a09": {
    "title": "年度中型模型设计奖",
    "winner": "Qwen3.6-27B 与 Qwen3.5-35B-A3B",
    "reason": "稠密与混合专家，两种中型模型设计",
    "narration": "千问三点六的二百七十亿参数版本能看草图、写代码。三点五的三百五十亿混合专家模型走了另一条路：每个词元只激活约三十亿参数。激活参数并不等于整套权重的显存需求。"
  },
  "a10": {
    "title": "年度快速智能体奖",
    "winner": "Gemini 3.5 Flash",
    "reason": "把查找、核算和交付连接起来",
    "narration": "Flash 的看点，是能把几步工作接起来。先找出表里的异常，再调用工具核算，最后把要复查的行交回来。这里是任务流程示意。"
  },
  "a14": {
    "title": "年度致敬奖",
    "winner": "Llama",
    "reason": "记住第一次在自己的机器上等到模型回话",
    "narration": "很多人记得第一次在自己的机器上等到模型回话。今晚，这座奖留给让这种体验走进更多开发者日常的 Llama。"
  }
};
