/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-03 | 大模型：DeepSeek-V4.1-Flash
 * 应急准备页脚本：AI 物资参谋、我的准备清单、安全路线与预警、防灾小测验
 */
(function () {
  'use strict';

  const zhang_common = window.zhang_common;

  // 防灾小测验题库（正确答案下标见 zhang_ANSWER）
  const zhang_QUIZ = [
    {
      title: '地震发生时你正在室内，最正确的做法是？',
      options: [
        '立刻乘电梯下楼逃生',
        '躲到坚固桌下或承重墙内角，护住头颈',
        '跑到窗边观察外面的情况',
        '站在阳台上等待救援'
      ]
    },
    {
      title: '家中闻到明显燃气味，第一时间应该？',
      options: [
        '打开抽油烟机把气味排出去',
        '打开电灯查看漏点',
        '关闭燃气总阀并开窗通风，到室外报警',
        '用打火机检查是否漏气'
      ]
    },
    {
      title: '台风来临前，对窗户的正确处理是？',
      options: [
        '用胶带贴成米字并关闭窗扇，收走阳台杂物',
        '把窗户全部打开平衡气压',
        '把阳台花盆搬到窗台上固定',
        '站在窗边拍摄台风视频'
      ]
    }
  ];
  const zhang_ANSWER = [1, 2, 0];

  // 物资勾选项目的中文名
  const zhang_ITEM_NAME = {
    water: '饮用水',
    food: '食品',
    kit: '急救包',
    flashlight: '应急手电'
  };

  // ==== DOM 引用 ====
  const zhang_aiForm = document.getElementById('zhang_ai_form');
  const zhang_peopleInput = document.getElementById('zhang_people');
  const zhang_disasterSelect = document.getElementById('zhang_disaster');
  const zhang_aiSubmit = document.getElementById('zhang_ai_submit');
  const zhang_aiStatus = document.getElementById('zhang_ai_status');
  const zhang_aiAlert = document.getElementById('zhang_ai_alert');
  const zhang_aiState = document.getElementById('zhang_ai_state');
  const zhang_aiList = document.getElementById('zhang_ai_list');
  const zhang_aiActions = document.getElementById('zhang_ai_actions');
  const zhang_aiApply = document.getElementById('zhang_ai_apply');

  const zhang_scoreEl = document.getElementById('zhang_score');
  const zhang_levelEl = document.getElementById('zhang_level');
  const zhang_drillMeta = document.getElementById('zhang_drill_meta');
  const zhang_indexDesc = document.getElementById('zhang_index_desc');

  const zhang_checkInputs = Array.prototype.slice.call(document.querySelectorAll('.zhang_prep_check input[data-key]'));
  const zhang_checkMeta = document.getElementById('zhang_check_meta');

  const zhang_routeStatus = document.getElementById('zhang_route_status');
  const zhang_routeButtons = Array.prototype.slice.call(document.querySelectorAll('.zhang_prep_routes button[data-key]'));

  const zhang_drillForm = document.getElementById('zhang_drill_form');
  const zhang_quizBox = document.getElementById('zhang_quiz');
  const zhang_drillSubmit = document.getElementById('zhang_drill_submit');
  const zhang_drillResult = document.getElementById('zhang_drill_result');

  // 最近一次获取的指数数据
  let zhang_current = null;
  let zhang_applying = false;

  /* ===== 渲染 ===== */
  function zhang_applyState(zhang_data) {
    if (!zhang_data) return;
    zhang_current = zhang_data;
    const zhang_checks = zhang_data.checks || {};
    const zhang_score = Number(zhang_data.score) || 0;

    zhang_scoreEl.textContent = zhang_score;
    zhang_levelEl.textContent = zhang_data.level || '待测算';
    zhang_levelEl.className = zhang_score >= 75 ? 'zhang_chip zhang_chip_accent' : 'zhang_chip';

    zhang_drillMeta.textContent = zhang_data.drill
      ? '最近测验 ' + zhang_data.drill.score + ' / ' + zhang_data.drill.total + ' · ' + zhang_data.drill.time
      : '尚未完成小测验';

    // 物资勾选回填
    let zhang_hit = 0;
    zhang_checkInputs.forEach((zhang_input) => {
      const zhang_key = zhang_input.getAttribute('data-key');
      zhang_input.checked = !!zhang_checks[zhang_key];
      if (zhang_input.checked) zhang_hit += 1;
    });
    zhang_checkMeta.textContent = zhang_hit + ' / ' + zhang_checkInputs.length + ' 项';

    const zhang_routeText = zhang_checks.routeMarked
      ? '已标记路线'
      : (zhang_checks.routeViewed ? '仅浏览路线' : '未浏览路线');
    const zhang_alertText = zhang_checks.alertRead ? '已查看预警' : '未查看预警';
    zhang_indexDesc.textContent = '已完成物资 ' + zhang_hit + ' / ' + zhang_checkInputs.length +
      ' 项，' + zhang_routeText + '，' + zhang_alertText + '。';

    zhang_renderRoute(zhang_checks);
  }

  function zhang_renderRoute(zhang_checks) {
    const zhang_routeDone = !!zhang_checks.routeMarked;
    const zhang_routeViewed = !!zhang_checks.routeViewed;
    const zhang_routeLabel = zhang_routeDone
      ? '已标记家庭疏散路线'
      : (zhang_routeViewed ? '已浏览路线，尚未标记' : '待完成');
    const zhang_alertDone = !!zhang_checks.alertRead;

    zhang_routeStatus.innerHTML =
      '<div class="zhang_prep_route_row' + (zhang_routeDone || zhang_routeViewed ? ' zhang_is_done' : '') + '">' +
        '<span class="zhang_dot' + (zhang_routeDone || zhang_routeViewed ? '' : ' zhang_dot_off') + '" aria-hidden="true"></span>' +
        '<span>疏散路线</span>' +
        '<strong>' + zhang_common.zhang_escape(zhang_routeLabel) + '</strong>' +
      '</div>' +
      '<div class="zhang_prep_route_row' + (zhang_alertDone ? ' zhang_is_done' : '') + '">' +
        '<span class="zhang_dot' + (zhang_alertDone ? '' : ' zhang_dot_off') + '" aria-hidden="true"></span>' +
        '<span>预警信息</span>' +
        '<strong>' + (zhang_alertDone ? '已查看最新预警' : '待查看') + '</strong>' +
      '</div>';
  }

  function zhang_renderQuiz() {
    zhang_quizBox.innerHTML = zhang_QUIZ.map((zhang_q, zhang_qi) => (
      '<div class="zhang_quiz_item">' +
        '<p class="zhang_quiz_q">' + (zhang_qi + 1) + '. ' + zhang_common.zhang_escape(zhang_q.title) + '</p>' +
        '<div class="zhang_quiz_options">' +
          zhang_q.options.map((zhang_option, zhang_oi) => (
            '<label class="zhang_quiz_option">' +
              '<input type="radio" name="zhang_q' + zhang_qi + '" value="' + zhang_oi + '" />' +
              '<span>' + String.fromCharCode(65 + zhang_oi) + '. ' + zhang_common.zhang_escape(zhang_option) + '</span>' +
            '</label>'
          )).join('') +
        '</div>' +
      '</div>'
    )).join('');
  }

  function zhang_renderChecklist(zhang_list) {
    zhang_aiList.innerHTML = zhang_list.map((zhang_item) => (
      '<article class="zhang_prep_item">' +
        '<span class="zhang_chip">' + zhang_common.zhang_escape(zhang_item.category) + '</span>' +
        '<h3 class="zhang_prep_item_name">' + zhang_common.zhang_escape(zhang_item.item) + '</h3>' +
        '<p class="zhang_prep_item_reason">' + zhang_common.zhang_escape(zhang_item.reason) + '</p>' +
      '</article>'
    )).join('');
  }

  /* ===== 数据请求 ===== */
  async function zhang_loadPreparedness() {
    try {
      const zhang_data = zhang_common.zhang_ensureOk(await zhang_common.zhang_request('/api/user/preparedness'));
      zhang_applyState(zhang_data);
    } catch (zhang_err) {
      console.error('[安立方指数] 加载失败：', zhang_err);
      zhang_scoreEl.textContent = '--';
      zhang_common.zhang_toast('指数加载失败：' + zhang_err.message, 'error');
    }
  }

  async function zhang_saveItem(zhang_itemKey, zhang_checked) {
    const zhang_data = zhang_common.zhang_ensureOk(await zhang_common.zhang_request('/api/user/preparedness', {
      method: 'POST',
      body: { itemKey: zhang_itemKey, checked: zhang_checked }
    }));
    zhang_applyState(zhang_data);
    return zhang_data;
  }

  /* ===== 模块 A：AI 物资参谋 ===== */
  function zhang_setAiLoading(zhang_loading) {
    zhang_aiSubmit.disabled = zhang_loading;
    zhang_aiApply.disabled = zhang_loading;
    zhang_aiSubmit.innerHTML = zhang_loading
      ? '<span class="zhang_spinner" aria-hidden="true"></span>生成中…'
      : '生成清单';
    zhang_aiStatus.textContent = zhang_loading
      ? '正在调用 AI 物资参谋，请稍候…'
      : '按家庭情况生成 8-12 条物资建议';
  }

  async function zhang_submitChecklist(zhang_event) {
    zhang_event.preventDefault();

    const zhang_people = Number(zhang_peopleInput.value);
    if (!Number.isInteger(zhang_people) || zhang_people < 1 || zhang_people > 10) {
      zhang_common.zhang_toast('家庭人数需为 1-10 的整数', 'error');
      zhang_peopleInput.focus();
      return;
    }

    const zhang_members = Array.prototype.slice
      .call(document.querySelectorAll('input[name="zhang_member"]:checked'))
      .map((zhang_input) => zhang_input.value);
    const zhang_disaster = zhang_disasterSelect.value;

    zhang_aiAlert.hidden = true;
    zhang_setAiLoading(true);

    try {
      const zhang_result = await zhang_common.zhang_request('/api/ai/checklist', {
        method: 'POST',
        body: { people: zhang_people, members: zhang_members, disaster: zhang_disaster }
      });
      const zhang_data = zhang_common.zhang_ensureOk(zhang_result);
      const zhang_list = zhang_data.list || [];
      console.log('[AI 物资参谋] 清单数据：', zhang_data);

      if (zhang_data.source === 'fallback') {
        zhang_aiAlert.hidden = false;
        zhang_aiAlert.className = 'zhang_alert zhang_alert_info';
        zhang_aiAlert.textContent = zhang_result.msg || 'AI 服务暂不可用，已降级为本地规则清单。';
        zhang_common.zhang_toast('AI 服务暂不可用，已使用本地规则清单', 'error');
      } else {
        zhang_aiAlert.hidden = false;
        zhang_aiAlert.className = 'zhang_alert zhang_alert_success';
        zhang_aiAlert.textContent = '生成成功：模型 ' + (zhang_data.model || 'AI') + '，共 ' + zhang_list.length + ' 条物资建议。';
      }

      if (!zhang_list.length) {
        zhang_aiList.innerHTML = '';
        zhang_aiState.hidden = false;
        zhang_aiState.className = 'zhang_state';
        zhang_aiState.textContent = '接口调用成功，但返回的清单为空，请调整条件后重试。';
        zhang_aiActions.hidden = true;
        return;
      }

      zhang_renderChecklist(zhang_list);
      zhang_aiState.hidden = true;
      zhang_aiActions.hidden = false;
    } catch (zhang_err) {
      console.error('[AI 物资参谋] 生成失败：', zhang_err);
      zhang_aiState.hidden = false;
      zhang_aiState.className = 'zhang_state zhang_state_fail';
      zhang_aiState.textContent = '生成失败：' + zhang_err.message;
      zhang_aiActions.hidden = true;
      zhang_common.zhang_toast('生成失败：' + zhang_err.message, 'error');
    } finally {
      zhang_setAiLoading(false);
    }
  }

  async function zhang_applyChecklist() {
    if (zhang_applying) return;
    zhang_applying = true;
    zhang_aiApply.disabled = true;
    try {
      const zhang_data = zhang_common.zhang_ensureOk(await zhang_common.zhang_request('/api/user/preparedness', {
        method: 'POST',
        body: { items: { water: true, food: true, kit: true, flashlight: true } }
      }));
      zhang_applyState(zhang_data);
      zhang_common.zhang_toast('已将四项基础物资加入我的准备', 'success');
    } catch (zhang_err) {
      console.error('[AI 物资参谋] 加入准备清单失败：', zhang_err);
      zhang_common.zhang_toast('加入失败：' + zhang_err.message, 'error');
    } finally {
      zhang_applying = false;
      zhang_aiApply.disabled = false;
    }
  }

  /* ===== 模块 B：我的准备清单 ===== */
  function zhang_bindCheckboxes() {
    zhang_checkInputs.forEach((zhang_input) => {
      zhang_input.addEventListener('change', async () => {
        const zhang_key = zhang_input.getAttribute('data-key');
        const zhang_checked = zhang_input.checked;
        zhang_input.disabled = true;
        try {
          await zhang_saveItem(zhang_key, zhang_checked);
          zhang_common.zhang_toast(
            (zhang_checked ? '已记录准备：' : '已取消准备：') + (zhang_ITEM_NAME[zhang_key] || zhang_key),
            'success'
          );
        } catch (zhang_err) {
          console.error('[准备清单] 保存失败：', zhang_err);
          zhang_input.checked = !zhang_checked;
          zhang_common.zhang_toast('保存失败：' + zhang_err.message, 'error');
        } finally {
          zhang_input.disabled = false;
        }
      });
    });
  }

  /* ===== 模块 C：安全路线与预警 ===== */
  function zhang_bindRouteButtons() {
    zhang_routeButtons.forEach((zhang_button) => {
      zhang_button.addEventListener('click', async () => {
        const zhang_key = zhang_button.getAttribute('data-key');
        zhang_button.disabled = true;
        try {
          await zhang_saveItem(zhang_key, true);
          zhang_common.zhang_toast('状态已更新，指数已刷新', 'success');
        } catch (zhang_err) {
          console.error('[安全路线] 状态保存失败：', zhang_err);
          zhang_common.zhang_toast('保存失败：' + zhang_err.message, 'error');
        } finally {
          zhang_button.disabled = false;
        }
      });
    });
  }

  /* ===== 模块 D：防灾小测验 ===== */
  async function zhang_submitDrill(zhang_event) {
    zhang_event.preventDefault();

    let zhang_score = 0;
    for (let zhang_i = 0; zhang_i < zhang_QUIZ.length; zhang_i += 1) {
      const zhang_picked = zhang_drillForm.querySelector('input[name="zhang_q' + zhang_i + '"]:checked');
      if (!zhang_picked) {
        zhang_common.zhang_toast('请先完成第 ' + (zhang_i + 1) + ' 题', 'error');
        return;
      }
      if (Number(zhang_picked.value) === zhang_ANSWER[zhang_i]) {
        zhang_score += 1;
      }
    }

    const zhang_total = zhang_QUIZ.length;
    const zhang_before = zhang_current ? Number(zhang_current.score) || 0 : 0;

    zhang_drillSubmit.disabled = true;
    zhang_drillSubmit.innerHTML = '<span class="zhang_spinner" aria-hidden="true"></span>提交中…';

    try {
      const zhang_data = zhang_common.zhang_ensureOk(await zhang_common.zhang_request('/api/user/drill', {
        method: 'POST',
        body: { score: zhang_score, total: zhang_total }
      }));
      console.log('[防灾测验] 提交结果：', zhang_data);

      const zhang_preparedness = zhang_data.preparedness;
      zhang_applyState(zhang_preparedness);

      const zhang_after = zhang_preparedness ? Number(zhang_preparedness.score) || 0 : zhang_before;
      const zhang_diff = Math.round((zhang_after - zhang_before) * 10) / 10;
      const zhang_level = zhang_preparedness ? zhang_preparedness.level : '';

      zhang_drillResult.hidden = false;
      zhang_drillResult.className = 'zhang_alert ' + (zhang_score === zhang_total ? 'zhang_alert_success' : 'zhang_alert_info');
      zhang_drillResult.textContent = '本次得分 ' + zhang_score + ' / ' + zhang_total +
        '，等级：' + zhang_level +
        '；安立方指数 ' + zhang_before + ' → ' + zhang_after + '（' + (zhang_diff >= 0 ? '+' : '') + zhang_diff + ' 分）';
      zhang_common.zhang_toast('演练记录已保存', 'success');
    } catch (zhang_err) {
      console.error('[防灾测验] 提交失败：', zhang_err);
      zhang_drillResult.hidden = false;
      zhang_drillResult.className = 'zhang_alert zhang_alert_error';
      zhang_drillResult.textContent = '提交失败：' + zhang_err.message;
      zhang_common.zhang_toast('提交失败：' + zhang_err.message, 'error');
    } finally {
      zhang_drillSubmit.disabled = false;
      zhang_drillSubmit.textContent = '提交答卷';
    }
  }

  /* ===== 初始化 ===== */
  document.addEventListener('DOMContentLoaded', () => {
    if (!zhang_common.zhang_requireLogin()) return;

    zhang_renderQuiz();
    zhang_bindCheckboxes();
    zhang_bindRouteButtons();
    zhang_aiForm.addEventListener('submit', zhang_submitChecklist);
    zhang_aiApply.addEventListener('click', zhang_applyChecklist);
    zhang_drillForm.addEventListener('submit', zhang_submitDrill);
    zhang_loadPreparedness();
  });
})();
