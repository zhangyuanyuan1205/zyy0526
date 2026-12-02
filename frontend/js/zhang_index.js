/**
 * 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-02 | 大模型：DeepSeek-V4.1-Flash
 * 首页脚本：Canvas 粒子 + 立方体背景动画，接口数据输出到控制台
 */
(function () {
  'use strict';

  // ===== DOM =====
  const zhang_canvas = document.getElementById('zhang_canvas');
  const zhang_ctx = zhang_canvas.getContext('2d');
  const zhang_statusEl = document.getElementById('zhang_api_status');
  const zhang_countEl = document.getElementById('zhang_page_count');

  // ===== 状态 =====
  const zhang_colorList = ['46,230,197', '255,180,84', '122,186,255'];
  const zhang_cubeVertices = [
    [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
    [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
  ];
  const zhang_cubeEdges = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7]
  ];

  let zhang_width = 0;
  let zhang_height = 0;
  let zhang_particles = [];
  let zhang_rafId = 0;
  let zhang_angleX = 0.42;
  let zhang_angleY = 0.62;
  const zhang_reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ===== Canvas 尺寸与小点生成 =====
  function zhang_resize() {
    const zhang_dpr = Math.min(window.devicePixelRatio || 1, 2);
    zhang_width = window.innerWidth;
    zhang_height = window.innerHeight;

    zhang_canvas.width = Math.floor(zhang_width * zhang_dpr);
    zhang_canvas.height = Math.floor(zhang_height * zhang_dpr);
    zhang_canvas.style.width = zhang_width + 'px';
    zhang_canvas.style.height = zhang_height + 'px';
    zhang_ctx.setTransform(zhang_dpr, 0, 0, zhang_dpr, 0, 0);

    zhang_createParticles();
  }

  function zhang_createParticles() {
    const zhang_total = Math.max(26, Math.min(88, Math.round(zhang_width / 18)));
    zhang_particles = [];

    for (let zhang_i = 0; zhang_i < zhang_total; zhang_i++) {
      zhang_particles.push({
        zhang_x: Math.random() * zhang_width,
        zhang_y: Math.random() * zhang_height,
        zhang_vx: (Math.random() - 0.5) * 0.26,
        zhang_vy: (Math.random() - 0.5) * 0.26,
        zhang_r: Math.random() * 1.5 + 0.7,
        zhang_color: zhang_colorList[zhang_i % zhang_colorList.length]
      });
    }
  }

  // ===== 立方体透视投影 =====
  function zhang_projectPoint(zhang_point, zhang_size, zhang_ax, zhang_ay, zhang_cx, zhang_cy) {
    const [zhang_x, zhang_y, zhang_z] = zhang_point;

    const zhang_cosY = Math.cos(zhang_ay);
    const zhang_sinY = Math.sin(zhang_ay);
    const zhang_x1 = zhang_x * zhang_cosY - zhang_z * zhang_sinY;
    const zhang_z1 = zhang_x * zhang_sinY + zhang_z * zhang_cosY;

    const zhang_cosX = Math.cos(zhang_ax);
    const zhang_sinX = Math.sin(zhang_ax);
    const zhang_y1 = zhang_y * zhang_cosX - zhang_z1 * zhang_sinX;
    const zhang_z2 = zhang_y * zhang_sinX + zhang_z1 * zhang_cosX;

    const zhang_fov = 3.6;
    const zhang_scale = zhang_fov / (zhang_fov + zhang_z2);

    return [
      zhang_cx + zhang_x1 * zhang_size * zhang_scale,
      zhang_cy + zhang_y1 * zhang_size * zhang_scale
    ];
  }

  function zhang_drawCube() {
    if (zhang_width < 720) return;

    const zhang_size = Math.min(zhang_width, zhang_height) * 0.26;
    const zhang_cx = zhang_width * 0.5;
    const zhang_cy = zhang_height * 0.55;
    const zhang_points = zhang_cubeVertices.map((zhang_v) =>
      zhang_projectPoint(zhang_v, zhang_size, zhang_angleX, zhang_angleY, zhang_cx, zhang_cy)
    );

    zhang_ctx.save();
    zhang_ctx.lineWidth = 1;
    zhang_ctx.strokeStyle = 'rgba(46, 230, 197, 0.14)';
    zhang_ctx.beginPath();
    zhang_cubeEdges.forEach(([zhang_a, zhang_b]) => {
      zhang_ctx.moveTo(zhang_points[zhang_a][0], zhang_points[zhang_a][1]);
      zhang_ctx.lineTo(zhang_points[zhang_b][0], zhang_points[zhang_b][1]);
    });
    zhang_ctx.stroke();

    zhang_ctx.fillStyle = 'rgba(255, 180, 84, 0.2)';
    zhang_points.forEach(([zhang_px, zhang_py]) => {
      zhang_ctx.beginPath();
      zhang_ctx.arc(zhang_px, zhang_py, 1.6, 0, Math.PI * 2);
      zhang_ctx.fill();
    });
    zhang_ctx.restore();
  }

  // ===== 粒子与连线 =====
  function zhang_moveParticles(zhang_enableMove) {
    zhang_particles.forEach((zhang_p) => {
      if (zhang_enableMove) {
        zhang_p.zhang_x += zhang_p.zhang_vx;
        zhang_p.zhang_y += zhang_p.zhang_vy;

        if (zhang_p.zhang_x < -10) zhang_p.zhang_x = zhang_width + 10;
        if (zhang_p.zhang_x > zhang_width + 10) zhang_p.zhang_x = -10;
        if (zhang_p.zhang_y < -10) zhang_p.zhang_y = zhang_height + 10;
        if (zhang_p.zhang_y > zhang_height + 10) zhang_p.zhang_y = -10;
      }
    });
  }

  function zhang_drawParticles() {
    const zhang_linkDist = 132;

    zhang_ctx.save();
    zhang_ctx.lineWidth = 1;
    for (let zhang_i = 0; zhang_i < zhang_particles.length; zhang_i++) {
      const zhang_p1 = zhang_particles[zhang_i];
      for (let zhang_j = zhang_i + 1; zhang_j < zhang_particles.length; zhang_j++) {
        const zhang_p2 = zhang_particles[zhang_j];
        const zhang_dx = zhang_p1.zhang_x - zhang_p2.zhang_x;
        const zhang_dy = zhang_p1.zhang_y - zhang_p2.zhang_y;
        const zhang_dist = Math.hypot(zhang_dx, zhang_dy);

        if (zhang_dist < zhang_linkDist) {
          zhang_ctx.strokeStyle = 'rgba(122, 186, 255, ' + ((1 - zhang_dist / zhang_linkDist) * 0.18).toFixed(3) + ')';
          zhang_ctx.beginPath();
          zhang_ctx.moveTo(zhang_p1.zhang_x, zhang_p1.zhang_y);
          zhang_ctx.lineTo(zhang_p2.zhang_x, zhang_p2.zhang_y);
          zhang_ctx.stroke();
        }
      }
    }

    zhang_particles.forEach((zhang_p) => {
      zhang_ctx.fillStyle = 'rgba(' + zhang_p.zhang_color + ', 0.72)';
      zhang_ctx.beginPath();
      zhang_ctx.arc(zhang_p.zhang_x, zhang_p.zhang_y, zhang_p.zhang_r, 0, Math.PI * 2);
      zhang_ctx.fill();
    });
    zhang_ctx.restore();
  }

  function zhang_drawFrame() {
    zhang_ctx.clearRect(0, 0, zhang_width, zhang_height);
    zhang_drawCube();
    zhang_drawParticles();
  }

  function zhang_render() {
    zhang_moveParticles(true);
    zhang_drawFrame();

    zhang_angleY += 0.0022;
    zhang_angleX += 0.0009;
    zhang_rafId = requestAnimationFrame(zhang_render);
  }

  // ===== 接口数据（统一输出到控制台） =====
  async function zhang_loadSiteInfo() {
    try {
      const zhang_response = await fetch('/api/site/info');
      const zhang_result = await zhang_response.json();
      console.log('[接口] GET /api/site/info 返回：', zhang_result);

      if (zhang_result.code !== 0) {
        throw new Error(zhang_result.msg);
      }

      zhang_statusEl.classList.add('is_ok');
      zhang_statusEl.innerHTML = '<i class="zhang_status_dot" aria-hidden="true"></i>接口正常 · 端口 9526';
    } catch (zhang_err) {
      console.error('[接口] GET /api/site/info 请求失败：', zhang_err);
      zhang_statusEl.classList.add('is_fail');
      zhang_statusEl.innerHTML = '<i class="zhang_status_dot" aria-hidden="true"></i>接口未连通（请通过 npm start 启动后端）';
    }
  }

  // ===== 初始化 =====
  function zhang_init() {
    zhang_resize();
    zhang_countEl.textContent = document.querySelectorAll('.zhang_nav_card').length;

    if (zhang_reducedMotion) {
      zhang_drawFrame();
    } else {
      zhang_rafId = requestAnimationFrame(zhang_render);
    }

    let zhang_resizeTimer = 0;
    window.addEventListener('resize', () => {
      window.clearTimeout(zhang_resizeTimer);
      zhang_resizeTimer = window.setTimeout(() => {
        zhang_resize();
        if (zhang_reducedMotion) zhang_drawFrame();
      }, 150);
    });

    document.addEventListener('visibilitychange', () => {
      if (zhang_reducedMotion) return;
      if (document.hidden) {
        cancelAnimationFrame(zhang_rafId);
      } else {
        zhang_rafId = requestAnimationFrame(zhang_render);
      }
    });

    zhang_loadSiteInfo();
  }

  zhang_init();
})();
