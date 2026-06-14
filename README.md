# 国家领土模拟器

一个基于浏览器的回合制国家领土模拟游戏。玩家在 20×20 的随机地图上建立国家，通过建造城市、招募军队、扩张领土、外交谈判与军事征服，最终统一整片大陆。

## 在线体验

```bash
npm run dev
```

本地开发服务器将运行在 http://localhost:3000。

## 技术栈

- **框架**: React 19 + TypeScript
- **构建工具**: Vite 7
- **样式**: Tailwind CSS 3.4 + shadcn/ui (New York 风格)
- **路由**: React Router 7
- **动画**: `GSAP` + `Lenis` + 自定义 CSS 动画
- **图标**: Lucide React

## 安装

```bash
npm install
```

## 常用命令

| 命令 | 说明 |
|------|------|
| `npm run dev` | 启动开发服务器（端口 3000） |
| `npm run build` | 执行类型检查并构建生产包 |
| `npm run lint` | 运行 ESLint |
| `npm run preview` | 本地预览生产构建 |

## 游戏玩法

1. 在开局界面输入国家名称与首都名称，选择代表色。
2. 点击地图格子进行选择，执行以下行动：
   - **建造城市**: 在自己领土上消耗金币与人口建立新城。
   - **招募军队**: 消耗金币与人口补充军队。
   - **购买领土**: 购买与现有领土相邻的中立格子。
   - **发起攻击**: 进攻相邻的敌方领土。
   - **外交**: 改善关系、结盟、宣战或赠送礼物。
   - **结束回合**: 结算资源收入，随后 AI 国家依次行动。
3. 消灭所有 AI 国家即可统一大陆。

## 核心机制

- **资源**: 金币、人口、军队、幸福度。
- **地形**: 平原、山地、水域、森林，不同地形影响战斗防御加成。
- **经济**: 城市与领土每回合提供收入，幸福度影响收入倍率。
- **外交**: 与 AI 国家的关系会随行动和随机事件变化。
- **随机事件**: 每回合有概率触发地震、丰收、瘟疫、商队等事件。
- **自动存档**: 游戏进度自动保存到浏览器 `localStorage`。

## 项目结构

```
src/
├── App.tsx                 # 根组件，管理桌面/移动端布局
├── main.tsx                # 应用入口
├── index.css / App.css     # 全局与组件样式
├── types/game.ts           # 核心类型与游戏常量
├── hooks/
│   └── useGameState.ts     # 游戏状态、逻辑与 AI
├── utils/
│   ├── storage.ts          # localStorage 存档读写
│   └── colors.ts           # 颜色与关系状态工具
├── components/
│   ├── GameCanvas.tsx      # 地图网格渲染
│   ├── ControlPanel.tsx    # 左侧操作面板
│   ├── ResourceBar.tsx     # 顶部资源栏
│   ├── EventLog.tsx        # 右侧事件日志
│   ├── StartModal.tsx      # 开局弹窗
│   ├── DiplomacyModal.tsx  # 外交弹窗
│   ├── MobileLayout.tsx    # 移动端布局
│   ├── CheatMenu.tsx       # 调试/作弊菜单
│   └── ...                 # 其他视觉组件
└── pages/Home.tsx          # 预留页面（当前未使用）
```

## 开发说明

- `@/` 路径别名映射到 `./src/`。
- 游戏逻辑集中在 `useGameState.ts`，新增玩家行动建议在此 hook 中实现。
- UI 文案使用中文，事件时间格式采用 `zh-CN`。
- 当前未配置测试框架。

## 许可证

MIT
