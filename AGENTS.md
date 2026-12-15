# Endless Journey

- `docs/` 保存 Demo 需求与视觉基线。`src/config.ts` 管内容池，`src/engine/` 管状态和结算，`src/ui/` 管游戏呈现。`public/art/` 仅放随包分发的原创素材。
- 改数值优先改配置。游戏只使用一个时钟，视图不得独立计时发奖。旅伴与购买必须标注模拟。
- `npm run dev` 启动，`npm run build` 类型检查和构建。交互改动按 README 用移动视口验证。`dist/`、`node_modules/` 及临时测试资料不提交，清理前按全局规则确认。
- 仅明确授权时提交，遵循全局中文提交格式。
- GitHub 变更先推送工作分支，再发起合入 `main` 的 Pull Request。禁止直推 `main`；由用户合并，或在用户明确授权后代为合并。
- GitHub Pages 仅在 PR 合并更新 `main` 后构建部署。PR 提交和更新期间不部署，不手动触发部署。
