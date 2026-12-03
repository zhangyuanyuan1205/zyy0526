/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * AI 物资参谋控制器：调用硅基流动大模型生成结构化物资清单，失败时降级为本地规则清单
 */
require('dotenv').config();

const zhang_AI_TIMEOUT = 20000;

// 本地规则清单（模型不可用时的降级方案）
function zhang_fallbackList(zhang_people, zhang_members, zhang_disaster) {
  const zhang_list = [
    { category: '饮用水', item: '瓶装饮用水 ' + (zhang_people * 3) + ' 升/天 × 3 天', reason: '每人每天约需 3 升饮用水，按 72 小时准备' },
    { category: '食品', item: '压缩饼干、罐头、能量棒各 ' + zhang_people + ' 份', reason: '免烹调高热量食品便于断水断电时食用' },
    { category: '照明', item: '手电筒 ' + (zhang_people > 2 ? 2 : 1) + ' 支 + 备用电池', reason: '停电时提供照明并可用于发出求救信号' },
    { category: '通讯', item: '充满电的充电宝与数据线', reason: '保障手机通讯与接收预警信息' },
    { category: '急救', item: '家庭急救包（含止血带、创可贴、碘伏）', reason: '处理外伤与常见急症' },
    { category: '证件', item: '身份证、保单复印件与少量现金', reason: '灾后身份核验与临时生活所需' },
    { category: '求救', item: '应急口哨与反光背心', reason: '体力不足时口哨比呼喊更有效' }
  ];

  if (zhang_members.includes('老人')) {
    zhang_list.push({ category: '药品', item: '老人常用处方药 7 日量 + 病历摘要', reason: '老年人需持续用药，灾后购药不便' });
    zhang_list.push({ category: '辅助', item: '老花镜、助听器备用电池', reason: '保障老年人基本生活与沟通能力' });
  }
  if (zhang_members.includes('儿童')) {
    zhang_list.push({ category: '儿童', item: '婴幼儿奶粉、纸尿裤与安抚玩具', reason: '满足儿童特殊生理与情绪需求' });
  }
  if (zhang_members.includes('孕妇')) {
    zhang_list.push({ category: '孕产', item: '产检资料、孕妇营养补充剂', reason: '孕妇需要额外的营养与医疗关注' });
  }
  if (zhang_members.includes('行动不便者')) {
    zhang_list.push({ category: '辅助', item: '折叠轮椅或助行器、护理垫', reason: '保障行动不便成员紧急转移' });
  }
  if (zhang_members.includes('宠物')) {
    zhang_list.push({ category: '宠物', item: '宠物粮 3 日量、牵引绳与便携水碗', reason: '安置点可能无法提供宠物物资' });
  }

  const zhang_disasterItems = {
    '地震': { category: '防震', item: '安全帽或硬质头盔、防尘口罩', reason: '防范余震坠物与粉尘吸入' },
    '火灾': { category: '消防', item: '灭火毯、防烟面罩、逃生绳', reason: '高层住户需具备初期灭火与逃生能力' },
    '洪涝': { category: '防汛', item: '救生衣、防水袋、雨衣', reason: '洪涝转移时需要漂浮与防水装备' },
    '台风': { category: '防台', item: '门窗加固胶带、防水胶布', reason: '台风期间加固门窗防止玻璃碎裂' },
    '暴雨': { category: '防汛', item: '雨衣、防水鞋套、应急雨披', reason: '暴雨内涝时保持体温与行动能力' },
    '燃气泄漏': { category: '燃气', item: '燃气报警器、手电（非明火）', reason: '及时发现泄漏并安全照明' }
  };
  if (zhang_disasterItems[zhang_disaster]) {
    zhang_list.push(zhang_disasterItems[zhang_disaster]);
  }

  return zhang_list;
}

// 调用硅基流动 Chat Completions
async function zhang_callModel(zhang_people, zhang_members, zhang_disaster) {
  const zhang_apiKey = process.env.AI_API_KEY;
  if (!zhang_apiKey) {
    throw new Error('未配置 AI_API_KEY');
  }
  const zhang_base = (process.env.AI_BASE_URL || 'https://api.siliconflow.cn').replace(/\/$/, '');
  const zhang_model = process.env.AI_MODEL || 'deepseek-ai/DeepSeek-V4-Flash';

  const zhang_prompt = [
    '请为以下家庭生成应急物资清单：',
    '家庭人数：' + zhang_people + ' 人',
    '成员构成：' + (zhang_members.length ? zhang_members.join('、') : '普通成年人'),
    '所在地区主要灾害类型：' + zhang_disaster,
    '要求：只输出 JSON 数组，不要输出任何解释文字或 Markdown 代码块。',
    '数组元素格式：{"category":"分类","item":"具体物资与数量","reason":"准备理由（20字以内）"}',
    '数量控制在 8 到 12 条，覆盖饮用水、食品、照明、急救、证件与灾种专项物资。'
  ].join('\n');

  const zhang_controller = new AbortController();
  const zhang_timer = setTimeout(() => zhang_controller.abort(), zhang_AI_TIMEOUT);

  try {
    const zhang_response = await fetch(zhang_base + '/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + zhang_apiKey
      },
      body: JSON.stringify({
        model: zhang_model,
        messages: [
          { role: 'system', content: '你是应急管理领域的物资准备专家，回答必须严格为 JSON 数组。' },
          { role: 'user', content: zhang_prompt }
        ],
        temperature: 0.3,
        max_tokens: 1200
      }),
      signal: zhang_controller.signal
    });

    if (!zhang_response.ok) {
      const zhang_text = await zhang_response.text();
      throw new Error('模型接口返回 ' + zhang_response.status + '：' + zhang_text.slice(0, 120));
    }

    const zhang_result = await zhang_response.json();
    const zhang_content = String(zhang_result.choices && zhang_result.choices[0] && zhang_result.choices[0].message
      ? zhang_result.choices[0].message.content
      : '');

    const zhang_start = zhang_content.indexOf('[');
    const zhang_end = zhang_content.lastIndexOf(']');
    if (zhang_start < 0 || zhang_end < zhang_start) {
      throw new Error('模型返回内容不是 JSON 数组');
    }

    const zhang_parsed = JSON.parse(zhang_content.slice(zhang_start, zhang_end + 1));
    if (!Array.isArray(zhang_parsed) || !zhang_parsed.length) {
      throw new Error('模型返回的清单为空');
    }

    return zhang_parsed
      .filter((zhang_item) => zhang_item && zhang_item.item)
      .map((zhang_item) => ({
        category: String(zhang_item.category || '通用').slice(0, 20),
        item: String(zhang_item.item || '').slice(0, 80),
        reason: String(zhang_item.reason || '').slice(0, 60)
      }))
      .slice(0, 12);
  } finally {
    clearTimeout(zhang_timer);
  }
}

// POST /api/ai/checklist
async function zhang_generateChecklist(zhang_req, zhang_res) {
  try {
    const zhang_people = parseInt(zhang_req.body.people, 10) || 1;
    const zhang_disaster = String(zhang_req.body.disaster || '地震').trim();
    let zhang_members = zhang_req.body.members;
    if (!Array.isArray(zhang_members)) {
      zhang_members = [];
    }
    zhang_members = zhang_members.map((zhang_m) => String(zhang_m)).slice(0, 6);

    if (zhang_people < 1 || zhang_people > 10) {
      return zhang_res.json({ code: 4001, msg: '家庭人数需在 1-10 人之间', data: null });
    }

    try {
      const zhang_list = await zhang_callModel(zhang_people, zhang_members, zhang_disaster);
      console.log('[AI 物资参谋] 模型生成成功，共 ' + zhang_list.length + ' 条');
      return zhang_res.json({
        code: 0,
        msg: 'AI 物资清单生成成功',
        data: {
          source: 'llm',
          model: process.env.AI_MODEL || 'deepseek-ai/DeepSeek-V4-Flash',
          people: zhang_people,
          members: zhang_members,
          disaster: zhang_disaster,
          list: zhang_list
        }
      });
    } catch (zhang_modelErr) {
      console.error('[AI 物资参谋] 模型调用失败，启用本地降级清单：', zhang_modelErr.message);
      return zhang_res.json({
        code: 0,
        msg: 'AI 服务暂不可用，已降级为本地规则清单（' + zhang_modelErr.message + '）',
        data: {
          source: 'fallback',
          model: '本地规则清单',
          people: zhang_people,
          members: zhang_members,
          disaster: zhang_disaster,
          list: zhang_fallbackList(zhang_people, zhang_members, zhang_disaster)
        }
      });
    }
  } catch (zhang_err) {
    console.error('[AI 物资参谋] 处理失败：', zhang_err.message);
    zhang_res.json({ code: 5006, msg: 'AI 物资参谋服务异常：' + zhang_err.message, data: null });
  }
}

module.exports = { zhang_generateChecklist };
