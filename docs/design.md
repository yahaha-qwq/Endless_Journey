# Endless Journey RPG — Demo Design Specification

> V2.0 · 2026-12-15 · Mobile-first · English UI
> 配套：`prd.md` 为功能边界、状态和验收的权威来源。本文件定义视觉与交互，不增加战斗系统。
> 来源：《放置类手游_Demo系统框架_V2.md》及已确认的 Demo 方向。以下 token、布局、英文文案和资产数量为设计建议，可在 Codex 实现中适当调整，不是最终品牌规范。

## 1. 体验定位与设计原则

**A dark fantasy journey, with real human company.**

- 玩法：低操作放置 RPG；视觉感知：经典 Diablo II 式哥特暗黑奇幻；社交：真实旅伴，温暖且清晰。
- 关键不是复刻 Diablo 的等距地图、原 UI 或玩法，而是保留职业剪影、旧金属、暗色物品格、红色生命、品质文字、首领与掉落反馈的熟悉感。
- 采用原创半写实角色和 2.5D 背向行进镜头，路面、路肩、树木和事件按同一路线投影。避免二次元、Q 版大头、霓虹手游商城、复杂金边堆叠。
- 野外偏冷暗、社交场景偏暖；聊天、真人照片和价格使用现代可读 UI，不能把真实用户表现为可抽取或有稀有度的物品。
- 保留三 Tab：**Friends / Adventure / Records**。Adventure 是中心游戏入口，不是独立的浮动支付按钮。
- Legendary/Unique 只做稀有度、属性、命名及视觉反馈，不加特殊战斗效果；套装仍为独立 3/6 效果。

## 2. Design Tokens

### 2.1 Color

| Token | HEX | 用法 |
|---|---|---|
| `bg.app` | `#171715` | App 底色 |
| `bg.panel` | `#24221F` | 卡片/背包/面板 |
| `bg.recessed` | `#111210` | 装备格、输入框、凹槽 |
| `surface.warm` | `#362B20` | 酒馆、篝火 UI |
| `border.default` | `#514B40` | 细边框 |
| `border.ornate` | `#89734E` | 少数重要金属描边 |
| `text.primary` | `#F0E8D9` | 主要文字 |
| `text.secondary` | `#B9B0A2` | 次级文字 |
| `text.muted` | `#A39B8F` | 辅助信息，避免更暗 |
| `accent.gold` | `#D5B77C` | 主要操作、里程、选中 |
| `accent.health` | `#B34A40` | HP、Boss 危险 |
| `accent.success` | `#94BF92` | 正向属性变化 |
| `accent.social` | `#D6A39A` | 社交提示 |
| `rarity.common` | `#BFC0BC` | 灰白 |
| `rarity.magic` | `#7196E7` | 蓝 |
| `rarity.rare` | `#E2CE69` | 黄 |
| `rarity.legendary` | `#E79C51` | 橙 |
| `rarity.unique` | `#BCA16E` | 暗金 |
| `set.marker` | `#75B77B` | 绿色独立套装标识 |

配色属于融合设计：经典 Diablo II 的蓝/黄/绿/金识别 + 原方案 Legendary 橙。Unique 暗金与按钮金色通过 `UNIQUE` 文本、光柱、独立边框区分。状态不能仅依赖颜色；配合文本、形状或 icon。

### 2.2 Typography & Layout

- 标题可使用 Georgia / 系统 serif（或项目合法内置同类字体）；不要使用 Diablo 专有字体、Logo。英文正文 system-ui / sans-serif。数值使用 tabular-nums。
- 主标题 24–28px / 1.2；二级标题 17–20px；正文 14–16px / 1.45；标签 12–13px；不要把必要文字压到 10px 以下。
- 间距 4 / 8 / 12 / 16 / 20 / 24px；页面左右 16px；卡片圆角 8–12px；装备格 5–7px，采用 1px 描边和克制内阴影；可复用 texture 低透明度。
- 点击区域最小 44×44 CSS px；顶部状态/安全区 `env(safe-area-inset-top)`，底部 `env(safe-area-inset-bottom)`；不画假的 iOS 灵动岛或系统状态条。
- 基准 390×844；360–430 宽度适配，内容可滚动、主导航固定。使用 `100dvh` 或等价方案；软键盘出现时保留聊天输入，不使底部徽章挡住发送按钮。桌面以 430px 左右上限居中。

### 2.3 Components

| 组件 | 默认表现 | 特殊状态 |
|---|---|---|
| Primary button | 古铜底、深字、清晰对比 | hover/press/disabled/loading；可读错误反馈 |
| Secondary button | 深色底、细边框 | 可跳过、取消 |
| Panel/sheet | 暗木/锻铁边框、顶部标题/关闭 | 底部 sheet 滚动，点击外层非破坏性关闭 |
| Item tile | 暗色底、物品剪影、品质边框 | 锁定、已穿戴、套装绿标、NEW |
| Skill tile | 深色方形、技能视觉 icon | 冷却遮罩、等级、品质、已装配 |
| Profile card | 真人头像/昵称/年龄，清晰邀请动作 | Demo 数据明示、pending/accepted/declined |
| Badge | 圆点或小数字、文字辅助 | 未读、事件、掉落；不把稀有度表现为真人属性 |
| Progress | 细长轨道、填充、数值 | HP 红、EXP 金、Bond 暖色；不可只看颜色 |
| Toast | 小型顶部/内容区提示 | 低干扰、超时收起、关键未读保留 |

## 3. 全局信息架构

```mermaid
flowchart TD
 A[Onboarding] --> B[App Shell]
 B --> F[Friends]
 B --> J[Adventure]
 B --> R[Records]
 F --> C[Chat / Friend Profile / Invite]
 J --> Q[Quest]
 J --> S[Shop / Summon]
 F --> V[Tavern / Profile / Invite]
 J --> E[Encounter / Boss]
 J --> T[Companion / Gift / Settlement]
 R --> I[Equipment / Inventory]
 R --> K[Skill Loadout]
 R --> P[Profile / Settings]
```

所有二级页面遵循返回上一层原则，关闭后保留原先滚动、冒险及通知状态。导航不可因战斗或事件自动切换。

## 4. Onboarding — 篝火选角

### 4.1 职业选择

全屏森林营地/火焰，五个职业的角色剪影围绕篝火；选中职业以中央角色放大或前移呈现，手机端底部使用横向职业卡（不可把五个复杂角色挤在一排不可读）。职业英文名称、简短介绍、武器符号和男女切换。不要照搬 Diablo 原作站位、角色脸、服装纹理。

| 职业 | 体型/材质/武器 | 色彩与动作 | 简短 UI 文案 |
|---|---|---|---|
| Barbarian | 宽肩、兽皮、重斧/剑 | 红褐重击、旋转 | Unleash brute strength. |
| Paladin | 板甲、披风、盾/锤 | 金白光、稳重姿态 | Stand against the darkness. |
| Mage | 法袍、法杖、魔法纹饰 | 蓝紫、元素弹道 | Command arcane forces. |
| Ranger | 皮甲、兜帽、长弓 | 低饱和绿、箭矢轨迹 | Strike from a distance. |
| Necromancer | 骨饰、深袍、骨杖 | 幽绿、灰白骨矛 | Wield the power of souls. |

男女共享职业识别元素。选中职业后在名称和短句下显示攻击节奏与代表技能。命名支持反复点击骰子。Start Adventure 后依次展示最后的火种、被封的道路、酒馆旅人三幕，点击可提前翻页。首次核心装配、摇杆、攻击、第三次击杀穿戴蓝装、升级、开箱和挑战用暗色蒙层，高亮当前真实操作目标。连续战斗期间改用短提示，避开敌人、血条和操作区。

## 5. Adventure — 主界面结构

### 5.1 布局（390×844 示意，按设备弹性调整）

```text
┌──────────────────────────────────────┐
│ Hero portrait  Lv.12 James  Gold 1K │ 48–56
│ EXP ━━━━━━━     Quest      Shop       │
├──────────────────────────────────────┤
│ Darkwood     42.8 mi    Tier I       │ 56–70
│ ━━━━━━━━━━━━━━━━●──────☠ 50 mi       │
│ Next Boss: Grave Warden     View >   │
├──────────────────────────────────────┤
│ HP ●   Auto Walk / Auto Battle        │
│           forest road      monster    │
│             HERO          -128  +EXP  │
│       companion             Boss ready│
├──────────────────────────────────────┤
│ Loot upgrade / Encounter             │
│ Joystick           Skills ⌒  Attack  │
├──────────────────────────────────────┤
│ SOLO: Journey Log / Loot              │ flexible
│ TOGETHER: Ashley, 32   Bond Lv.3       │
│ Time left 02:15   EXP+6% Gold+6%    │
│ Messages ...                          │
│ [Message...]    [Mic] [Gift] [Send]   │
├──────────────────────────────────────┤
│ Friends       ⛨ Adventure     Records │ 64 + safe area
└──────────────────────────────────────┘
```

- 独行时显示冒险日志；同行时第一屏保留完整战斗区和旅伴消息条，向下滚动到第二屏聊天。随机事件用独立 sheet 或场景覆盖局部区域，用户可关闭或继续冒险。
- HUD：红色生命球旁分列 Auto Walk、Auto Battle，显示锁定等级或开关状态。解锁有显性提示，不代用户开启。
- 左下摇杆、右下攻击，三个主动技能绕攻击中心等半径、等角度分布。手动遇敌时攻击边框呼吸高亮，主动技能冷却遮罩倒计时，满足施法条件后金边点亮，点击立即施放。回血时只更新生命值和生命球液面。受击、闪避和冷却有独立反馈。镜头跟随有限横移，旅伴站主角后方。
- Quick Equip 按槽去重，显示品质名、属性变化；点击直接穿戴，损失套装效果时才二次确认。日志和背包保留详情入口。
- 下一里程首领始终可预期，到达时 `Boss Ready`、`Challenge`；失败 `Keep adventuring to grow stronger`，继续刷怪。随机游荡首领与固定里程首领使用不同标签。 两个入口固定在战斗区右上，滚动到聊天区不改变首领位置。发现时高亮一次，返回战斗不重播。

### 5.2 三种主要页面状态

| 状态 | 场景 | 下半屏 | 行为 |
|---|---|---|---|
| Solo | 英雄独行/战斗 | 日志、掉落、任务提示 | 手动或自动冒险、处理事件 |
| Encounter | 路面地标或强敌预警 | 宝箱、商人、精英就地选择；首领侧边提示 | 处理或跳过 |
| Together | 英雄+旅伴 avatar（不战斗） | 旅伴名片、聊天、礼物、时间/Bond | 冒险不中断；正常交流 |

场景中旅伴使用原创游戏 avatar；个人名片使用真实资料或明确标记的 Demo 数据。社交场景不以稀有度、战力或价格对真人排序展示。

## 6. Dynamic Navigation — 中央 Adventure 徽章

### 6.1 尺寸及结构

- 两侧 Friends/Records：24px icon，文字 11–12px，整个 tab 触控区域 ≥44px。
- 底栏基础高 64px + safe area；Adventure 徽章宽 88–100px，高 96–108px，向上侵入约 28–36px；交叉双剑或原创盾徽，古铜/锻铁材质；固定文字 `Adventure`。
- 内容底部预留徽章侵入高度，任何页面都不遮挡最后一行聊天、列表、按钮。徽章图形始终不变，选中态（常亮描边）独立于动态通知。

### 6.2 五个动态状态

| 状态 | 主图标与动效 | 提示文案 | 持续/清除 |
|---|---|---|---|
| 自动冒险中 | 低强度暖金呼吸，少量粒子；2.8–3.5s 周期 | Adventuring... | 常态，不持续跳动 |
| 随机事件 | 金色边框脉冲 1–2 次，`!` 标 | New Encounter | 气泡约 3–4s，待处理标记保留 |
| 旅伴新消息 | 小红暖色未读角标/数字，一次轻跳 | New Message | 未读持续，读后清除 |
| Unique 装备掉落 | 短暗金光柱、稀有掉落音效、独立物品标 | Unique Found! | 动效 1–2s；待查看标保留 |
| 同行即将结束 | 克制红铜光、真实 `mm:ss` 倒计时 | Journey ends in 02:15 | 至结算/退出，时钟每秒更新 |

- 主气泡优先级参考 PRD；不要堆叠五个气泡。其他通知保留角标或待处理列表，用户查看后消失。倒计时/未读不能靠固定 CSS 假数字。
- 点击徽章进入 Adventure，定位最高优先级待处理区域；如果无通知则普通切 Tab。不要在生产交互里用点击徽章轮播状态（调试面板可以切换）。
- `prefers-reduced-motion` 和设置中的 Reduce Motion 禁用呼吸/光束/粒子，保留文字和角标。动效不闪烁，不抢焦点。

## 7. Friends — 社交页

- `Friends` 顶部常驻酒馆入口，展示免费和额外刷新次数、不可进入原因。下方为当前旅伴、同行倒计时、好友列表和未读标记，资料与对话标识 Demo。
- Adventure 与 Friends 输入框外右侧放电话按钮，框内右侧放无边框麦克风，图标距右边缘 10px；通话页使用真人头像、金属边框、Demo 标识、模拟声波和通话计时。顶部最小化通话条为游戏预留空间；输入栏麦克风仍用于真实语音消息。
- 酒馆为暖色全屏静止场景，最多 5 人。选中态描边和脚下光环，独立 Pending / Matched 标记。大方形头像进入工作、学校、城市、距离、简介和生活照片墙。刷新有邀约须二次确认，手动选一人同行或离开。
- Chat：区分双方气泡、输入中提示、免费额度与金币成本。麦克风进入内联录音，显示波形、时长、本机存储提示，支持停止、试听、重录、取消、发送和暂停续播。聊天独占下方一屏，列表独立滚动。键盘弹起时保持输入栏可见，点 Back to battle 回到战斗。
- 好友详情提供 `Invite to Journey`；待确认、拒绝、已同行不可重复邀请等状态明确。用户可以离开、拒绝；支付与是否收到回应分开。

## 8. Records — 角色与资产

保留 Records 命名，不改为 Profile/Hero。个人名片与游戏角色属性通过区域标题区分，不混淆真人身份。

- 顶部 Personal Card：头像、昵称、名片框、设置入口；下方显示当前战力与 Leaderboards 入口，再展示 Hero Stats（ATK、DEF、HP 及扩展属性）。
- Leaderboards 全屏面板常驻 `Demo · Local rankings`，默认 Combat Power，切换 Companion Bond 查看配对累计。战力行显示职业头像、名字、职业、等级与战力；配对行并排显示双方头像、名字与总点数。前三名用金银铜盾标，本人所有条目标注 You。列表独立滚动，点底栏定位本人或本人最高配对；无配对时提示通过同行聊天或赠礼上榜。
- 装备布局：左右各四格，中间角色形象（窄屏可压缩为两列网格）；Weapon、Helmet、Bracers、Gloves、Boots、Belt、Amulet、Ring；护腕/手套分别表示。圣骑士外观盾不额外占槽。
- 装备详情：品质色名称 → `Item Level` / 部位 → 基础属性 → 词条 → Set 名与 3/6 状态 → `Equip / Sell / Lock`。Unique 用原创名字、暗金文字和图标，不宣称附带特殊战斗效果。
- 同套装绿色标记、`3/6 equipped`、`3-Piece Bonus`/`6-Piece Bonus`，已激活/未激活以文字+勾/锁区分。对比时提示失去效果。
- Inventory：可滚动方格（4–5列，最小点击区）；品质/部位筛选、锁定、批量出售；出售前显示获得 Gold 与数量，装备中/锁定不允许误删。
- Skills：Core 1、Active 3、Passive 3。展示等级、品质、冷却或被动数值、已装配；选择空槽或替换后即时生效。`Upgrade` 显示金币与精华消耗；不足时保留禁用原因。
- Settings：音效、音乐、Reduce Motion、Demo reset（需二次确认）；调试入口单独分区。

## 9. 事件界面与场景美术

| 事件 | 场景及表现 | 主要交互 |
|---|---|---|
| 精英 | 既有怪物放大/护甲色调变化；精英名字和标识 | Challenge / Skip |
| 首领 | 大型独立剪影、红血条、名称、低沉预警 | Challenge / Later（主线不可越过） |
| 宝箱 | 木/铁箱、开启瞬态光、品质文字 | Open / Continue |
| 旅行商人 | 木制货摊、装备与卷轴陈列 | Buy / Leave |

路边选择保留战斗场景，进入商人后再开全屏。精英与首领从原场景推近，出现斜向名牌，特写结束后才可施法。战报保留暗化背景，展示徽章、时长、每秒伤害/治疗/承伤与实际掉落。第二首领失败时列出免费养成、邀约及重试入口。

## 10. Shop、Quest 与结算

- Quest：羊皮纸/暗木卷轴意象；Main / Daily / Achievements 三段，任务标题、进度、奖励、`Claim`；可领取提示不遮战斗。
- Shop：Adventure 顶部入口。顶部显示 Gold、Weapon Tickets、Skill Tickets；分类用 `Weekly Pass`、`Weapons`、`Skills`、`Gold`、`Gifts`、`Cosmetics`。避免全屏闪烁促销。
- Weekly Pass：古铜冒险者契约/徽章，立即奖励、每日奖励、增益、到期信息；`Demo purchase` 标识明确。
- Weapon Summon：铁匠铺/封印武器匣；当前职业武器池，单抽/十连；先显示所需券和概率链接，抽取结果按品质排序、可一次关闭。技能池用典籍/卷轴、General / Class 切换。
- Gift：装备 / 旅伴礼物分类，显示库存、价格、确认对象、赠送结果；支付不购买回复。系统结算与真人礼物不同 UI。
- Journey Settlement：`Journey Complete`，共同里程、时间、亲密度、系统奖励；满级显示 `Send Friend Request` 与 `Continue Adventure`；未满级仅继续。好友申请结果明确，不把系统奖励写成 `She sent you`。

## 11. 原创资产清单与复用策略

| 资产 | 建议首轮资源量 | 复用方式 |
|---|---:|---|
| 职业角色 | 5 职业 × 2 外观（10） | 同职业动作骨架/武器；idle/walk/attack/hit 简化帧或程序动效 |
| 野外背景 | 3 组 | 森林、荒野、墓地/废墟；前中后景 + 雾/光色变化 |
| 安全场景 | 2 组 | 篝火、酒馆；可复用至选角/结算 |
| 普通怪物 | 6–10 个原型 | 骷髅、亡灵、腐化野兽、小恶魔；颜色/尺度区分精英 |
| Boss | 3 个原型 | 骸骨守卫、重甲亡灵、角魔；复用场景 |
| 装备底材图标 | 16–24 个起步 | 同 icon + 品质边框、随机数值、套装标识，不为每个实例画图 |
| 技能图标/特效 | 共享基础库 | 剑击、光、火、冰、电、箭、骨矛；颜色/轨迹变体 |
| UI 材质/图标 | 1 套 token + 组件 | 盾徽、卷轴、锻铁、木、羊皮纸、金币/券 |
| 音效 | 少量原创或授权素材 | 命中、金币、升级、Unique、消息；音乐可先不做 |

没有最终资产时使用原创 SVG/Canvas 剪影和分层程序效果，不能用 emoji 或通用图标作为最终战斗主体；占位应统一风格。避免直接引用原作图片作为 Demo 资产。图片、字体、音效必须具有可使用授权；记录来源。不要因无法取得美术素材而阻塞闭环。

### 11.1 Game Feel

普通攻击短促命中、暴击稍大数字、Level Up 金环、Rare/Legendary 颜色差异、Unique 暗金光和短独立音效；Boss 名称与红血条、通关战利品。音乐与消息提示独立音量。使用 transform/opacity、适量粒子；避免每秒重复布局计算与大量 DOM 元素，保证低端手机可玩。常态动效轻，稀有时刻才有强调。

## 12. 参考边界与视觉验收

参考：Diablo II 官方职业及重制版视觉资料（沿用基线文档中的链接：[官方页面](https://diablo2.blizzard.com/en-us/)、[官方美术/UI 说明](https://news.blizzard.com/en-gb/article/23695734/technical-alpha-learnings)、[经典装备资料](https://classic.battle.net/diablo2exp/items/)）。本次不是重新研究原作，也不复制其专有素材。Mage/Ranger 为产品通用职业命名，参考 Sorceress/Amazon 的部分识别特征；不声称五职业名称与原作逐字相同。

验收：5 职业剪影可辨识；战斗暗色但清楚；旅伴场景安全温暖；装备品质/套装文字与色彩一致；五种导航状态不遮内容，真实倒计时；三 Tab 一致；所有关键 CTA 有对应状态；360/390/430 宽度无横向溢出；聊天键盘、安全区和减少动态效果可用。功能通过以 `prd.md` 为准。
