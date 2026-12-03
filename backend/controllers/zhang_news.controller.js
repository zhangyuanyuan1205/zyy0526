/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 科技新闻控制器：列表 / 分页 / 搜索 / 详情
 */
const zhang_newsModel = require('../models/zhang_news.model');
const { zhang_formatTime, zhang_parsePage } = require('../utils/zhang_date.util');

// 行数据转列表项
function zhang_toListItem(zhang_row) {
  return {
    id: zhang_row.zhang_id,
    title: zhang_row.zhang_title,
    summary: zhang_row.zhang_summary,
    category: zhang_row.zhang_category,
    source: zhang_row.zhang_source,
    views: Number(zhang_row.zhang_view_count),
    publishTime: zhang_formatTime(zhang_row.zhang_publish_time)
  };
}

// GET /api/news：兼容旧页面，返回全部新闻
async function zhang_getNewsList(zhang_req, zhang_res) {
  try {
    const zhang_rows = await zhang_newsModel.zhang_getNewsList();
    const zhang_list = zhang_rows.map(zhang_toListItem);

    console.log('[新闻列表] 查询成功，共 ' + zhang_list.length + ' 条');
    zhang_res.json({
      code: 0,
      msg: '获取新闻列表成功',
      data: { total: zhang_list.length, list: zhang_list }
    });
  } catch (zhang_err) {
    console.error('[新闻列表] 查询失败：', zhang_err.code || '', zhang_err.message);
    zhang_res.json({
      code: 5001,
      msg: '获取新闻列表失败：' + zhang_err.message,
      data: null
    });
  }
}

// 分页实现（列表与搜索共用）
async function zhang_queryPage(zhang_req, zhang_res, zhang_isSearch) {
  try {
    const { zhang_page, zhang_size, zhang_offset } = zhang_parsePage(zhang_req.query);
    const zhang_kw = String(zhang_req.query.kw || '').trim();

    const zhang_total = await zhang_newsModel.zhang_countNews(zhang_kw);
    const zhang_rows = await zhang_newsModel.zhang_getNewsPage({ kw: zhang_kw, offset: zhang_offset, size: zhang_size });

    console.log('[新闻分页] 查询成功，第 ' + zhang_page + ' 页，共 ' + zhang_total + ' 条' + (zhang_kw ? '，关键词：' + zhang_kw : ''));
    zhang_res.json({
      code: 0,
      msg: zhang_isSearch ? '搜索新闻成功' : '获取新闻列表成功',
      data: {
        total: zhang_total,
        page: zhang_page,
        size: zhang_size,
        pages: Math.ceil(zhang_total / zhang_size) || 0,
        kw: zhang_kw,
        list: zhang_rows.map(zhang_toListItem)
      }
    });
  } catch (zhang_err) {
    console.error('[新闻分页] 查询失败：', zhang_err.message);
    zhang_res.json({ code: 5001, msg: '获取新闻列表失败：' + zhang_err.message, data: null });
  }
}

// GET /api/news/list?page=&size=
async function zhang_getNewsPage(zhang_req, zhang_res) {
  return zhang_queryPage(zhang_req, zhang_res, false);
}

// GET /api/news/search?kw=&page=&size=
async function zhang_searchNews(zhang_req, zhang_res) {
  return zhang_queryPage(zhang_req, zhang_res, true);
}

// GET /api/news/detail?id=
async function zhang_getNewsDetail(zhang_req, zhang_res) {
  try {
    const zhang_id = parseInt(zhang_req.query.id, 10);
    if (!Number.isFinite(zhang_id) || zhang_id < 1) {
      return zhang_res.json({ code: 4001, msg: '参数 id 不合法', data: null });
    }

    const zhang_row = await zhang_newsModel.zhang_getNewsById(zhang_id);
    if (!zhang_row) {
      return zhang_res.json({ code: 4004, msg: '该新闻不存在', data: null });
    }

    await zhang_newsModel.zhang_incView(zhang_id);
    const zhang_related = await zhang_newsModel.zhang_getRelated(zhang_row.zhang_category, zhang_id, 3);

    console.log('[新闻详情] 查询成功：' + zhang_row.zhang_title);
    zhang_res.json({
      code: 0,
      msg: '获取新闻详情成功',
      data: {
        id: zhang_row.zhang_id,
        title: zhang_row.zhang_title,
        category: zhang_row.zhang_category,
        source: zhang_row.zhang_source,
        summary: zhang_row.zhang_summary,
        content: zhang_row.zhang_content,
        views: Number(zhang_row.zhang_view_count) + 1,
        publishTime: zhang_formatTime(zhang_row.zhang_publish_time),
        related: zhang_related.map((zhang_item) => ({
          id: zhang_item.zhang_id,
          title: zhang_item.zhang_title,
          category: zhang_item.zhang_category,
          source: zhang_item.zhang_source,
          publishTime: zhang_formatTime(zhang_item.zhang_publish_time)
        }))
      }
    });
  } catch (zhang_err) {
    console.error('[新闻详情] 查询失败：', zhang_err.message);
    zhang_res.json({ code: 5001, msg: '获取新闻详情失败：' + zhang_err.message, data: null });
  }
}

module.exports = { zhang_getNewsList, zhang_getNewsPage, zhang_searchNews, zhang_getNewsDetail };
