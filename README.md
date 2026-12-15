# Endless Journey · 移动端放置 RPG Demo

英文 UI，手机竖屏优先。需求与视觉基线分别保存在 [PRD](docs/prd.md) 和 [Design](docs/design.md)。

## 在线试玩与部署

[打开在线 Demo](https://yahaha-qwq.github.io/Endless_Journey/)。旅伴、聊天回复与购买均为本地模拟，不连接真人、不实际扣款。存档保存在当前浏览器；本机试玩与线上站点的存档独立。

推送到 `main` 后，GitHub Actions 会执行 `npm ci`、TypeScript 检查和 Vite 构建，再将 `dist/` 部署到 GitHub Pages。仓库的 Pages 发布来源需设置为 **GitHub Actions**，也可在 Actions 页面手动运行部署。Vite 使用相对资源路径，兼容仓库子目录。

## 本地运行

在项目目录使用 Node.js 22.12+ 或兼容的较新版本。首次运行用 `npm ci`，随后 `npm run dev`，打开 [本机试玩](http://127.0.0.1:5186/)。`npm run build` 执行 TypeScript 检查并构建到 `dist/`。默认仅监听本机，浏览器通过本地 HTTP 加载脚本和图片，无需游戏服务、API Key 或外部素材站点。

React + TypeScript + Vite，使用 CSS 分层和 Web Audio。`src/config.ts` 集中职业、技能池、套装、里程、掉率、任务、旅伴与商品配置。战斗及事件调度在 `src/engine/adventure.ts`，装备与技能公式在 `src/engine/growth.ts`，关系和结算在 `src/engine/social.ts`。`src/main.tsx` 统一推进时钟、切页和存档。

在 macOS 上也可双击 `启动游戏.command`。它会复用已运行的游戏，或在独立的 `screen` 会话中启动本机服务。关闭启动窗口不影响试玩。重启电脑后重新双击即可。使用原来的浏览器和同一地址可继续本地存档。要停止由此脚本启动的服务，在终端执行 `screen -S endless-journey-5186 -X quit`。

## 推荐试玩路线

1. 选择职业和外观，点 **Continue**，输入名称或用骰子取名，开始冒险。第三次击杀必得一件 Rare 武器。点 **Quick Equip** 直接穿戴，旧装备留在背包。只有失去已激活套装加成时会要求确认。想先比较属性，可点日志中的装备或从背包打开详情。
2. 领取 **Quest → Main** 首战奖励。在 **Records → Skills** 选择槽位升级。在 **Shop → Skills** 选择 General 或 Class，通过单抽或十连解锁更多技能，回 Records 将它们装入空槽。切页时战斗继续。
3. 第一段到 5 mi 时会出现右侧 **Boss ready** 头像。游荡首领使用 **Wandering** 头像，可点旁边的 × 跳过。两者都不会暂停跑图或刷怪，点对应头像才挑战。主线失败后点 **Retry** 可重试。主线胜利会开启下一地区，并清除上一地区未挑战的游荡首领。
4. 宝箱、商人、精英、篝火和酒馆在路上出现，队伍走近约 3.2 秒后停步，等你互动或点 **Skip**。精英需手动点 **Challenge**。商人需点 **Trade** 开店，点 **Leave** 继续赶路。商摊、营地与酒馆有固定位置，跳过或离开后会从队伍身边经过。切页或刷新仍保留当前选择，离线不产生新事件。
5. 点 **Enter Campfire** 或 **Enter Tavern** 进入场景，选中人物后点正方形头像或 **View Profile** 查看职业、学校、所在城市、距离、简介和照片墙。点大头像或缩略图可放大，左右滑动或点箭头切换。用 **Invite to Journey** 表达同行意向。酒馆可同时邀请三人，每人独立等待 6–10 秒，可单独撤回。点选标有 **Matched** 的人物，再点 **Set out with …** 带她出发。直接离开酒馆则独自出发。离店后其余邀请失效。出发后可试发文字和模拟声音片段，或在 **Gift** 购买并赠送礼物。未穿戴且未锁定的装备也能作为纪念品，发送后移出背包。
6. 同行时旅伴在主角左后方。点输入框或右侧箭头展开聊天，收起时保留草稿。同行满 5 分钟或点击 **Leave** 后结算。达到 Bond Lv. 5 可申请好友，对方接受后在 **Friends** 查看会话和再次邀约。可独自通关。

## 快速复现

创建角色后，浏览器宽度达到 760 像素时，右侧显示可独立滚动的 **Debug panel**，可查看区域、等级、里程和同行状态。窄屏从 **Records → 右上角设置 → Debug** 进入。两处共用当前本地存档，调试会改变进度。建议使用独立浏览器上下文。设置页 **Reset demo** 二次确认后清除本游戏进度。

| 目标 | 操作 |
|---|---|
| 引导与首领 | Skip tutorial 结束脚本调度，保留起始资源与首次武器。Boss ready 到当前门槛，Grant growth 增加养成资源。 |
| 事件与导航 | Force encounter 选六种事件之一。Force drop 可选五种品质。试着同时触发 Unique 和 Tavern，再点中央徽章分次查看。 |
| 套装 | Guardian × 6 后进入 Inventory，逐件穿戴绿色 S 标记的 Guardian。观察 3 件和 6 件加成，卸下一件检查损失确认。 |
| 邀请 | 从 8 位 Demo 旅伴中轮换。默认 Maya 拒绝、June 保持待回复，其余接受。展开 Invitation & friend replies 可设置每位旅伴的回复。酒馆内也可以从右侧逐条同意或拒绝待处理邀请，再在游戏里选择带谁出发。 |
| 消息和结束 | 同行中用 Reply 模拟对方文字。退回 Records 查看未读角标。15s left 缩短剩余时间，Partner leaves 模拟旅伴主动结束。 |
| 好友 | 从 Lv. 1 开始，每 100 点 Bond 升一级。一趟同行内成功发出 10 条消息可验收 Lv. 2，40 条可达 Lv. 5。满级后结束同行可申请好友。 |

## 默认决策与模拟边界

- 商店和聊天中的旅伴礼物统一使用美元模拟购买。Wild Rose 暂定 $0.99，Moon Crystal 暂定 $1.99。价格和加成可在 `src/config.ts` 的 `gifts`、`giftBond` 调整。购买只增加库存，不扣金币，也不直接增加亲密度。
- 发给当前旅伴的文字、模拟语音每次成功送达 +10 Bond。两种礼物与装备纪念品每次最多 +10，单趟赠礼合计最多 +20，回执显示实际增量。仅同行、收到回复、离线、发送失败及与其他好友互动均不加分。
- 单趟累计 100、200、300、400 点分别升至 Lv. 2、3、4、5。跨级保留余数，满级显示 MAX。每次升级保存本趟已解锁的等级，结算时同时记录等级和累计点数。新一趟同行从 Lv. 1 开始。没有等级记录的旧存档按现存互动点数计算，仅凭 100 点无法区分早期满级与当前 Lv. 2。已结算的旅程不重算。
- 按 PRD 7.2，Lv. 1 无加成。Lv. 2 经验 +10%、金币 +5%，Lv. 3 为 +20%、+10%，Lv. 4 和 Lv. 5 均为 +30%、+20%。Lv. 5 在结算时开放好友申请。点聊天区的亲密度条可查看各档权益和本趟已额外获得的经验、金币。
- 战斗加成从升级后生效，离队即止。在线与周卡按基础奖励相加后取整，额外收益按有无亲密度加成的两次取整差额统计。离线仅对计奖时段内仍在同行的部分加成。亲密度收益已经计入战斗或离线奖励，同行结算单独展示，不重复发放。
- 采用 Canvas 透视投影和背向角色帧表现 2.5D 跑图。镜头沿弯道移动，石板、路肩、树木与路边地标按同一条路线投影。普通怪自动开战，出手前有预警，受击和闪避有不同动作和音效。点已装配的主动技能可抢先出招，跑动或冷却时会显示 Next，最近一次选择覆盖上一次。空槽仍打开装配页。普通战斗将自动释放延后 0.7 秒，留出点按窗口。
- 首领、精英和游荡首领均需主动点挑战。登场在原场景完成。胜负战报只统计实际交手时间，每秒伤害、回复、承伤扣除溢出值。耗时显示向上取整到秒，计算使用原始时长。胜利时即时入账，战报只展示本轮奖励，打开期间普通冒险继续。仅主线首领胜利推进区域。
- 挑战后，精英有约 1.9 秒特写，主线和游荡首领约 2.6 秒。特写期间双方不造成伤害，可点选起手技。无操作时优先使用已装配的主动技能，没有主动技能时使用核心攻击。时长配置在 `src/config.ts` 的 `sceneTiming`。
- 前台路口等待期间暂停刷怪、里程和后续事件，已经成立的同行仍按真实时间倒计时。进篝火或酒馆后还会暂停离线收益，需手动离开。连续两次进同类场景会换人，刷新同一场景保留人选和已有回复。篝火保留单人邀请规则，等待时离开仍可收到对方回复。酒馆的多人邀请仅本次到店有效。
- 主线里程受首领封顶，绕行累计总里程。首领节点为 5、15、30、50、75 mi，后续继续递增。前三种场景循环使用。初期六个事件按冒险计时在 49、98、142、195、252、305 秒后检查，之后每 30–50 秒检查。普通怪无 Legendary 和 Unique。套装独立于品质，装备词条生成后保持不变。
- 调速配置在 `src/config.ts` 的 `tuning`、`progression` 和 `script`。首区每秒行进 0.052 mi，普通怪基础奖励 16 EXP、19 G，离线每 10 秒基础奖励 8 EXP、10 G。新生成装备的基础属性乘 0.91 后向上取整。保留已有装备、等级和余额。
- 技能等级归槽位所有，核心固定，主动和被动各 3 槽。开局各有 10 张武器券、技能券。重复或更低品质技能转为精华。抽取概率从同一份权重配置展示，无保底。商店美元标价只用于模拟确认，金币、券和礼物都是本地测试资产。周卡有效 7 天，无自动续费。每日重置按设备本地日期。
- 旅伴均为虚构成年测试人物，聊天保存在本机，不连接真人。每位旅伴首次共 2 条免费，之后文字 8 G、模拟语音 20 G。模拟语音用本地合成短音，无麦克风、通话或云端通信。礼物记录不可兑现。同行奖励由系统发放。
- `src/config.ts` 中的旅伴资料为 Demo 数据。城市和距离采用固定示例值，单位为英里，不读取设备位置。每位旅伴在 `public/profiles/` 有一张实拍头像和三张日常照片，随包加载。[图库来源与署名](docs/profile-photos.md) 列出所有素材。营地、酒馆站位和冒险中的人物保留游戏形象。
- 存档采用版本化 localStorage，同一浏览器、同一来源恢复。每秒及关键操作后保存，离开页面另存一次。离线每满 10 秒按已开放区域结算，最多 8 小时，仅发金币和经验。结算自动入账，关闭提示无需再领取。离线不推进主线、不发起挑战或匹配，已成立的同行按真实时间到期。
- 普通怪首次攻击间隔为 0.5 秒，强敌为 1.05 秒。实际受伤 1.5 秒后，行走期间每秒回复最大生命的 2%。吸血按实际造成的伤害计算，溢出伤害不回血。相关参数在 `src/config.ts` 的 `combatTiming`。
- 武器和技能抽取结果叠在商店上。查看装备详情后可返回结果，关闭结果保留原来的抽取池和滚动位置。
- 同一浏览器、同一来源的标签页通过存储事件同步进度。写入前若检测到其他页面已保存更新，先读取新存档，避免旧页面关闭时覆盖进度。建议在一个页面操作，多个页面同时操作不保证合并。没有跨设备同步、服务端校验或正式支付。清除站点数据会丢失进度。数值用于短时演示，未做长期平衡验证。

## 实测记录

本轮节奏对比使用同一随机种子，五职业各 20 局，每局 300 秒。即时跳过路边选择、穿上推荐装备，首次到达门槛立即手动挑战一次。平均首领解锁从 100.13 秒调至 121.25 秒，5 分钟等级从 8.94 调至 7.44，持有金币从 2131.40 调至 1704.14，攻击从 59.93 调至 52.68。两组首战通过率均为 96%。这是逻辑模拟，实际游玩会受停步、装备和操作影响。

本轮 Chromium 独立存档检查了右侧面板、酒馆三人邀请和二选一出发、模拟来信、文字、礼物模拟购买与赠送、手动首领、战报和同行结算。移动视口覆盖 360×740、390×844、430×932 和模拟键盘缩高。逻辑测试验证了前台和离线各 300 秒无互动均为 0 Bond，以及满级好友申请、赠礼上限和余额不足。第二区离线 90 秒获得 162 G 和 130 EXP。

### 早期版本验收记录（数值调整前）

已运行 `npm run build`。使用 Playwright 与 Chromium 移动视口，通过界面点击和浏览器时钟加速验收。未将加速等待计作实际连续游玩时长。

| PRD | 已观察结果 |
|---|---|
| A01–A03 | 五职业男女共 10 种开局均击杀首怪。切 Records 后击杀数从 1 到 4。法师首次挑战失败后主线保持 5 mi，继续刷怪，换装并升级后重试进入第二区。 |
| A04–A06 | 调试五品质、Unique 查看和锁定、Guardian 穿戴 3/6 和 6/6，卸戒指后生命从 358 到 278。批量出售 19 件得到 804 G。七槽装满，主动槽换技能仍为 Lv. 2，战斗记录出现 Stormcall。 |
| A07–A11 | 六类事件均触发。测试邀请接受、拒绝、待处理、文字及语音入口、礼物、未读、倒计时、满级申请、好友再邀和提前退出。事件优先于 Unique，倒计时优先于消息。 |
| A12–A13 | 模拟激活周卡及日领，三个池十连，金币、礼物、装扮购买与应用，任务领取。第二区离线 90 秒增加 216 G 和 180 EXP，主线不动，刷新不重复发奖。 |
| A14–A15 | 360×740、390×844、430×932 聊天页无横向溢出。360×394 缩高视口可点击发送。切换 Reduce Motion、设置调试和重置后刷新已验证。 |

补充运行 100 轮逻辑检查，覆盖余额不足、赠礼封顶、锁定和已穿戴装备保护、重复赠送、重复结算、重复领奖、券用尽和离线封顶。没有在 iOS Safari、Android 真机或实体刘海屏上验证，软键盘用缩小视口模拟。音频是否符合真机听感、周卡跨七天实际到期、长线性能和所有随机组合均未验收。

本次在 Chromium 360×740、390×844、430×932 独立存档中使用加速时钟跑通创建、模拟购买、换装、门槛挂机、手动挑战和起手、战报刷新、酒馆三种回复、手动出发、聊天与同行结算。360 宽另测失败重试、精英和游荡首领不推进主线、离开篝火后收到同意、缩高至 394 时发消息。逻辑层覆盖 10 种外观、30 场强敌胜利与存档还原。未验证真机渲染性能。

[新版 23 秒实录](docs/road-and-boss.mp4) 使用 390×844 浏览器视口，正常速度，未录音。前 7 秒展示走近酒馆、停步与跳过，约 12 秒起展示两个首领提醒、一键换装、继续刷怪和主动挑战。用 Debug 触发酒馆、掉落和两种首领提醒。360、390、430 宽度均验证了普通换装无需详情、旧装备留在背包、忽略首领继续刷怪和刷新后手动开战。

[上一版多人邀请实录](docs/roadtrip.mp4) 约 15 秒起陆续发出三份邀请，26 秒选择一位出发。该录屏保留了旧版跑图画面。

## 素材

[路边事件实机位对比](docs/roadside-comparison.png) 使用 Chromium 390×844 竖屏截图，左侧为调整前，右侧为调整后。酒馆、篝火、商摊和宝箱沿用项目已有的原创场景纹理。`src/ui/landmarks.ts` 取用 `story3–5`、`land0`、`road1`、`verge1–2` 和 `hero4`，在首次遇到对应事件时合成并缓存。精英沿用所在区域的怪物形象。`src/ui/road.tsx` 负责将它们放在道路上，并按各自的光源位置绘制地面光影。

`public/art/` 内有 86 张 WebP，约 3.5 MB。角色、怪物、场景和物品来自内置 imagegen 生成的八组原创图集，经本地切图压缩。生成指令要点如下。系统字体用于标题及正文，操作图标使用 lucide-react，音效和音乐由 `src/audio.ts` 合成。

| 文件前缀 | 图集提示词摘要 |
|---|---|
| `hero` | Transparent 5×2 western gothic oil-painted sprite sheet, ten original adult heroes, barbarian, paladin, mage, ranger and necromancer, male and female, amber and silver rim light. |
| `stride` | Transparent 5×4 atlas of the same ten adult heroes running away from the camera, alternating stride, billowing costumes, matching hair and equipment. |
| `road` | Three gothic landscape plates stacked vertically. Centered vanishing point and broad cobblestone road through a misty pine forest, a sunset highland fortress and a moonlit ruined abbey. |
| `verge` | Transparent 3×3 isolated roadside props with pine tree, lantern, mossy rock, banner, brazier, volcanic stones, ruined column, tombstone and candles. |
| `land` | Four atmospheric dark fantasy environment paintings, forest campfire under a moonlit castle, misty pines, red highlands and ruined graveyard, open horizontal trail. |
| `foe` | Transparent 3×3 isolated fantasy monster atlas, six undead, imp and beast silhouettes, skeletal monarch, hollow knight and horned infernal boss. |
| `icon` | 5×5 hand-painted dark inventory icons, antique bronze, leather and silver, class gear, coins, chest, magical skills, scroll, crossed-sword crest, rose and crystal. |
| `story` | 3×2 atlas, three fictional adult women in natural contemporary portraits, candlelit tavern, merchant shelves and treasure chest illustrations. |
