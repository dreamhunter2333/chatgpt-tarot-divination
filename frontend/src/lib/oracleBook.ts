export interface OracleAnswer {
  number: number
  category: '行动' | '等待' | '破局' | '疗愈' | '洞察'
  text: string
  imagery: string
  hint: string
}

export const ORACLE_ANSWERS: OracleAnswer[] = [
  { number: 1, category: '行动', text: '现在就是最好的起点，先迈出第一步。', imagery: '春雷初动', hint: '不必等到万事俱备，行动本身会带来答案。' },
  { number: 2, category: '等待', text: '再等一等，风向即将转变。', imagery: '云开雾散', hint: '急于表态反而失去筹码，静观其变更有优势。' },
  { number: 3, category: '破局', text: '换一条路走，你会看见原本被遮挡的风景。', imagery: '柳暗花明', hint: '执着于旧方案只会内耗，不妨跳出固有框架。' },
  { number: 4, category: '洞察', text: '你心里其实早就有答案，只是还没敢承认。', imagery: '明镜照心', hint: '顺从第一直觉，往往比过度权衡更接近真相。' },
  { number: 5, category: '疗愈', text: '先照顾好自己，这件事没你想得那么紧迫。', imagery: '静水深流', hint: '精力恢复后，原本棘手的问题会自然缩小。' },
  { number: 6, category: '行动', text: '大胆开口，主动权正在向你倾斜。', imagery: '长风破浪', hint: '清晰表达你的需求，对方比你以为的更愿意配合。' },
  { number: 7, category: '等待', text: '暂缓决定，三天后再回看此事。', imagery: '月圆有时', hint: '情绪退潮后，你会看清真正值得投入的部分。' },
  { number: 8, category: '破局', text: '断舍离掉消耗你的那一环，好运自会流入。', imagery: '秋风扫叶', hint: '留出空白，新的机会才有位置进来。' },
  { number: 9, category: '洞察', text: '留意身边的细节，关键线索已经出现。', imagery: '草蛇灰线', hint: '不要忽略一次随口提及的建议或偶然的巧合。' },
  { number: 10, category: '行动', text: '结果会比你预想的更好，放心去做。', imagery: '旭日东升', hint: '保持当下节奏，把注意力放在交付本身。' },
  { number: 11, category: '疗愈', text: '允许事情不完美，也允许自己慢慢来。', imagery: '和风细雨', hint: '松弛感往往比紧绷的努力更容易招来顺遂。' },
  { number: 12, category: '破局', text: '不要独自硬扛，向值得信赖的人求助。', imagery: '孤木成林', hint: '贵人就在你熟悉的人脉圈里，开口便有回响。' },
  { number: 13, category: '等待', text: '时机尚未成熟，先把根基扎深。', imagery: '潜龙勿用', hint: '暗中积蓄实力，等到窗口打开时一举成型。' },
  { number: 14, category: '洞察', text: '表面的阻力，其实是替你挡掉了一次弯路。', imagery: '塞翁失马', hint: '退一步看全局，你会庆幸当下没有仓促成交。' },
  { number: 15, category: '行动', text: '把复杂的事情拆成一件今天就能完成的小事。', imagery: '积土成山', hint: '小胜会迅速重建你的掌控感与节奏。' },
  { number: 16, category: '破局', text: '明确划清边界，尊重才会随之而来。', imagery: '磐石之固', hint: '温和而坚定地说“不”，反而能保护这段关系。' },
  { number: 17, category: '疗愈', text: '过去的已经翻篇，不必再为旧账买单。', imagery: '轻舟过山', hint: '把目光收回到今天，轻装上阵才能走得更远。' },
  { number: 18, category: '洞察', text: '别只听对方说了什么，看对方实际做了什么。', imagery: '听言观行', hint: '事实与行动是最诚实的答案。' },
  { number: 19, category: '行动', text: '顺势而为，借力打力，事半功倍。', imagery: '顺水推舟', hint: '抓住眼前已经起势的趋势，不必逆风硬推。' },
  { number: 20, category: '等待', text: '保持沉默，有时候不回应是最有力的回应。', imagery: '大音希声', hint: '留白会让对方主动暴露真实意图。' },
  { number: 21, category: '破局', text: '重新核对你的核心目标，别被支线带偏。', imagery: '北斗定方', hint: '回到最初的出发点，砍掉不必要的枝节。' },
  { number: 22, category: '疗愈', text: '你已经做得足够好了，请给自己一点掌声。', imagery: '暖阳入怀', hint: '停止自我苛责，接纳当下的成长与收获。' },
  { number: 23, category: '洞察', text: '这是一次值得认真对待的转折信号。', imagery: '星移斗转', hint: '顺应变化而非抗拒变化，新周期正在开启。' },
  { number: 24, category: '行动', text: '去见想见的人，去做拖延已久的事。', imagery: '马到功成', hint: '当下的诚意会被温柔接住。' },
  { number: 25, category: '等待', text: '别急着下结论，还有一块关键拼图在路上。', imagery: '水落石出', hint: '过几天新信息到来，局势会豁然明朗。' },
  { number: 26, category: '破局', text: '先解决最让你害怕的那一步，其余迎刃而解。', imagery: '擒贼擒王', hint: '直面核心痛点，焦虑立刻减半。' },
  { number: 27, category: '疗愈', text: '出去走走，换个环境会让灵感重新流动。', imagery: '清风徐来', hint: '物理空间的转换，往往能瞬间松开思维死结。' },
  { number: 28, category: '洞察', text: '真正阻碍你的，不是能力，而是过度担忧。', imagery: '心魔自散', hint: '把最坏情况写下来，你会发现它完全可控。' },
  { number: 29, category: '行动', text: '果断答应，这次机会自带贵人运。', imagery: '凤鸣朝阳', hint: '不要因为谦虚而把属于你的舞台让出去。' },
  { number: 30, category: '等待', text: '守住手里的筹码，不要在情绪高点做承诺。', imagery: '静若处子', hint: '冷静沉淀一晚，明天再回复会稳妥得多。' },
  { number: 31, category: '破局', text: '把标准放宽一点，合作空间会瞬间打开。', imagery: '海纳百川', hint: '求同存异比追求满分更容易拿到结果。' },
  { number: 32, category: '洞察', text: '你所担心的事情，大概率不会发生。', imagery: '晴空万里', hint: '把精力从预演灾难转移到当下可做的事情上。' },
]

function secureRandomIndex(max: number): number {
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1)
    const limit = Math.floor(0xffffffff / max) * max
    let val = 0
    do {
      crypto.getRandomValues(buf)
      val = buf[0]
    } while (val >= limit)
    return val % max
  }
  return Math.floor(Math.random() * max)
}

export function drawOracleAnswer(): OracleAnswer {
  return ORACLE_ANSWERS[secureRandomIndex(ORACLE_ANSWERS.length)]
}

export function formatOracleSummary(answer: OracleAnswer): string {
  return `第 ${answer.number} 页（${answer.category} · ${answer.imagery}）：「${answer.text}」\n随页寄语：${answer.hint}`
}
