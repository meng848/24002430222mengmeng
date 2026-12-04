/**
 * 姓名：【孟梦】 | 学号：【24002430222】 | 时间：2026-12-04 | 大模型：DeepSeek-V4.1-Flash
 * AI 美食助手：有密钥时调用大模型，无密钥时按规则查询菜谱降级
 */
const meng_recipeModel = require('../models/meng_recipeModel');
const { meng_success, meng_fail } = require('../utils/meng_auth');

const meng_FLAVOR_WORDS = ['牛排', '牛肉', '沙拉', '轻食', '蛋糕', '烘焙', '咖啡', '拿铁', '川菜', '麻辣', '粤菜', '白切鸡', '披萨', '意面', '小炒', '西兰花'];

// 本地规则：命中关键词则按关键词检索，否则按收藏数推荐
async function meng_localAnswer(meng_question) {
  const meng_hit = meng_FLAVOR_WORDS.find((meng_word) => meng_question.includes(meng_word));
  let meng_list = [];
  if (meng_hit) {
    const meng_result = await meng_recipeModel.meng_findList({ meng_kw: meng_hit, meng_size: 3 });
    meng_list = meng_result.meng_list;
  }
  if (meng_list.length === 0) {
    const meng_result = await meng_recipeModel.meng_findList({ meng_size: 3 });
    meng_list = meng_result.meng_list;
  }

  const meng_names = meng_list.map((meng_item) => `《${meng_item.meng_title}》`).join('、');
  const meng_tips = meng_hit
    ? `根据你说的「${meng_hit}」，建议先看 ${meng_names}，注意火候与静置时间，配菜以清爽为主。`
    : `先从站内这几道菜入手：${meng_names}。新手建议选「简单」难度、烹饪 15 分钟以内的菜谱，先熟悉火候再进阶。`;
  return { meng_answer: meng_tips, meng_recipes: meng_list, meng_mode: 'local' };
}

// POST /api/ai/chat
async function meng_chat(req, res) {
  const meng_question = (req.body.meng_question || '').trim();
  if (!meng_question) return meng_fail(res, '请输入你想问的美食问题');
  if (meng_question.length > 300) return meng_fail(res, '问题过长，请控制在 300 字以内');

  const meng_key = process.env.AI_API_KEY;
  if (!meng_key) {
    try {
      const meng_local = await meng_localAnswer(meng_question);
      console.log('[MENG][ai] 未配置密钥，使用本地推荐模式');
      return meng_success(res, meng_local, '当前为本地推荐模式（未配置大模型密钥）');
    } catch (meng_err) {
      console.error('[MENG][ai] 本地推荐失败：', meng_err.message);
      return meng_fail(res, '本地推荐失败：' + meng_err.message);
    }
  }

  try {
    const meng_base = process.env.AI_BASE_URL || 'https://dashscope.aliyuncs.com/compatible-mode/v1';
    const meng_model = process.env.AI_MODEL || 'qwen-plus';
    const meng_resp = await fetch(`${meng_base}/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${meng_key}` },
      body: JSON.stringify({
        model: meng_model,
        messages: [
          {
            role: 'system',
            content: '你是「舌尖味道」家常美食网站的助手，请用中文回答，推荐 2-3 道家常菜并给出用料、火候与替代食材建议，控制在 200 字以内。'
          },
          { role: 'user', content: meng_question }
        ]
      })
    });
    const meng_data = await meng_resp.json();
    if (!meng_resp.ok) throw new Error(meng_data.error ? meng_data.error.message : '大模型接口返回异常');
    const meng_answer = meng_data.choices && meng_data.choices[0] ? meng_data.choices[0].message.content : '';
    console.log('[MENG][ai] 大模型调用成功');
    meng_success(res, { meng_answer, meng_mode: 'llm', meng_model }, '大模型回答成功');
  } catch (meng_err) {
    console.error('[MENG][ai] 大模型调用失败，降级本地推荐：', meng_err.message);
    const meng_local = await meng_localAnswer(meng_question);
    meng_success(res, { ...meng_local, meng_notice: '大模型调用失败，已切换本地推荐' }, '大模型调用失败，已降级本地推荐');
  }
}

module.exports = { meng_chat };
