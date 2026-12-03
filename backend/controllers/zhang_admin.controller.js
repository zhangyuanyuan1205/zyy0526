/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 后台管理控制器：科普 / 资讯 / 用户 三实体 CRUD + 仪表盘统计
 */
const zhang_bcrypt = require('bcryptjs');
const zhang_newsModel = require('../models/zhang_news.model');
const zhang_guideModel = require('../models/zhang_guide.model');
const zhang_galleryModel = require('../models/zhang_gallery.model');
const zhang_userModel = require('../models/zhang_user.model');
const zhang_preparednessController = require('./zhang_preparedness.controller');
const { zhang_formatTime, zhang_parsePage } = require('../utils/zhang_date.util');

// 把前端 datetime-local 的值转为 MySQL 可接受的格式
function zhang_toDbTime(zhang_value) {
  if (!zhang_value) return zhang_formatTime(new Date()) + ':00';
  let zhang_text = String(zhang_value).trim().replace('T', ' ');
  if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/.test(zhang_text)) zhang_text += ':00';
  return zhang_text;
}

/* ==================== 资讯管理 ==================== */

// GET /api/admin/news?page=&size=&kw=
async function zhang_adminNewsList(zhang_req, zhang_res) {
  try {
    const { zhang_page, zhang_size, zhang_offset } = zhang_parsePage(zhang_req.query);
    const zhang_kw = String(zhang_req.query.kw || '').trim();
    const zhang_total = await zhang_newsModel.zhang_countNews(zhang_kw);
    const zhang_rows = await zhang_newsModel.zhang_getNewsPage({ kw: zhang_kw, offset: zhang_offset, size: zhang_size });

    zhang_res.json({
      code: 0,
      msg: '获取资讯列表成功',
      data: {
        total: zhang_total,
        page: zhang_page,
        size: zhang_size,
        pages: Math.ceil(zhang_total / zhang_size) || 0,
        list: zhang_rows.map((zhang_row) => ({
          id: zhang_row.zhang_id,
          title: zhang_row.zhang_title,
          category: zhang_row.zhang_category,
          source: zhang_row.zhang_source,
          summary: zhang_row.zhang_summary,
          views: Number(zhang_row.zhang_view_count),
          publishTime: zhang_formatTime(zhang_row.zhang_publish_time)
        }))
      }
    });
  } catch (zhang_err) {
    console.error('[后台资讯] 列表失败：', zhang_err.message);
    zhang_res.json({ code: 5007, msg: '获取资讯列表失败：' + zhang_err.message, data: null });
  }
}

// POST /api/admin/news
async function zhang_adminNewsCreate(zhang_req, zhang_res) {
  try {
    const zhang_body = zhang_req.body || {};
    if (!String(zhang_body.title || '').trim() || !String(zhang_body.category || '').trim() ||
      !String(zhang_body.summary || '').trim() || !String(zhang_body.content || '').trim()) {
      return zhang_res.json({ code: 4001, msg: '标题、分类、摘要、正文均不能为空', data: null });
    }
    const zhang_id = await zhang_newsModel.zhang_createNews({
      title: String(zhang_body.title).trim().slice(0, 120),
      category: String(zhang_body.category).trim().slice(0, 30),
      source: String(zhang_body.source || '安立方编辑部').trim().slice(0, 60),
      summary: String(zhang_body.summary).trim().slice(0, 255),
      content: String(zhang_body.content).trim(),
      publishTime: zhang_toDbTime(zhang_body.publishTime)
    });
    console.log('[后台资讯] 新增成功，id=' + zhang_id);
    zhang_res.json({ code: 0, msg: '新增资讯成功', data: { id: zhang_id } });
  } catch (zhang_err) {
    console.error('[后台资讯] 新增失败：', zhang_err.message);
    zhang_res.json({ code: 5007, msg: '新增资讯失败：' + zhang_err.message, data: null });
  }
}

// PUT /api/admin/news/:id
async function zhang_adminNewsUpdate(zhang_req, zhang_res) {
  try {
    const zhang_id = parseInt(zhang_req.params.id, 10);
    const zhang_exist = await zhang_newsModel.zhang_getNewsById(zhang_id);
    if (!zhang_exist) {
      return zhang_res.json({ code: 4004, msg: '该资讯不存在', data: null });
    }
    const zhang_body = zhang_req.body || {};
    if (!String(zhang_body.title || '').trim() || !String(zhang_body.category || '').trim() ||
      !String(zhang_body.summary || '').trim() || !String(zhang_body.content || '').trim()) {
      return zhang_res.json({ code: 4001, msg: '标题、分类、摘要、正文均不能为空', data: null });
    }
    await zhang_newsModel.zhang_updateNews(zhang_id, {
      title: String(zhang_body.title).trim().slice(0, 120),
      category: String(zhang_body.category).trim().slice(0, 30),
      source: String(zhang_body.source || zhang_exist.zhang_source).trim().slice(0, 60),
      summary: String(zhang_body.summary).trim().slice(0, 255),
      content: String(zhang_body.content).trim(),
      publishTime: zhang_toDbTime(zhang_body.publishTime || zhang_exist.zhang_publish_time)
    });
    console.log('[后台资讯] 更新成功，id=' + zhang_id);
    zhang_res.json({ code: 0, msg: '更新资讯成功', data: { id: zhang_id } });
  } catch (zhang_err) {
    console.error('[后台资讯] 更新失败：', zhang_err.message);
    zhang_res.json({ code: 5007, msg: '更新资讯失败：' + zhang_err.message, data: null });
  }
}

// DELETE /api/admin/news/:id
async function zhang_adminNewsDelete(zhang_req, zhang_res) {
  try {
    const zhang_id = parseInt(zhang_req.params.id, 10);
    const zhang_rows = await zhang_newsModel.zhang_deleteNews(zhang_id);
    if (!zhang_rows) {
      return zhang_res.json({ code: 4004, msg: '该资讯不存在或已被删除', data: null });
    }
    console.log('[后台资讯] 删除成功，id=' + zhang_id);
    zhang_res.json({ code: 0, msg: '删除资讯成功', data: { id: zhang_id } });
  } catch (zhang_err) {
    console.error('[后台资讯] 删除失败：', zhang_err.message);
    zhang_res.json({ code: 5007, msg: '删除资讯失败：' + zhang_err.message, data: null });
  }
}

/* ==================== 科普管理 ==================== */

// GET /api/admin/guide?page=&size=&kw=
async function zhang_adminGuideList(zhang_req, zhang_res) {
  try {
    const { zhang_page, zhang_size, zhang_offset } = zhang_parsePage(zhang_req.query);
    const zhang_kw = String(zhang_req.query.kw || '').trim();
    const zhang_total = await zhang_guideModel.zhang_countGuides('', zhang_kw);
    const zhang_rows = await zhang_guideModel.zhang_getGuideList({ category: '', kw: zhang_kw, offset: zhang_offset, size: zhang_size });

    zhang_res.json({
      code: 0,
      msg: '获取科普列表成功',
      data: {
        total: zhang_total,
        page: zhang_page,
        size: zhang_size,
        pages: Math.ceil(zhang_total / zhang_size) || 0,
        list: zhang_rows.map((zhang_row) => ({
          id: zhang_row.zhang_id,
          title: zhang_row.zhang_title,
          category: zhang_row.zhang_category,
          summary: zhang_row.zhang_summary,
          image: zhang_row.zhang_image,
          views: Number(zhang_row.zhang_view_count),
          publishTime: zhang_formatTime(zhang_row.zhang_publish_time)
        }))
      }
    });
  } catch (zhang_err) {
    console.error('[后台科普] 列表失败：', zhang_err.message);
    zhang_res.json({ code: 5007, msg: '获取科普列表失败：' + zhang_err.message, data: null });
  }
}

// POST /api/admin/guide
async function zhang_adminGuideCreate(zhang_req, zhang_res) {
  try {
    const zhang_body = zhang_req.body || {};
    if (!String(zhang_body.title || '').trim() || !String(zhang_body.category || '').trim() ||
      !String(zhang_body.summary || '').trim() || !String(zhang_body.content || '').trim()) {
      return zhang_res.json({ code: 4001, msg: '标题、分类、摘要、正文均不能为空', data: null });
    }
    const zhang_id = await zhang_guideModel.zhang_createGuide({
      title: String(zhang_body.title).trim().slice(0, 120),
      category: String(zhang_body.category).trim().slice(0, 30),
      summary: String(zhang_body.summary).trim().slice(0, 255),
      content: String(zhang_body.content).trim(),
      image: String(zhang_body.image || 'images/family_emergency_kit.jpg').trim().slice(0, 500),
      publishTime: zhang_toDbTime(zhang_body.publishTime)
    });
    console.log('[后台科普] 新增成功，id=' + zhang_id);
    zhang_res.json({ code: 0, msg: '新增科普成功', data: { id: zhang_id } });
  } catch (zhang_err) {
    console.error('[后台科普] 新增失败：', zhang_err.message);
    zhang_res.json({ code: 5007, msg: '新增科普失败：' + zhang_err.message, data: null });
  }
}

// PUT /api/admin/guide/:id
async function zhang_adminGuideUpdate(zhang_req, zhang_res) {
  try {
    const zhang_id = parseInt(zhang_req.params.id, 10);
    const zhang_exist = await zhang_guideModel.zhang_getGuideById(zhang_id);
    if (!zhang_exist) {
      return zhang_res.json({ code: 4004, msg: '该科普文章不存在', data: null });
    }
    const zhang_body = zhang_req.body || {};
    if (!String(zhang_body.title || '').trim() || !String(zhang_body.category || '').trim() ||
      !String(zhang_body.summary || '').trim() || !String(zhang_body.content || '').trim()) {
      return zhang_res.json({ code: 4001, msg: '标题、分类、摘要、正文均不能为空', data: null });
    }
    await zhang_guideModel.zhang_updateGuide(zhang_id, {
      title: String(zhang_body.title).trim().slice(0, 120),
      category: String(zhang_body.category).trim().slice(0, 30),
      summary: String(zhang_body.summary).trim().slice(0, 255),
      content: String(zhang_body.content).trim(),
      image: String(zhang_body.image || zhang_exist.zhang_image).trim().slice(0, 500),
      publishTime: zhang_toDbTime(zhang_body.publishTime || zhang_exist.zhang_publish_time)
    });
    console.log('[后台科普] 更新成功，id=' + zhang_id);
    zhang_res.json({ code: 0, msg: '更新科普成功', data: { id: zhang_id } });
  } catch (zhang_err) {
    console.error('[后台科普] 更新失败：', zhang_err.message);
    zhang_res.json({ code: 5007, msg: '更新科普失败：' + zhang_err.message, data: null });
  }
}

// DELETE /api/admin/guide/:id
async function zhang_adminGuideDelete(zhang_req, zhang_res) {
  try {
    const zhang_id = parseInt(zhang_req.params.id, 10);
    const zhang_rows = await zhang_guideModel.zhang_deleteGuide(zhang_id);
    if (!zhang_rows) {
      return zhang_res.json({ code: 4004, msg: '该科普文章不存在或已被删除', data: null });
    }
    console.log('[后台科普] 删除成功，id=' + zhang_id);
    zhang_res.json({ code: 0, msg: '删除科普成功', data: { id: zhang_id } });
  } catch (zhang_err) {
    console.error('[后台科普] 删除失败：', zhang_err.message);
    zhang_res.json({ code: 5007, msg: '删除科普失败：' + zhang_err.message, data: null });
  }
}

/* ==================== 用户管理 ==================== */

// GET /api/admin/user?page=&size=&kw=
async function zhang_adminUserList(zhang_req, zhang_res) {
  try {
    const { zhang_page, zhang_size, zhang_offset } = zhang_parsePage(zhang_req.query);
    const zhang_kw = String(zhang_req.query.kw || '').trim();
    const zhang_total = await zhang_userModel.zhang_countUsers(zhang_kw);
    const zhang_rows = await zhang_userModel.zhang_listUsers({ kw: zhang_kw, offset: zhang_offset, size: zhang_size });

    zhang_res.json({
      code: 0,
      msg: '获取用户列表成功',
      data: {
        total: zhang_total,
        page: zhang_page,
        size: zhang_size,
        pages: Math.ceil(zhang_total / zhang_size) || 0,
        list: zhang_rows.map((zhang_row) => ({
          id: zhang_row.zhang_id,
          username: zhang_row.zhang_username,
          nickname: zhang_row.zhang_nickname,
          phone: zhang_row.zhang_phone,
          role: zhang_row.zhang_role,
          status: Number(zhang_row.zhang_status),
          createTime: zhang_formatTime(zhang_row.zhang_create_time),
          lastLogin: zhang_formatTime(zhang_row.zhang_last_login)
        }))
      }
    });
  } catch (zhang_err) {
    console.error('[后台用户] 列表失败：', zhang_err.message);
    zhang_res.json({ code: 5007, msg: '获取用户列表失败：' + zhang_err.message, data: null });
  }
}

// POST /api/admin/user
async function zhang_adminUserCreate(zhang_req, zhang_res) {
  try {
    const zhang_body = zhang_req.body || {};
    const zhang_username = String(zhang_body.username || '').trim();
    const zhang_password = String(zhang_body.password || '');
    const zhang_phone = String(zhang_body.phone || '').trim();
    if (!/^[A-Za-z][A-Za-z0-9_]{3,19}$/.test(zhang_username)) {
      return zhang_res.json({ code: 4001, msg: '用户名需以字母开头，4-20 位字母、数字或下划线', data: null });
    }
    if (zhang_password.length < 6 || zhang_password.length > 20) {
      return zhang_res.json({ code: 4001, msg: '密码长度需为 6-20 位', data: null });
    }
    if (zhang_phone && !/^1[3-9]\d{9}$/.test(zhang_phone)) {
      return zhang_res.json({ code: 4001, msg: '手机号格式不正确', data: null });
    }
    if (await zhang_userModel.zhang_findByUsername(zhang_username)) {
      return zhang_res.json({ code: 4009, msg: '该用户名已存在', data: null });
    }
    const zhang_hash = await zhang_bcrypt.hash(zhang_password, 10);
    const zhang_id = await zhang_userModel.zhang_createUser({
      username: zhang_username,
      password: zhang_hash,
      nickname: String(zhang_body.nickname || zhang_username).trim().slice(0, 32),
      phone: zhang_phone,
      role: zhang_body.role === 'admin' ? 'admin' : 'user'
    });
    console.log('[后台用户] 新增成功，id=' + zhang_id);
    zhang_res.json({ code: 0, msg: '新增用户成功', data: { id: zhang_id } });
  } catch (zhang_err) {
    console.error('[后台用户] 新增失败：', zhang_err.message);
    zhang_res.json({ code: 5007, msg: '新增用户失败：' + zhang_err.message, data: null });
  }
}

// PUT /api/admin/user/:id
async function zhang_adminUserUpdate(zhang_req, zhang_res) {
  try {
    const zhang_id = parseInt(zhang_req.params.id, 10);
    const zhang_exist = await zhang_userModel.zhang_findById(zhang_id);
    if (!zhang_exist) {
      return zhang_res.json({ code: 4004, msg: '该用户不存在', data: null });
    }
    const zhang_body = zhang_req.body || {};
    const zhang_fields = {};
    if (zhang_body.nickname !== undefined) zhang_fields.nickname = String(zhang_body.nickname).trim().slice(0, 32);
    if (zhang_body.phone !== undefined) {
      if (zhang_body.phone && !/^1[3-9]\d{9}$/.test(String(zhang_body.phone))) {
        return zhang_res.json({ code: 4001, msg: '手机号格式不正确', data: null });
      }
      zhang_fields.phone = String(zhang_body.phone).trim().slice(0, 20);
    }
    if (zhang_body.role !== undefined) zhang_fields.role = zhang_body.role === 'admin' ? 'admin' : 'user';
    if (zhang_body.status !== undefined) zhang_fields.status = Number(zhang_body.status) === 1 ? 1 : 0;
    if (zhang_body.password) {
      if (String(zhang_body.password).length < 6 || String(zhang_body.password).length > 20) {
        return zhang_res.json({ code: 4001, msg: '密码长度需为 6-20 位', data: null });
      }
      zhang_fields.password = await zhang_bcrypt.hash(String(zhang_body.password), 10);
    }
    await zhang_userModel.zhang_updateUser(zhang_id, zhang_fields);
    console.log('[后台用户] 更新成功，id=' + zhang_id);
    zhang_res.json({ code: 0, msg: '更新用户成功', data: { id: zhang_id } });
  } catch (zhang_err) {
    console.error('[后台用户] 更新失败：', zhang_err.message);
    zhang_res.json({ code: 5007, msg: '更新用户失败：' + zhang_err.message, data: null });
  }
}

// DELETE /api/admin/user/:id
async function zhang_adminUserDelete(zhang_req, zhang_res) {
  try {
    const zhang_id = parseInt(zhang_req.params.id, 10);
    if (zhang_id === Number(zhang_req.zhang_user.zhang_id)) {
      return zhang_res.json({ code: 4001, msg: '不能删除当前登录的管理员账号', data: null });
    }
    const zhang_rows = await zhang_userModel.zhang_deleteUser(zhang_id);
    if (!zhang_rows) {
      return zhang_res.json({ code: 4004, msg: '该用户不存在或已被删除', data: null });
    }
    console.log('[后台用户] 删除成功，id=' + zhang_id);
    zhang_res.json({ code: 0, msg: '删除用户成功', data: { id: zhang_id } });
  } catch (zhang_err) {
    console.error('[后台用户] 删除失败：', zhang_err.message);
    zhang_res.json({ code: 5007, msg: '删除用户失败：' + zhang_err.message, data: null });
  }
}

/* ==================== 仪表盘统计 ==================== */

// GET /api/admin/stat/overview
async function zhang_statOverview(zhang_req, zhang_res) {
  try {
    const zhang_newsCats = await zhang_newsModel.zhang_countNews();
    const zhang_guideCats = await zhang_guideModel.zhang_getCategories();
    const zhang_galleryCats = await zhang_galleryModel.zhang_getCategories();
    const zhang_users = await zhang_userModel.zhang_getAllUsers();

    // 逐个用户计算指数，得到平均分与区间分布
    const zhang_scores = [];
    for (const zhang_u of zhang_users) {
      const zhang_index = await zhang_preparednessController.zhang_calcIndex(zhang_u.zhang_id);
      zhang_scores.push(zhang_index.score);
    }
    const zhang_average = zhang_scores.length
      ? Math.round((zhang_scores.reduce((zhang_sum, zhang_n) => zhang_sum + zhang_n, 0) / zhang_scores.length) * 10) / 10
      : 0;

    const zhang_buckets = [
      { range: '0-59 待提升', count: 0 },
      { range: '60-74 及格', count: 0 },
      { range: '75-89 良好', count: 0 },
      { range: '90-100 优秀', count: 0 }
    ];
    zhang_scores.forEach((zhang_n) => {
      if (zhang_n < 60) zhang_buckets[0].count += 1;
      else if (zhang_n < 75) zhang_buckets[1].count += 1;
      else if (zhang_n < 90) zhang_buckets[2].count += 1;
      else zhang_buckets[3].count += 1;
    });

    const zhang_recent = await zhang_userModel.zhang_listUsers({ kw: '', offset: 0, size: 5 });

    console.log('[后台统计] 汇总完成：用户 ' + zhang_users.length + ' 人，平均指数 ' + zhang_average);
    zhang_res.json({
      code: 0,
      msg: '获取仪表盘统计成功',
      data: {
        totals: {
          news: zhang_newsCats,
          guide: zhang_guideCats.reduce((zhang_sum, zhang_item) => zhang_sum + Number(zhang_item.zhang_count), 0),
          gallery: zhang_galleryCats.reduce((zhang_sum, zhang_item) => zhang_sum + Number(zhang_item.zhang_count), 0),
          user: zhang_users.length
        },
        guideCategories: zhang_guideCats.map((zhang_row) => ({ name: zhang_row.category, value: Number(zhang_row.zhang_count) })),
        galleryCategories: zhang_galleryCats.map((zhang_row) => ({ name: zhang_row.category, value: Number(zhang_row.zhang_count) })),
        score: { average: zhang_average, distribution: zhang_buckets },
        recentUsers: zhang_recent.map((zhang_row) => ({
          id: zhang_row.zhang_id,
          username: zhang_row.zhang_username,
          nickname: zhang_row.zhang_nickname,
          role: zhang_row.zhang_role,
          lastLogin: zhang_formatTime(zhang_row.zhang_last_login)
        }))
      }
    });
  } catch (zhang_err) {
    console.error('[后台统计] 失败：', zhang_err.message);
    zhang_res.json({ code: 5007, msg: '获取仪表盘统计失败：' + zhang_err.message, data: null });
  }
}

module.exports = {
  zhang_adminNewsList,
  zhang_adminNewsCreate,
  zhang_adminNewsUpdate,
  zhang_adminNewsDelete,
  zhang_adminGuideList,
  zhang_adminGuideCreate,
  zhang_adminGuideUpdate,
  zhang_adminGuideDelete,
  zhang_adminUserList,
  zhang_adminUserCreate,
  zhang_adminUserUpdate,
  zhang_adminUserDelete,
  zhang_statOverview
};
