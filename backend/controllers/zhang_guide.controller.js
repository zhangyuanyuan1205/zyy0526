/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 科普文章控制器：列表 / 搜索 / 详情 / 分类
 */
const zhang_guideModel = require('../models/zhang_guide.model');
const { zhang_formatTime, zhang_parsePage } = require('../utils/zhang_date.util');

// 行数据转列表项
function zhang_toListItem(zhang_row) {
  return {
    id: zhang_row.zhang_id,
    title: zhang_row.zhang_title,
    category: zhang_row.zhang_category,
    summary: zhang_row.zhang_summary,
    image: zhang_row.zhang_image,
    views: Number(zhang_row.zhang_view_count),
    publishTime: zhang_formatTime(zhang_row.zhang_publish_time)
  };
}

// 统一的分页查询实现（列表与搜索共用）
async function zhang_queryPage(zhang_req, zhang_res, zhang_forceKw) {
  try {
    const { zhang_page, zhang_size, zhang_offset } = zhang_parsePage(zhang_req.query);
    const zhang_category = String(zhang_req.query.category || '').trim();
    const zhang_kw = String(zhang_req.query.kw || '').trim();

    const zhang_total = await zhang_guideModel.zhang_countGuides(zhang_category, zhang_kw);
    const zhang_rows = await zhang_guideModel.zhang_getGuideList({
      category: zhang_category,
      kw: zhang_kw,
      offset: zhang_offset,
      size: zhang_size
    });

    const zhang_list = zhang_rows.map(zhang_toListItem);
    console.log('[科普列表] 查询成功，第 ' + zhang_page + ' 页，共 ' + zhang_total + ' 条' +
      (zhang_kw ? '，关键词：' + zhang_kw : '') + (zhang_category ? '，分类：' + zhang_category : ''));

    zhang_res.json({
      code: 0,
      msg: zhang_kw ? '搜索科普文章成功' : '获取科普列表成功',
      data: {
        total: zhang_total,
        page: zhang_page,
        size: zhang_size,
        pages: Math.ceil(zhang_total / zhang_size) || 0,
        category: zhang_category,
        kw: zhang_kw,
        list: zhang_list
      }
    });
  } catch (zhang_err) {
    console.error('[科普列表] 查询失败：', zhang_err.message);
    zhang_res.json({ code: 5003, msg: '获取科普列表失败：' + zhang_err.message, data: null });
  }
}

// GET /api/guide/list?page=&size=&category=
async function zhang_getGuideList(zhang_req, zhang_res) {
  return zhang_queryPage(zhang_req, zhang_res, false);
}

// GET /api/guide/search?kw=&page=&size=
async function zhang_searchGuide(zhang_req, zhang_res) {
  return zhang_queryPage(zhang_req, zhang_res, true);
}

// GET /api/guide/categories
async function zhang_getCategories(zhang_req, zhang_res) {
  try {
    const zhang_rows = await zhang_guideModel.zhang_getCategories();
    const zhang_list = zhang_rows.map((zhang_row) => ({ category: zhang_row.category, count: Number(zhang_row.zhang_count) }));
    zhang_res.json({ code: 0, msg: '获取科普分类成功', data: { list: zhang_list } });
  } catch (zhang_err) {
    console.error('[科普分类] 查询失败：', zhang_err.message);
    zhang_res.json({ code: 5003, msg: '获取科普分类失败：' + zhang_err.message, data: null });
  }
}

// GET /api/guide/detail?id=
async function zhang_getGuideDetail(zhang_req, zhang_res) {
  try {
    const zhang_id = parseInt(zhang_req.query.id, 10);
    if (!Number.isFinite(zhang_id) || zhang_id < 1) {
      return zhang_res.json({ code: 4001, msg: '参数 id 不合法', data: null });
    }

    const zhang_row = await zhang_guideModel.zhang_getGuideById(zhang_id);
    if (!zhang_row) {
      return zhang_res.json({ code: 4004, msg: '该科普文章不存在', data: null });
    }

    await zhang_guideModel.zhang_incView(zhang_id);
    const zhang_related = await zhang_guideModel.zhang_getRelated(zhang_row.zhang_category, zhang_id, 3);

    console.log('[科普详情] 查询成功：' + zhang_row.zhang_title);
    zhang_res.json({
      code: 0,
      msg: '获取科普详情成功',
      data: {
        id: zhang_row.zhang_id,
        title: zhang_row.zhang_title,
        category: zhang_row.zhang_category,
        summary: zhang_row.zhang_summary,
        content: zhang_row.zhang_content,
        image: zhang_row.zhang_image,
        views: Number(zhang_row.zhang_view_count) + 1,
        publishTime: zhang_formatTime(zhang_row.zhang_publish_time),
        related: zhang_related.map((zhang_item) => ({
          id: zhang_item.zhang_id,
          title: zhang_item.zhang_title,
          category: zhang_item.zhang_category,
          image: zhang_item.zhang_image,
          publishTime: zhang_formatTime(zhang_item.zhang_publish_time)
        }))
      }
    });
  } catch (zhang_err) {
    console.error('[科普详情] 查询失败：', zhang_err.message);
    zhang_res.json({ code: 5003, msg: '获取科普详情失败：' + zhang_err.message, data: null });
  }
}

module.exports = { zhang_getGuideList, zhang_searchGuide, zhang_getCategories, zhang_getGuideDetail };
