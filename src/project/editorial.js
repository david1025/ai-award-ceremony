// 2026 year-end editorial draft. Sources checked on 2026-12-11.
// Each award pairs a screen citation with a separately timed spoken citation.
export const AWARD_SCRIPTS = [
 // https://www.aboutamazon.com/amazon-ergo
 ['年度开源新面孔奖', 'Amazon Ergo',
  '十二月登场，开放权重，给工程团队多一个能自己部署的选择。',
  '十二月，亚马逊发布了面向软件工程的 Ergo，并开放了模型权重。团队可以自己部署，也可以用自己的数据微调。'],
 // https://dev.meta.ai/docs/models
 ['年度旗舰新势力奖', 'Muse Wonder',
  '从 Muse Spark 到 Muse Wonder，Meta 再把重心推向长程工程任务。',
  '四月有 Spark，十月有 Wonder。Meta 这一年里接连推出新模型，把旗舰的目标放在了需要持续推进的软件工程任务上。'],
 // https://www.minimax.io/news/minimax-h3-open-source
 ['年度多模态创新奖', 'MiniMax',
  '画面与立体声一起生成，让声音从一开始就成为视频的一部分。',
  '海螺 H3 能带着声音一起生成视频。创作者写一段场景时，可以把画面、对白和环境声放进同一份创作要求里。'],
 // https://z.ai/blog/glm-5.1
 ['年度代码与工程能力奖', 'GLM',
  '同一道数据库优化题，六百多轮测试与修改。',
  '在智谱公开的实验里，GLM 为了让数据库查得更快，改一轮、测一轮，迭代六百多次。工程里最难得的，往往是继续找瓶颈。'],
 // https://www.kimi.com/en/help/agent/agent-overview
 ['年度中文之光奖', 'Kimi',
  '让中文资料走出聊天框，变成能继续编辑的文档和表格。',
  '今年，Kimi 把办公任务做进了智能体。一堆中文材料，可以整理成接下来还能编辑的文档和表格。'],
 // https://help.x.com/en/using-x/about-grok
 ['年度幽默敢说奖', 'Grok',
  '让聊天有了自己的语气，有时还能接住你的梗。',
  '同一个问题，有的助手先给提纲，Grok 有时先接个梗。这个奖颁给它让人一耳朵就能认出的聊天风格。'],
 // https://www.tencent.com/zh-cn/articles/2202320.html
 // https://huggingface.co/tencent/Hy4/blob/main/README_CN.md
 ['年度稳步进取奖', '腾讯混元 Hy',
  '从 Hy3 到 Hy4，混元继续补上图像理解这一步。',
  '从春天的混元三，到下半年的混元四，腾讯给新一代旗舰补上了图像理解。截图和文字可以一起交给模型处理。'],
 // https://huggingface.co/blog/state-of-open-models-summer-2026
 ['年度最佳开源生态奖', 'Qwen',
  '许多开发者选千问做底座，再训练出自己的版本。',
  '看一个模型的生态，要看别人用它做出了什么。Hugging Face 的观察里，千问成了许多社区微调和衍生模型的底座。'],
 // https://huggingface.co/Qwen/Qwen3.6-27B
 ['年度最强中小模型奖', 'Qwen',
  '千问三点六的 27B 版本，把看图和写代码放进更易自部署的体量。',
  '千问三点六的二百七十亿参数版本，能看图，也能写代码。想自己部署的团队，多了一个更轻的选择。'],
 // https://blog.google/innovation-and-ai/models-and-research/gemini-models/gemini-3-5/
 ['年度最大黑马奖', 'Gemini',
  'Gemini 3.5 Flash，让快速档也能承担多步骤任务。',
  '今年最让我们改观的是 Flash。到了三点五，谷歌把它用在智能体工具里：写代码、调用工具，接着把下一步做下去。'],
 // https://deepseek.com/en/news/deepseek-v4-1-flash/
 ['年度性价比之王奖', 'DeepSeek',
  '重复读同一份长资料，缓存和错峰计价能省下调用开支。',
  '深度求索把长任务里的缓存做小，也下调了接口价格。能错峰跑的批量任务，低峰时段还能按高峰费率的一半计价。'],
 // https://huggingface.co/deepseek-ai/DeepSeek-V4.1-Flash/blob/main/README.md
 ['年度开源先锋奖', 'DeepSeek',
  '权重与技术报告一起发布，社区有材料复现，也有空间接着改。',
  '这一次我们看它留下了什么。深度求索把模型权重和技术报告一并公开，让开发者有材料部署、研究，再接着改。'],
 // https://deploymentsafety.openai.com/gpt-6-2-chatgpt/safety-overview
 ['年度最失望奖', 'GPT',
  '难题能做得很精彩，日常答案的事实核对仍是痛点。',
  'GPT 今年有亮眼进步。可到了事实密集的提问，官方评测仍记录了错误。对我们来说，最想看到的进步，是少核对一次答案。'],
 // https://ai.meta.com/blog/llama-4-multimodal-intelligence/
 // https://ai.meta.com/research/
 ['年度时代的眼泪奖', 'Llama',
  '在 Meta 的新旗舰换成 Muse 的这一年，记住曾让更多人能自己跑模型的 Llama。',
  '今年，Meta 把旗舰的聚光灯转向了 Muse。我们把这座奖留给 Llama，也留给许多人第一次把大模型跑在自己机器上的那个时刻。'],
 // https://www.anthropic.com/claude-opus-5-5
 ['年度最佳综合性能奖', 'Claude',
  '能写代码，也能查原始资料，把长任务做成经得起复查的交付。',
  '综合能力，我们看的是一件事能不能有始有终。在官方公开的测试里，Claude Opus 五点五要从网页里找到不容易找的财报，再写成一份报告，里面的数字和引文逐项核对。它也能写代码、改工程。我们把最后一座奖给 Claude，看重的是它能在不同任务之间切换，并把结果交到人手里。']
];

export const SEGMENT_NARRATION = {
 // https://arxiv.org/abs/2605.20695 — human-verified account of the counterexample
 // https://www.sec.gov/Archives/edgar/data/1601830/000160183026000144/a3q26finaldeck_rxrx.htm
 // https://openai.com/index/inside-our-in-house-data-agent/
 opening: '一个提出近八十年的几何猜想，今年，模型找到了反例。AI 辅助发现的一款候选药，公布了二期临床数据。做分析时，也有团队开始用 AI 找表、查数据。二零二六，哪些进步值得记住？欢迎来到大模型年度颁奖盛典。',
 intro: '今晚我们要颁十五座奖。有的奖给写代码和做工程的模型，有的给开发者可以自己部署的模型。也有几座奖，留给那些让人意外、失望，却值得认真谈一谈的名字。每颁一座，我们都说说为什么。',
 recap: '年初，模型开始把资料整理成能编辑的文档。春天，代码智能体反复跑测试、改方案。到了夏天，生成的视频可以自带声音。年末，开发者又多了可以自己部署的模型。',
 rules: '这份年度观察依据公开记录，也有我们的取舍。接下来，每个奖都说说理由。',
 closing: '今晚，有新面孔第一次站上舞台，也有老名字值得再念一遍。从一张表、一段代码，到一道多年无人解开的题，这一年的进步都有具体的样子。谢谢每一位把工作往前推了一步的人。我们二零二七年再见。'
};
