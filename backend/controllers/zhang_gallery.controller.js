/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 图文列表控制器：支持 category 过滤
 */
const zhang_galleryModel = require('../models/zhang_gallery.model');

// GET /api/gallery/list?category=
async function zhang_getGalleryList(zhang_req, zhang_res) {
  try {
    const zhang_category = String(zhang_req.query.category || '').trim();
    const zhang_rows = await zhang_galleryModel.zhang_getGalleryList(zhang_category);
    const zhang_list = zhang_rows.map((zhang_row) => ({
      id: zhang_row.zhang_id,
      title: zhang_row.zhang_title,
      desc: zhang_row.zhang_desc,
      image: zhang_row.zhang_image,
      category: zhang_row.zhang_category
    }));

    console.log('[图文列表] 查询成功，共 ' + zhang_list.length + ' 条' + (zhang_category ? '，分类：' + zhang_category : ''));
    zhang_res.json({
      code: 0,
      msg: '获取图文列表成功',
      data: { total: zhang_list.length, list: zhang_list }
    });
  } catch (zhang_err) {
    console.error('[图文列表] 查询失败：', zhang_err.code || '', zhang_err.message);
    zhang_res.json({
      code: 5002,
      msg: '获取图文列表失败：' + zhang_err.message,
      data: null
    });
  }
}

// GET /api/gallery/categories
async function zhang_getCategories(zhang_req, zhang_res) {
  try {
    const zhang_rows = await zhang_galleryModel.zhang_getCategories();
    const zhang_list = zhang_rows.map((zhang_row) => ({ category: zhang_row.category, count: Number(zhang_row.zhang_count) }));
    zhang_res.json({ code: 0, msg: '获取图文分类成功', data: { list: zhang_list } });
  } catch (zhang_err) {
    console.error('[图文分类] 查询失败：', zhang_err.message);
    zhang_res.json({ code: 5002, msg: '获取图文分类失败：' + zhang_err.message, data: null });
  }
}

module.exports = { zhang_getGalleryList, zhang_getCategories };
