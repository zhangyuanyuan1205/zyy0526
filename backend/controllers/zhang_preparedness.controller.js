/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 安立方指数与演练控制器
 * 指数算法：物资储备 30 + 知识掌握 25 + 路线熟悉 20 + 演练参与 15 + 信息更新 10 = 100
 */
const zhang_preparedModel = require('../models/zhang_prepared.model');
const zhang_userModel = require('../models/zhang_user.model');
const { zhang_formatTime } = require('../utils/zhang_date.util');

const zhang_MATERIAL_KEYS = ['water', 'food', 'kit', 'flashlight'];
const zhang_ALLOWED_KEYS = ['water', 'food', 'kit', 'flashlight', 'route_marked', 'route_viewed', 'alert_read'];

// 四舍五入到一位小数
function zhang_round(zhang_n) {
  return Math.round(zhang_n * 10) / 10;
}

// 计算安立方指数（供本控制器与后台统计复用）
async function zhang_calcIndex(zhang_userId) {
  const zhang_weights = await zhang_preparedModel.zhang_getWeights();
  const zhang_weightMap = {};
  zhang_weights.forEach((zhang_row) => {
    zhang_weightMap[zhang_row.zhang_key] = { name: zhang_row.zhang_name, weight: Number(zhang_row.zhang_weight), desc: zhang_row.zhang_desc };
  });

  const zhang_checks = await zhang_preparedModel.zhang_getChecks(zhang_userId);
  const zhang_checkMap = {};
  zhang_checks.forEach((zhang_row) => {
    zhang_checkMap[zhang_row.zhang_item_key] = Number(zhang_row.zhang_checked) === 1;
  });

  const zhang_latestDrill = await zhang_preparedModel.zhang_getLatestDrill(zhang_userId);
  const zhang_drillCount = await zhang_preparedModel.zhang_countDrills(zhang_userId);
  const zhang_user = await zhang_userModel.zhang_findById(zhang_userId);

  // 物资储备
  const zhang_materialMax = zhang_weightMap.material ? zhang_weightMap.material.weight : 30;
  const zhang_materialHit = zhang_MATERIAL_KEYS.filter((zhang_key) => zhang_checkMap[zhang_key]).length;
  const zhang_materialScore = zhang_round((zhang_materialMax / zhang_MATERIAL_KEYS.length) * zhang_materialHit);

  // 知识掌握
  const zhang_knowledgeMax = zhang_weightMap.knowledge ? zhang_weightMap.knowledge.weight : 25;
  const zhang_knowledgeScore = zhang_latestDrill && Number(zhang_latestDrill.zhang_total) > 0
    ? zhang_round((Number(zhang_latestDrill.zhang_score) / Number(zhang_latestDrill.zhang_total)) * zhang_knowledgeMax)
    : 0;

  // 路线熟悉：已标记满分，仅浏览 40%
  const zhang_routeMax = zhang_weightMap.route ? zhang_weightMap.route.weight : 20;
  const zhang_routeScore = zhang_checkMap.route_marked ? zhang_routeMax : (zhang_checkMap.route_viewed ? zhang_round(zhang_routeMax * 0.4) : 0);

  // 演练参与
  const zhang_drillMax = zhang_weightMap.drill ? zhang_weightMap.drill.weight : 15;
  const zhang_drillScore = zhang_drillCount > 0 ? zhang_drillMax : 0;

  // 信息更新：近 30 天登录且查看过预警
  const zhang_infoMax = zhang_weightMap.info ? zhang_weightMap.info.weight : 10;
  let zhang_loginRecent = false;
  if (zhang_user && zhang_user.zhang_last_login) {
    const zhang_diffDays = (Date.now() - new Date(zhang_user.zhang_last_login).getTime()) / 86400000;
    zhang_loginRecent = zhang_diffDays <= 30;
  }
  const zhang_infoScore = zhang_loginRecent && zhang_checkMap.alert_read ? zhang_infoMax : 0;

  const zhang_details = [
    { key: 'material', name: '物资储备', score: zhang_materialScore, max: zhang_materialMax, desc: '饮用水、食品、急救包、手电四项基础物资' },
    { key: 'knowledge', name: '知识掌握', score: zhang_knowledgeScore, max: zhang_knowledgeMax, desc: '最近一次防灾小测验的正确率' },
    { key: 'route', name: '路线熟悉', score: zhang_routeScore, max: zhang_routeMax, desc: '是否标记过家庭疏散路线' },
    { key: 'drill', name: '演练参与', score: zhang_drillScore, max: zhang_drillMax, desc: '是否完成过至少一次防灾演练' },
    { key: 'info', name: '信息更新', score: zhang_infoScore, max: zhang_infoMax, desc: '近 30 天登录且查看过预警信息' }
  ];
  zhang_details.forEach((zhang_item) => {
    zhang_item.percent = zhang_item.max > 0 ? Math.round((zhang_item.score / zhang_item.max) * 100) : 0;
  });

  const zhang_score = zhang_round(zhang_details.reduce((zhang_sum, zhang_item) => zhang_sum + zhang_item.score, 0));
  const zhang_level = zhang_score >= 90 ? '优秀' : (zhang_score >= 75 ? '良好' : (zhang_score >= 60 ? '及格' : '待提升'));

  // 短板建议
  const zhang_suggest = [];
  if (zhang_materialScore < zhang_materialMax) {
    zhang_suggest.push('物资储备还差 ' + zhang_round(zhang_materialMax - zhang_materialScore) + ' 分，建议补齐饮用水、食品、急救包、手电四项基础物资。');
  }
  if (zhang_knowledgeScore < zhang_knowledgeMax) {
    zhang_suggest.push('知识掌握得分偏低，建议在应急准备页完成一次防灾小测验并复习错题。');
  }
  if (zhang_routeScore < zhang_routeMax) {
    zhang_suggest.push('路线熟悉度不足，建议在应急准备页标记家庭疏散路线。');
  }
  if (zhang_drillScore < zhang_drillMax) {
    zhang_suggest.push('尚未完成防灾演练，建议完成一次小测验演练以提升应急反应能力。');
  }
  if (zhang_infoScore < zhang_infoMax) {
    zhang_suggest.push('信息更新不足，建议近 30 天内登录并查看最新预警信息。');
  }

  return {
    userId: zhang_userId,
    score: zhang_score,
    level: zhang_level,
    details: zhang_details,
    suggest: zhang_suggest,
    checks: {
      water: !!zhang_checkMap.water,
      food: !!zhang_checkMap.food,
      kit: !!zhang_checkMap.kit,
      flashlight: !!zhang_checkMap.flashlight,
      routeMarked: !!zhang_checkMap.route_marked,
      routeViewed: !!zhang_checkMap.route_viewed,
      alertRead: !!zhang_checkMap.alert_read
    },
    drill: zhang_latestDrill
      ? { score: Number(zhang_latestDrill.zhang_score), total: Number(zhang_latestDrill.zhang_total), time: zhang_formatTime(zhang_latestDrill.zhang_create_time) }
      : null,
    drillCount: zhang_drillCount,
    lastLogin: zhang_user ? zhang_formatTime(zhang_user.zhang_last_login) : ''
  };
}

// GET /api/user/preparedness
async function zhang_getPreparedness(zhang_req, zhang_res) {
  try {
    const zhang_data = await zhang_calcIndex(zhang_req.zhang_user.zhang_id);
    console.log('[安立方指数] 用户 ' + zhang_req.zhang_user.zhang_username + ' 得分 ' + zhang_data.score);
    zhang_res.json({ code: 0, msg: '获取安立方指数成功', data: zhang_data });
  } catch (zhang_err) {
    console.error('[安立方指数] 计算失败：', zhang_err.message);
    zhang_res.json({ code: 5005, msg: '获取安立方指数失败：' + zhang_err.message, data: null });
  }
}

// POST /api/user/preparedness：保存物资勾选
async function zhang_savePreparedness(zhang_req, zhang_res) {
  try {
    const zhang_userId = zhang_req.zhang_user.zhang_id;
    const zhang_items = zhang_req.body.items;

    if (zhang_items && typeof zhang_items === 'object') {
      const zhang_keys = Object.keys(zhang_items);
      if (!zhang_keys.length) {
        return zhang_res.json({ code: 4001, msg: '请至少提交一项准备状态', data: null });
      }
      for (const zhang_key of zhang_keys) {
        if (!zhang_ALLOWED_KEYS.includes(zhang_key)) {
          return zhang_res.json({ code: 4001, msg: '不支持的准备项目：' + zhang_key, data: null });
        }
        await zhang_preparedModel.zhang_upsertCheck(zhang_userId, zhang_key, !!zhang_items[zhang_key]);
      }
    } else {
      const zhang_itemKey = String(zhang_req.body.itemKey || '').trim();
      if (!zhang_ALLOWED_KEYS.includes(zhang_itemKey)) {
        return zhang_res.json({ code: 4001, msg: '请提交合法的 itemKey 或 items 对象', data: null });
      }
      await zhang_preparedModel.zhang_upsertCheck(zhang_userId, zhang_itemKey, !!zhang_req.body.checked);
    }

    const zhang_data = await zhang_calcIndex(zhang_userId);
    console.log('[应急准备] 用户 ' + zhang_req.zhang_user.zhang_username + ' 更新勾选，当前指数 ' + zhang_data.score);
    zhang_res.json({ code: 0, msg: '准备状态已保存', data: zhang_data });
  } catch (zhang_err) {
    console.error('[应急准备] 保存失败：', zhang_err.message);
    zhang_res.json({ code: 5005, msg: '保存准备状态失败：' + zhang_err.message, data: null });
  }
}

// POST /api/user/drill：提交小测验得分
async function zhang_submitDrill(zhang_req, zhang_res) {
  try {
    const zhang_score = parseInt(zhang_req.body.score, 10);
    const zhang_total = parseInt(zhang_req.body.total, 10);

    if (!Number.isFinite(zhang_score) || !Number.isFinite(zhang_total) || zhang_total < 1 || zhang_score < 0 || zhang_score > zhang_total) {
      return zhang_res.json({ code: 4001, msg: '得分参数不合法', data: null });
    }

    const zhang_id = await zhang_preparedModel.zhang_addDrill(zhang_req.zhang_user.zhang_id, zhang_score, zhang_total);
    const zhang_data = await zhang_calcIndex(zhang_req.zhang_user.zhang_id);

    console.log('[防灾演练] 用户 ' + zhang_req.zhang_user.zhang_username + ' 提交 ' + zhang_score + '/' + zhang_total + '，记录 id=' + zhang_id);
    zhang_res.json({
      code: 0,
      msg: '演练记录已保存，本次得分 ' + zhang_score + '/' + zhang_total,
      data: { recordId: zhang_id, score: zhang_score, total: zhang_total, preparedness: zhang_data }
    });
  } catch (zhang_err) {
    console.error('[防灾演练] 提交失败：', zhang_err.message);
    zhang_res.json({ code: 5005, msg: '提交演练记录失败：' + zhang_err.message, data: null });
  }
}

module.exports = { zhang_getPreparedness, zhang_savePreparedness, zhang_submitDrill, zhang_calcIndex };
