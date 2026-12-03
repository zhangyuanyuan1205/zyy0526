<!--
 姓名：张圆圆 | 学号：24001010526 | 时间：2026-12-02 | 大模型：DeepSeek-V4.1-Flash
-->

# 数据库记录 zhang_database.md（追加写入，禁止覆盖）

按执行顺序记录全部 SQL，仅凭本文件即可在新机器上完整重建数据库。
执行顺序：先建库 → 再建表 → 最后插入测试数据。

---

## 1. 创建数据库

```sql
-- 执行时间：2026-12-02 08:45
CREATE DATABASE IF NOT EXISTS `zhang_anlifang`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;
```

---

## 2. 复用既有数据表 zhang_news（本次未改动结构、未新增数据）

```sql
-- 记录时间：2026-12-02 10:20
-- 说明：科技新闻列表页直接读取该表既有数据（共 16 条），表结构与数据由既有环境提供，
--       本次任务只新增读取接口，未执行 CREATE / ALTER / INSERT。
CREATE TABLE `zhang_news` (
  `zhang_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '新闻ID',
  `zhang_title` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '新闻标题',
  `zhang_category` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '新闻分类',
  `zhang_source` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '来源',
  `zhang_summary` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '摘要',
  `zhang_content` text COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '正文',
  `zhang_publish_time` datetime NOT NULL COMMENT '发布时间',
  `zhang_view_count` int unsigned NOT NULL DEFAULT '0' COMMENT '浏览量',
  `zhang_created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`zhang_id`),
  KEY `zhang_idx_publish_time` (`zhang_publish_time`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='应急防灾科技新闻表';
```

当前数据量：16 条（`SELECT COUNT(*) FROM zhang_news` 实测），按 `zhang_publish_time` 倒序供列表页使用。

---

## 3. 新建图文列表表 zhang_gallery 并插入测试数据

```sql
-- 执行时间：2026-12-02 10:55
CREATE TABLE IF NOT EXISTS `zhang_gallery` (
  `zhang_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '图文ID',
  `zhang_title` varchar(100) NOT NULL COMMENT '标题',
  `zhang_desc` varchar(255) NOT NULL COMMENT '图文说明',
  `zhang_image` varchar(255) NOT NULL COMMENT '图片路径',
  `zhang_category` varchar(30) NOT NULL COMMENT '分类',
  `zhang_sort` int unsigned NOT NULL DEFAULT '0' COMMENT '排序值',
  `zhang_created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`zhang_id`),
  KEY `zhang_idx_sort` (`zhang_sort`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='应急防灾图文列表';

INSERT INTO `zhang_gallery`
  (`zhang_title`, `zhang_desc`, `zhang_image`, `zhang_category`, `zhang_sort`)
VALUES
('地震避险三步法：伏地、遮挡、手抓牢', '强震来临时就近躲避，蹲伏在结实桌下，护住头颈并抓牢桌腿，远离玻璃窗与外墙。', 'images/zhang_gallery_01.svg', '地震避险', 1),
('火灾逃生：低姿捂鼻，不乘电梯', '用湿毛巾捂住口鼻贴地前行，沿疏散指示走楼梯撤离，切勿返回取物或乘坐电梯。', 'images/zhang_gallery_02.svg', '火灾逃生', 2),
('洪涝自救：向高处转移，不涉水', '接到预警后尽快转移至高处，避开涵洞、地下车库与带电设施，不贸然涉水行走。', 'images/zhang_gallery_03.svg', '洪涝自救', 3),
('台风防护：加固门窗，清理阳台', '台风来临前关紧门窗并贴防爆膜，收回阳台花盆与晾衣架，外出远离广告牌与临时建筑。', 'images/zhang_gallery_04.svg', '台风防护', 4),
('心肺复苏：按压 100 至 120 次每分钟', '确认环境安全后判断意识与呼吸，胸外按压深度 5 至 6 厘米，配合人工呼吸持续施救。', 'images/zhang_gallery_05.svg', '急救技能', 5),
('燃气泄漏：关阀开窗，禁明火电器', '闻到异味立即关闭阀门并开窗通风，不开关灯具与电器，到室外安全处拨打报修电话。', 'images/zhang_gallery_06.svg', '燃气安全', 6),
('电梯困人：按警铃等待，勿强扒门', '按下警铃与对讲按钮呼救，保持镇定等待救援，不要强行扒门或攀爬轿顶逃生。', 'images/zhang_gallery_07.svg', '电梯安全', 7),
('家庭应急包：饮水、口粮、药品与手电', '按家庭人数准备三天用量的饮用水与食品，配备常用药品、手电、口哨和证件复印件。', 'images/zhang_gallery_08.svg', '应急准备', 8);
```

配套图片：`frontend/images/zhang_gallery_01.svg` ~ `zhang_gallery_08.svg`（自行绘制的 SVG 插图，无需外链）。

---

## 4. 图文列表改用实拍图片（更新 zhang_image 字段）

```sql
-- 执行时间：2026-12-03 16:05
-- 说明：图片已下载至 frontend/images，文件名不含汉字、语义化命名
UPDATE `zhang_gallery` SET `zhang_image` = 'images/earthquake_duck_and_cover.jpg' WHERE `zhang_id` = 1;
UPDATE `zhang_gallery` SET `zhang_image` = 'images/fire_escape_stairwell.jpg' WHERE `zhang_id` = 2;
UPDATE `zhang_gallery` SET `zhang_image` = 'images/flood_rescue_boat.jpg' WHERE `zhang_id` = 3;
UPDATE `zhang_gallery` SET `zhang_image` = 'images/typhoon_window_board_up.jpg' WHERE `zhang_id` = 4;
UPDATE `zhang_gallery` SET `zhang_image` = 'images/cpr_training.jpg' WHERE `zhang_id` = 5;
UPDATE `zhang_gallery` SET `zhang_image` = 'images/gas_leak_valve_check.jpg' WHERE `zhang_id` = 6;
UPDATE `zhang_gallery` SET `zhang_image` = 'images/elevator_rescue.jpg' WHERE `zhang_id` = 7;
UPDATE `zhang_gallery` SET `zhang_image` = 'images/family_emergency_kit.jpg' WHERE `zhang_id` = 8;
```

各图片尺寸均为 2240 × 1680（4:3），与列表卡片比例一致；原 SVG 插图保留在 `frontend/images/` 作为备用素材。

---

> 后续建表、改表与测试数据 `INSERT` 将按执行顺序继续追加在本文件末尾。

---

## 5. zhang_guide 增加正文列并补齐 12 条正文（2026-12-03）

```sql
-- 执行时间：2026-12-03 10:10
ALTER TABLE `zhang_guide`
  ADD COLUMN `zhang_content` text COLLATE utf8mb4_unicode_ci NULL COMMENT '科普正文' AFTER `zhang_summary`;

UPDATE `zhang_guide` SET `zhang_content` = '地震发生的瞬间，最危险的往往不是脚下的震动，而是头顶坠落的灯具、玻璃碎片和倾倒的柜体。感觉到晃动时不要慌张奔跑，立即在最近的安全位置完成"趴下、掩护、稳住"三个动作：趴低身体降低重心，钻到结实桌子或承重墙角落下方，一只手护住后颈与头部，另一只手抓牢桌腿等固定物，避免在晃动中被甩出遮挡范围。\n\n如果身边没有桌子，可以蹲在内墙墙角，用坐垫、书包护住头颈，与玻璃窗、外墙、吊灯保持距离。晃动持续期间不要试图冲下楼梯，也不要使用电梯。主震结束后，先确认自身与家人伤情，关闭燃气总阀与电源，穿好鞋子防止碎玻璃割伤，携带应急包沿安全通道有序撤离到空旷地带；撤离途中避开围墙、广告牌与老旧建筑，到达集合点后留意余震提示，不要急于返回室内取物。' WHERE `zhang_id` = 1;

UPDATE `zhang_guide` SET `zhang_content` = '火灾中真正的杀手是高温烟气而不是火焰。发现火情后先判断烟气方向：如果走廊尚未被烟封堵，立即用湿毛巾捂住口鼻，弯腰低姿沿疏散指示方向撤离，因为贴近地面 30 至 60 厘米处空气相对清洁；撤离时随手关闭身后的房门，可以显著延缓火势蔓延。全程严禁乘坐电梯，电梯井会成为烟囱，且断电后极易被困。\n\n如果门外已经浓烟滚滚无法通过，应退回房间固守待援：关紧房门，用湿毛巾、床单堵住门缝，向门板泼水降温，到阳台或窗口挥舞鲜艳衣物、用手电闪烁发出求救信号，并拨打 119 说明楼栋、楼层与房间号。切记不要为了取回财物返回火场，也不要在没有防护的情况下穿越浓烟区域。' WHERE `zhang_id` = 2;

UPDATE `zhang_guide` SET `zhang_content` = '暴雨内涝的危险常常藏在看不见的地方。积水会掩盖井盖缺失、路面塌陷与电线漏电，15 厘米深的流动积水就足以让成年人站立不稳，30 厘米即可冲走小型汽车。收到暴雨预警后应尽量减少外出，必须出行时避开下穿隧道、地下车库、地下通道与河道两侧，不要贸然涉水，更不要在水中骑行或驾车强行通过。\n\n如果车辆在积水中熄火，应立即解锁车门车窗，在进水尚未淹没车门时迅速离车，转移到地势较高处；车门无法打开时使用安全锤击打侧窗边角破窗逃生。居家时把重要物品与电器转移到高处，检查阳台与屋顶排水口，备好饮用水、照明与充电设备，并持续关注气象部门发布的预警等级与转移通知。' WHERE `zhang_id` = 3;

UPDATE `zhang_guide` SET `zhang_content` = '家庭应急包是灾害发生后最初 72 小时的生命保障。建议按家庭人数准备三天用量的瓶装饮用水（每人每天约 3 升）与高热量、免烹调的食品，如压缩饼干、罐头、坚果和能量棒，并每半年检查一次保质期、及时轮换。\n\n除水与食物外，还应配备：手电筒与备用电池、应急口哨、多功能刀具、急救包与常用处方药、口罩与手套、保温毯、充电宝与数据线、少量现金、身份证与保单复印件、家庭成员联系卡。所有物品集中放在防水背包中，置于玄关等便于随手取用的位置，并让每位家庭成员都知道存放地点与使用方法，定期开展一次全家清点演练。' WHERE `zhang_id` = 4;

UPDATE `zhang_guide` SET `zhang_content` = '台风登陆前 24 小时是防御的黄金窗口。首先关注气象台发布的风力与路径预报，确认是否需要停工停课；随后加固门窗，可在玻璃上贴米字形胶带减少碎裂飞溅，检查并锁紧推拉窗，收回阳台上的花盆、晾衣架、拖把等易坠物品，避免高空坠物伤人。\n\n同时清理屋顶与阳台排水口，防止暴雨积水倒灌；储备至少三天的饮用水、食品、药品与照明设备，给手机和充电宝充满电；车辆停放在地势较高且远离大树、广告牌的位置。台风影响期间尽量留在室内，远离门窗与外墙，如遇断电使用手电而不要点蜡烛；收到转移通知时服从安排，不擅自外出看浪、拍照或涉水通行。' WHERE `zhang_id` = 5;

UPDATE `zhang_guide` SET `zhang_content` = '被洪水围困时，第一原则是向高处转移并保持可见。迅速转移到坚固建筑的楼上、屋顶或地势较高的公共建筑，切勿躲在土坯房、围墙与临时搭建物内；转移时不要游泳或徒步穿越急流，也不要攀爬带电的电线杆与铁塔附近的结构。\n\n到达安全位置后，用鲜艳衣物、手电、镜子反光或口哨有节奏地向外界发出求救信号，白天可挥舞衣物，夜间用灯光闪烁；拨打 119、110 说明所在精确位置、被困人数与身体状况。等待救援期间收集干净的饮用水与可漂浮的救生器材，保持体力、避免剧烈活动，不要轻易下水尝试自救，除非水位快速上涨且已有可靠漂浮物。' WHERE `zhang_id` = 6;

UPDATE `zhang_guide` SET `zhang_content` = '电梯困人时，轿厢并不是密闭缺氧空间，盲目自救反而更危险。被困后先保持冷静，按下轿厢内的警铃按钮与对讲按钮，向值班室说明楼栋、电梯编号与被困人数；若对讲无人应答，用手机拨打电梯内张贴的维保电话或 119 求助，并间歇性拍打轿门引起外界注意。\n\n等待救援期间不要强行扒开轿门，不要攀爬轿顶，也不要在轿厢内跳跃，以免轿厢意外移动造成坠落或剪切伤害。如果同行有老人、儿童或身体不适者，让其靠墙坐下、保持平稳呼吸。救援人员到场后会先确认轿厢位置再实施开门，请配合指令、有序离开，不要争抢。' WHERE `zhang_id` = 7;

UPDATE `zhang_guide` SET `zhang_content` = '燃气本身经过加臭处理，闻到类似臭鸡蛋的气味就要高度警惕。发现泄漏后第一时间关闭燃气总阀，轻轻打开门窗通风，让空气对流稀释聚集的燃气；整个过程不要开关任何电器，包括排风扇、抽油烟机、灯具和门铃，也不要使用手机与打火机，因为微小电火花即可引燃混合气体。\n\n完成关阀通风后，人员迅速撤到室外空旷处，再拨打燃气公司报修电话或 119；如果气味浓烈或已听到漏气声，不要返回室内寻找漏点，等待专业人员携带检测设备处置。日常应定期检查胶管是否老化、接口是否松动，燃气灶使用后确认阀门关闭，厨房保持通风，并安装合格的燃气报警器。' WHERE `zhang_id` = 8;

UPDATE `zhang_guide` SET `zhang_content` = '心搏骤停后的四分钟是抢救的黄金时间，脑组织在缺氧四到六分钟后开始发生不可逆损伤。发现有人倒地，先确认现场环境安全，轻拍双肩并大声呼唤判断意识，同时观察胸廓是否有起伏、有无正常呼吸；确认无反应且无正常呼吸后，立即高声呼救并指定专人拨打 120、取来 AED。\n\n随后开始胸外按压：双手掌根重叠置于两乳头连线中点，手臂伸直垂直向下按压，深度 5 至 6 厘米，频率 100 至 120 次每分钟，每次按压后让胸廓充分回弹，尽量减少中断。受过训练者可按照 30 次按压配合 2 次人工呼吸循环操作，直到患者恢复呼吸或急救人员接手；AED 到达后尽快开机，按语音提示贴片并听从除颤指令。' WHERE `zhang_id` = 9;

UPDATE `zhang_guide` SET `zhang_content` = '高层建筑发生火灾时，"逃生还是固守"取决于火势位置与烟气蔓延方向。如果起火点在本层或上层，且疏散楼梯间无明显烟气，应果断沿楼梯向下撤离，进入楼梯间后随手关闭防火门，靠右侧有序下行，不拥挤、不逆行、不乘电梯。\n\n如果起火点在楼下且楼梯间已被浓烟封堵，贸然穿越浓烟比固守更危险。此时应退回房间，关紧入户门，用湿毛巾、胶带封堵门缝，向门板与地面泼水降温，转移到有外窗的房间，在窗口挥舞鲜艳衣物或用手电发出求救信号，并拨打 119 报告具体楼层与房间。任何时候都不要跳楼，三层以上跳楼生还率极低，等待消防救援才是正确选择。' WHERE `zhang_id` = 10;

UPDATE `zhang_guide` SET `zhang_content` = '被埋在废墟下时，保存体力比大声呼喊更重要。先检查自身是否有出血与骨折，用衣物、布条对出血部位加压包扎，尽量固定受伤肢体；随后轻轻清理口鼻附近的灰尘，用湿布捂住口鼻减少粉尘吸入，扩大周围可呼吸的空间，但不要随意搬动压住身体的沉重构件，以免引起二次坍塌。\n\n求救时应采取"有节奏、间歇性"的方式：用石块或金属管敲击管道、墙体，间隔一段时间重复，声音比呼喊传得更远且更省力；听到救援人员靠近时再呼救。注意节省手机电量，关闭不必要的功能，仅在信号稳定时发送定位与伤情信息。保持冷静、控制呼吸频率，坚信救援正在进行，是延长生存时间的重要因素。' WHERE `zhang_id` = 11;

UPDATE `zhang_guide` SET `zhang_content` = '规范的心肺复苏动作由判断、呼救、按压、通气四个环节组成。判断阶段轻拍患者双肩并呼唤，同时用 5 至 10 秒观察呼吸，若患者无反应且无正常呼吸，立即进入施救流程；呼救时明确指定某人拨打 120、某人取 AED，避免围观者互相观望。\n\n按压阶段让患者仰卧于坚硬平面，施救者跪在其一侧，双手掌根重叠、手指交叉抬起，以髋关节为支点垂直下压，深度 5 至 6 厘米，频率 100 至 120 次每分钟，保证每次回弹充分；每完成 30 次按压给予 2 次人工呼吸，吹气时观察胸廓抬起、每次约 1 秒。AED 到达后立即开机并按语音提示操作，除颤后继续按压，直到患者恢复意识呼吸或专业急救人员接手。日常建议参加红十字会等机构组织的实操培训，掌握手感与节奏。' WHERE `zhang_id` = 12;

ALTER TABLE `zhang_guide`
  MODIFY COLUMN `zhang_content` text COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '科普正文';

-- 原有图片为外部链接，统一替换为本地图片，保证全站不引用 CDN
UPDATE `zhang_guide` SET `zhang_image` = 'images/earthquake_duck_and_cover.jpg' WHERE `zhang_id` = 1;
UPDATE `zhang_guide` SET `zhang_image` = 'images/fire_escape_stairwell.jpg' WHERE `zhang_id` = 2;
UPDATE `zhang_guide` SET `zhang_image` = 'images/flood_rescue_boat.jpg' WHERE `zhang_id` = 3;
UPDATE `zhang_guide` SET `zhang_image` = 'images/family_emergency_kit.jpg' WHERE `zhang_id` = 4;
UPDATE `zhang_guide` SET `zhang_image` = 'images/typhoon_window_board_up.jpg' WHERE `zhang_id` = 5;
UPDATE `zhang_guide` SET `zhang_image` = 'images/flood_rescue_boat.jpg' WHERE `zhang_id` = 6;
UPDATE `zhang_guide` SET `zhang_image` = 'images/elevator_rescue.jpg' WHERE `zhang_id` = 7;
UPDATE `zhang_guide` SET `zhang_image` = 'images/gas_leak_valve_check.jpg' WHERE `zhang_id` = 8;
UPDATE `zhang_guide` SET `zhang_image` = 'images/cpr_training.jpg' WHERE `zhang_id` = 9;
UPDATE `zhang_guide` SET `zhang_image` = 'images/fire_escape_stairwell.jpg' WHERE `zhang_id` = 10;
UPDATE `zhang_guide` SET `zhang_image` = 'images/earthquake_duck_and_cover.jpg' WHERE `zhang_id` = 11;
UPDATE `zhang_guide` SET `zhang_image` = 'images/cpr_training.jpg' WHERE `zhang_id` = 12;
```

---

## 6. 新建会话 / 物资勾选 / 演练记录 / 指数权重四张表并插入测试数据（2026-12-03）

```sql
-- 执行时间：2026-12-03 10:12
CREATE TABLE IF NOT EXISTS `zhang_session` (
  `zhang_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '会话ID',
  `zhang_token` varchar(64) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '登录令牌',
  `zhang_user_id` int unsigned NOT NULL COMMENT '用户ID',
  `zhang_expire_time` datetime NOT NULL COMMENT '过期时间',
  `zhang_create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`zhang_id`),
  UNIQUE KEY `zhang_uk_token` (`zhang_token`),
  KEY `zhang_idx_user` (`zhang_user_id`),
  KEY `zhang_idx_expire` (`zhang_expire_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='用户登录会话表';

INSERT INTO `zhang_session` (`zhang_token`, `zhang_user_id`, `zhang_expire_time`, `zhang_create_time`) VALUES
('a1b2c3d4e5f60718293a4b5c6d7e8f90', 1, '2026-12-10 08:30:00', '2026-12-03 08:30:00'),
('b2c3d4e5f60718293a4b5c6d7e8f9012', 2, '2026-12-09 09:10:00', '2026-12-02 09:10:00'),
('c3d4e5f60718293a4b5c6d7e8f90123', 3, '2026-12-08 10:25:00', '2026-12-01 10:25:00'),
('d4e5f60718293a4b5c6d7e8f9012345', 4, '2026-12-08 14:05:00', '2026-12-01 14:05:00'),
('e5f60718293a4b5c6d7e8f90123456', 5, '2026-12-07 16:40:00', '2026-11-30 16:40:00'),
('f60718293a4b5c6d7e8f9012345678', 6, '2026-12-07 19:15:00', '2026-11-30 19:15:00'),
('0718293a4b5c6d7e8f901234567890ab', 7, '2026-12-06 07:50:00', '2026-11-29 07:50:00'),
('18293a4b5c6d7e8f901234567890abcd', 8, '2026-12-06 20:20:00', '2026-11-29 20:20:00');

CREATE TABLE IF NOT EXISTS `zhang_prepared_check` (
  `zhang_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '勾选记录ID',
  `zhang_user_id` int unsigned NOT NULL COMMENT '用户ID',
  `zhang_item_key` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '项目标识：water/food/kit/flashlight/route_marked/route_viewed/alert_read',
  `zhang_checked` tinyint NOT NULL DEFAULT '0' COMMENT '是否已完成：1是 0否',
  `zhang_update_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`zhang_id`),
  UNIQUE KEY `zhang_uk_user_item` (`zhang_user_id`, `zhang_item_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='应急准备勾选表（安立方指数数据来源）';

INSERT INTO `zhang_prepared_check` (`zhang_user_id`, `zhang_item_key`, `zhang_checked`, `zhang_update_time`) VALUES
(1, 'water', 1, '2026-12-02 20:10:00'), (1, 'food', 1, '2026-12-02 20:11:00'),
(1, 'kit', 1, '2026-12-02 20:12:00'), (1, 'flashlight', 1, '2026-12-02 20:13:00'),
(1, 'route_marked', 1, '2026-12-02 20:20:00'), (1, 'alert_read', 1, '2026-12-03 08:00:00'),
(2, 'water', 1, '2026-12-01 18:30:00'), (2, 'food', 1, '2026-12-01 18:31:00'),
(2, 'kit', 0, '2026-12-01 18:32:00'), (2, 'flashlight', 0, '2026-12-01 18:33:00'),
(2, 'route_viewed', 1, '2026-12-01 19:00:00'), (2, 'alert_read', 1, '2026-12-02 09:00:00'),
(3, 'water', 1, '2026-11-30 21:05:00'), (3, 'food', 0, '2026-11-30 21:06:00'),
(3, 'kit', 1, '2026-11-30 21:07:00'), (3, 'flashlight', 0, '2026-11-30 21:08:00'),
(3, 'route_marked', 1, '2026-11-30 21:20:00'), (3, 'alert_read', 1, '2026-12-01 10:30:00'),
(4, 'water', 1, '2026-11-29 15:20:00'), (4, 'food', 1, '2026-11-29 15:21:00'),
(4, 'kit', 1, '2026-11-29 15:22:00'), (4, 'flashlight', 1, '2026-11-29 15:23:00'),
(4, 'route_viewed', 1, '2026-11-29 15:40:00'), (4, 'alert_read', 0, '2026-11-29 15:41:00'),
(5, 'water', 1, '2026-11-28 09:15:00'), (5, 'food', 1, '2026-11-28 09:16:00'),
(5, 'kit', 1, '2026-11-28 09:17:00'), (5, 'flashlight', 1, '2026-11-28 09:18:00'),
(5, 'route_marked', 1, '2026-11-28 09:30:00'), (5, 'alert_read', 1, '2026-11-28 10:00:00'),
(6, 'water', 0, '2026-11-27 20:05:00'), (6, 'food', 0, '2026-11-27 20:06:00'),
(6, 'kit', 0, '2026-11-27 20:07:00'), (6, 'flashlight', 1, '2026-11-27 20:08:00'),
(6, 'route_viewed', 1, '2026-11-27 20:20:00'), (6, 'alert_read', 0, '2026-11-27 20:21:00'),
(7, 'water', 1, '2026-11-26 11:10:00'), (7, 'food', 1, '2026-11-26 11:11:00'),
(7, 'kit', 0, '2026-11-26 11:12:00'), (7, 'flashlight', 0, '2026-11-26 11:13:00'),
(7, 'route_viewed', 0, '2026-11-26 11:20:00'), (7, 'alert_read', 0, '2026-11-26 11:21:00'),
(8, 'water', 0, '2026-11-25 08:40:00'), (8, 'food', 0, '2026-11-25 08:41:00'),
(8, 'kit', 1, '2026-11-25 08:42:00'), (8, 'flashlight', 1, '2026-11-25 08:43:00'),
(8, 'route_viewed', 0, '2026-11-25 08:50:00'), (8, 'alert_read', 0, '2026-11-25 08:51:00');

CREATE TABLE IF NOT EXISTS `zhang_drill_record` (
  `zhang_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '演练记录ID',
  `zhang_user_id` int unsigned NOT NULL COMMENT '用户ID',
  `zhang_score` tinyint unsigned NOT NULL COMMENT '答对题数',
  `zhang_total` tinyint unsigned NOT NULL DEFAULT '3' COMMENT '题目总数',
  `zhang_create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '演练时间',
  PRIMARY KEY (`zhang_id`),
  KEY `zhang_idx_user_time` (`zhang_user_id`, `zhang_create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='防灾小测验演练记录表';

INSERT INTO `zhang_drill_record` (`zhang_user_id`, `zhang_score`, `zhang_total`, `zhang_create_time`) VALUES
(1, 3, 3, '2026-12-02 20:30:00'), (2, 2, 3, '2026-12-01 18:45:00'),
(3, 2, 3, '2026-11-30 21:30:00'), (4, 3, 3, '2026-11-29 16:00:00'),
(5, 3, 3, '2026-11-28 09:45:00'), (6, 1, 3, '2026-11-27 20:30:00'),
(7, 2, 3, '2026-11-26 11:30:00'), (8, 1, 3, '2026-11-25 09:00:00'),
(2, 3, 3, '2026-12-02 19:10:00'), (3, 3, 3, '2026-12-01 20:15:00');

CREATE TABLE IF NOT EXISTS `zhang_weight` (
  `zhang_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '权重ID',
  `zhang_key` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '维度标识',
  `zhang_name` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '维度名称',
  `zhang_weight` decimal(5,2) NOT NULL DEFAULT '0.00' COMMENT '权重分值',
  `zhang_desc` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '计算说明',
  `zhang_enabled` tinyint NOT NULL DEFAULT '1' COMMENT '是否启用：1启用 0扩展占位',
  PRIMARY KEY (`zhang_id`),
  UNIQUE KEY `zhang_uk_key` (`zhang_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='安立方指数维度权重表';

INSERT INTO `zhang_weight` (`zhang_key`, `zhang_name`, `zhang_weight`, `zhang_desc`, `zhang_enabled`) VALUES
('material', '物资储备', 30.00, '饮用水、食品、急救包、手电四项各占 7.5 分，按勾选状态累计', 1),
('knowledge', '知识掌握', 25.00, '取最近一次防灾小测验正确率乘以 25 分', 1),
('route', '路线熟悉', 20.00, '已标记家庭疏散路线得 20 分，仅浏览过路线得 8 分', 1),
('drill', '演练参与', 15.00, '完成至少 1 次防灾演练得满分 15 分', 1),
('info', '信息更新', 10.00, '近 30 天登录且查看过预警信息得 10 分', 1),
('community', '社区联动', 10.00, '扩展维度：参与社区应急志愿活动（暂未启用）', 0),
('family', '家庭联动', 10.00, '扩展维度：家庭成员共同完成应急演练（暂未启用）', 0),
('skill', '技能认证', 10.00, '扩展维度：取得急救或消防技能证书（暂未启用）', 0);
```

执行后数据量实测：`zhang_guide` 12 条（含正文）、`zhang_session` 8 条、`zhang_prepared_check` 48 条、`zhang_drill_record` 10 条、`zhang_weight` 8 条。

---

## 7. 用户密码改为 bcrypt 存储（2026-12-03）

```sql
-- 执行时间：2026-12-03 16:42
-- 说明：8 条测试账号统一使用演示密码 123456，此处写入其 bcrypt 哈希（盐轮 10），
--       仅凭本文件重建数据库后，所有内置账号仍可用 123456 登录。
UPDATE `zhang_user`
SET `zhang_password` = '$2b$10$3h9BxpdgjmXwy.VkV9iHDOAgqJLBPGrBD2rfujPRCHZW0W2Dmln6K';

-- 校验：8 行受影响
-- SELECT zhang_id, zhang_username, zhang_password FROM zhang_user;
```

> 本轮之后的新增建表、改表与数据变更继续追加在本文件末尾。

---

## 8. 完整重建补充：zhang_guide 与 zhang_user 基础建表（2026-12-03）

> 说明：`zhang_guide`、`zhang_user` 为本项目早期已存在的表，前文只记录了后续 ALTER / UPDATE。
> 为保证「仅凭本文件即可在新机器完整重建」，此处补齐两张表的基础建表语句与初始数据。
>
> **完整重建执行顺序**：第 1 节（建库）→ 第 8 节（建 zhang_guide、zhang_user）→ 第 2 节（zhang_news）→ 第 3、4 节（zhang_gallery）→ 第 6 节（会话/勾选/演练/权重四表）→ 第 5 节（zhang_guide 增加正文列并补齐正文、替换本地图片）→ 第 7 节（用户密码改为 bcrypt）。

```sql
-- 执行时间：2026-12-03 17:20
CREATE TABLE IF NOT EXISTS `zhang_guide` (
  `zhang_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '科普ID',
  `zhang_title` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '标题',
  `zhang_category` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '分类',
  `zhang_summary` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '摘要',
  `zhang_image` varchar(500) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '封面图',
  `zhang_publish_time` datetime NOT NULL COMMENT '发布时间',
  `zhang_view_count` int unsigned NOT NULL DEFAULT '0' COMMENT '浏览量',
  `zhang_created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`zhang_id`),
  KEY `zhang_idx_publish_time` (`zhang_publish_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='应急防灾科普文章表';

INSERT INTO `zhang_guide`
  (`zhang_title`, `zhang_category`, `zhang_summary`, `zhang_image`, `zhang_publish_time`, `zhang_view_count`)
VALUES
('地震来了怎么办：室内避险三步法', '地震避险', '趴下、掩护、稳住，三步记住黄金十二秒的自救动作。', 'images/earthquake_duck_and_cover.jpg', '2026-11-09 10:20:00', 1892),
('火灾逃生要点：低姿捂鼻，切勿乘坐电梯', '火灾逃生', '浓烟中保持低姿态并用湿毛巾捂住口鼻，沿安全通道有序撤离。', 'images/fire_escape_stairwell.jpg', '2026-11-07 15:05:00', 2145),
('暴雨内涝自救：远离井盖与地下空间', '暴雨内涝', '积水路段不要贸然涉水，远离井盖、地下车库与下穿隧道。', 'images/flood_rescue_boat.jpg', '2026-11-05 09:35:00', 1478),
('家庭应急包清单：这 12 样物品要备好', '应急物资', '饮用水、食物、手电、急救包、口哨等基础物资应定期检查更换。', 'images/family_emergency_kit.jpg', '2026-11-03 18:40:00', 2631),
('台风来临前的 24 小时该做什么', '台风防范', '加固门窗、收好阳台杂物、储备物资，减少不必要的外出。', 'images/typhoon_window_board_up.jpg', '2026-11-01 11:15:00', 1036),
('洪水围困如何求救与等待救援', '洪水自救', '转移到高处并发出明显求救信号，不要擅自下水游泳转移。', 'images/flood_rescue_boat.jpg', '2026-10-29 16:25:00', 1219),
('电梯困人正确处置：按铃呼救，不要扒门', '电梯安全', '保持冷静并按下警铃或对讲求助，等待专业救援人员到场。', 'images/elevator_rescue.jpg', '2026-10-27 08:50:00', 987),
('燃气泄漏先关阀通风，切勿开关电器', '燃气安全', '关闭阀门、开窗通风、杜绝火源，到室外安全处拨打报修电话。', 'images/gas_leak_valve_check.jpg', '2026-10-24 13:10:00', 1654),
('心肺复苏 CPR 关键四步', '急救技能', '判断意识与呼吸、呼救、胸外按压、人工呼吸，掌握黄金四分钟。', 'images/cpr_training.jpg', '2026-10-21 19:30:00', 2873),
('高层建筑火灾：逃生还是固守', '高层消防', '根据火势与烟气流向判断，优先走楼梯，无法撤离时封堵门缝等待救援。', 'images/fire_escape_stairwell.jpg', '2026-10-18 09:45:00', 1382),
('地震被困废墟如何保存体力等待救援', '地震避险', '保持冷静、减少消耗、有节奏地发出求救信号，是延长生存时间的关键。', 'images/earthquake_duck_and_cover.jpg', '2026-11-11 09:40:00', 1128),
('心肺复苏（CPR）标准动作分解', '急救技能', '判断意识与呼吸后立即呼救，按压深度 5-6 厘米、频率 100-120 次/分钟。', 'images/cpr_training.jpg', '2026-10-29 15:20:00', 1876);

CREATE TABLE IF NOT EXISTS `zhang_user` (
  `zhang_id` int unsigned NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `zhang_username` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '用户名',
  `zhang_password` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '密码（bcrypt）',
  `zhang_nickname` varchar(32) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '' COMMENT '昵称',
  `zhang_phone` varchar(20) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT '' COMMENT '手机号',
  `zhang_role` varchar(16) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'user' COMMENT '角色：admin/user',
  `zhang_status` tinyint NOT NULL DEFAULT '1' COMMENT '状态：1启用 0禁用',
  `zhang_create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  `zhang_last_login` datetime DEFAULT NULL COMMENT '最近登录时间',
  PRIMARY KEY (`zhang_id`),
  UNIQUE KEY `zhang_uk_username` (`zhang_username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='安立方用户表';

INSERT INTO `zhang_user`
  (`zhang_username`, `zhang_password`, `zhang_nickname`, `zhang_phone`, `zhang_role`, `zhang_status`, `zhang_create_time`, `zhang_last_login`)
VALUES
('zhang_admin', '$2b$10$3h9BxpdgjmXwy.VkV9iHDOAgqJLBPGrBD2rfujPRCHZW0W2Dmln6K', '张圆圆', '13800138001', 'admin', 1, '2026-09-01 09:00:00', '2026-11-26 16:31:22'),
('zhang_editor', '$2b$10$3h9BxpdgjmXwy.VkV9iHDOAgqJLBPGrBD2rfujPRCHZW0W2Dmln6K', '李晓安', '13800138002', 'editor', 1, '2026-09-03 10:20:00', NULL),
('zhang_rescuer', '$2b$10$3h9BxpdgjmXwy.VkV9iHDOAgqJLBPGrBD2rfujPRCHZW0W2Dmln6K', '王救援', '13800138003', 'user', 1, '2026-09-08 14:35:00', NULL),
('zhang_doctor', '$2b$10$3h9BxpdgjmXwy.VkV9iHDOAgqJLBPGrBD2rfujPRCHZW0W2Dmln6K', '陈医生', '13800138004', 'user', 1, '2026-09-15 08:50:00', NULL),
('zhang_teacher', '$2b$10$3h9BxpdgjmXwy.VkV9iHDOAgqJLBPGrBD2rfujPRCHZW0W2Dmln6K', '赵老师', '13800138005', 'user', 1, '2026-09-22 16:10:00', NULL),
('zhang_student', '$2b$10$3h9BxpdgjmXwy.VkV9iHDOAgqJLBPGrBD2rfujPRCHZW0W2Dmln6K', '孙同学', '13800138006', 'user', 1, '2026-10-05 19:25:00', NULL),
('zhang_volunteer', '$2b$10$3h9BxpdgjmXwy.VkV9iHDOAgqJLBPGrBD2rfujPRCHZW0W2Dmln6K', '周志愿', '13800138007', 'user', 1, '2026-10-18 11:40:00', NULL),
('zhang_reporter', '$2b$10$3h9BxpdgjmXwy.VkV9iHDOAgqJLBPGrBD2rfujPRCHZW0W2Dmln6K', '吴记者', '13800138008', 'user', 1, '2026-11-02 09:15:00', NULL);
```

说明：8 个测试账号密码统一为 `123456`，表中存储的是同一 bcrypt 哈希；若需要重新生成，可用后端 `bcryptjs` 执行 `bcrypt.hash('123456', 10)`。
