# 灵枢占卜 - AI Divination (ChatGPT Tarot Divination)

基于大语言模型的 AI 占卜与命理排盘应用，支持八种中西占卜术，提供块级增量 Markdown 流式解读、交互式紫微斗数十二宫星盘、签文长图分享与历史典录管理。

![Desktop Demo](assets/demo.png)

<details>
<summary>📱 查看移动端界面预览</summary>

<p align="center">
  <img src="assets/demo-mobile.png" alt="Mobile Demo" width="320" />
</p>

</details>

## 功能列表

- [x] **塔罗牌占卜** - 通过塔罗牌探索内心，洞察未来可能性（支持灵感提问快捷填入）
- [x] **紫微斗数** - 接入 `iztro` 实时排布传统 4×4 十二宫星盘（主辅星、庙旺平陷、禄权科忌四化与三方四正高亮），并基于精准命盘流式解盘
- [x] **生辰八字** - 实时排布四柱八字（年/月/日/时柱）与农历生肖，解读命运轨迹
- [x] **姓名五格** - 通过姓名五格与五行音义分析性格和运势
- [x] **周公解梦** - 解析梦境意象，探索潜意识线索
- [x] **起名取名** - 结合五行八字与附加偏好推荐吉祥名字
- [x] **梅花易数** - 支持随机起数与上卦/下卦/动爻实时预览
- [x] **姻缘占卜** - 分析双方缘分与相处启示 [@alongLFB](https://github.com/alongLFB)

**特色功能**：
- 🌊 **块级增量 Markdown 流式渲染** - 已完成段落 DOM 锁定不闪烁（支持流式过程中顺畅划词）、未闭合语法自动补全、随时停止/重测与智能内部自动滚动
- 🎴 **高清签文长图分享** - 纯前端 Canvas 自适应绘制完整签文长图（无字数截断），右上角自动嵌入当前站点二维码，全设备长按保存或转发
- 🔌 **多协议 API 接口风格** - 同时支持 OpenAI `chat`（`/v1/chat/completions`）、推理模型 `responses`（`/v1/responses`）与 Anthropic/Claude `messages`（`/v1/messages`）
- 📚 **无弹窗历史典录** - 桌面端左列表右详情分栏、移动端同页二级阅读，支持按分类筛选与关键词搜索
- 📱 **双端独立适配** - 桌面端常驻侧栏 + 4:8 宽幅工作台；移动端原生感底部 Tab Bar + 顶栏切换胶囊 + 主题感知日期时间选择器
- 🌙 **朱砂宣纸 × 玄夜星盘双主题** - 亮暗主题自动同步浏览器原生控件与分享长图配色

---

## 四种部署方式

### 方式一：Vercel 一键部署（推荐）⭐

最简单快捷的部署方式，无需服务器，完全免费。

1. 点击下方按钮开始部署：

   [![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fdreamhunter2333%2Fchatgpt-tarot-divination&env=api_key,api_base&project-name=ai-divination&repository-name=ai-divination&demo-title=AI%20Divination&demo-description=AI%20Divination&demo-url=https%3A%2F%2Fdivination.app.awsl.uk)

2. 在部署时配置环境变量：
   - `api_key`：必填，你的 API Key
   - `api_base`：可选，API 地址（默认为 OpenAI 官方地址）
   - 其他可选参数：`model`、`api_style`、`api_max_output_tokens`、`github_client_id`、`github_client_secret` 等

3. 部署完成后，Vercel 会自动分配一个访问域名，也可以绑定自己的域名。

### 方式二：下载桌面客户端（macOS / Windows / Linux）

1. [点击下载安装包](https://github.com/dreamhunter2333/chatgpt-tarot-divination/releases/latest)
2. 安装并运行程序
3. 在「API 设置」中配置接口风格、API 地址、API 密钥与模型
4. 返回主页即可开始使用

### 方式三：Docker 部署

创建 `docker-compose.yml` 文件：

```yaml
services:
  chatgpt-tarot-divination:
    image: ghcr.io/dreamhunter2333/chatgpt-tarot-divination:latest
    container_name: chatgpt-tarot-divination
    restart: always
    ports:
      - 8000:8000
    environment:
      - api_key=sk-xxx                    # 必填：API Key
      # - api_base=https://api.openai.com/v1  # 可选：API 地址
      # - model=gpt-3.5-turbo              # 可选：模型名称
      # - api_style=chat                   # 可选：chat | responses | messages
      # - api_max_output_tokens=16384      # 可选：输出 token 上限
      # - rate_limit=[60,3600]             # 可选：速率限制，[次数,秒]
      # - user_rate_limit=[600,3600]       # 可选：登录用户速率限制，[次数,秒]
      - github_client_id=xxx               # 可选：GitHub OAuth
      - github_client_secret=xxx           # 可选：GitHub OAuth
      - jwt_secret=secret                  # 可选：JWT 密钥
      - ad_client=ca-pub-xxx               # 可选：广告客户端
      - ad_slot=123                        # 可选：广告位
```

启动服务：

```bash
docker-compose up -d
```

访问 `http://localhost:8000` 即可使用。

### 方式四：本地运行（开发者）

**前置要求**：
- Node.js 22+
- Python 3.11+
- pnpm

**步骤**：

1. **创建配置文件** - 在项目根目录创建 `.env` 文件：

```bash
api_key=sk-xxxx                         # 必填：API Key
api_base=https://api.openai.com/v1      # 可选：API 地址
model=gpt-3.5-turbo                     # 可选：模型名称
api_style=chat                          # 可选：chat | responses | messages（Claude/Anthropic 兼容接口选 messages）
api_temperature=0.9                     # 可选：chat 与 messages 接口生效（messages 自动约束在 0~1）
api_reasoning_effort=                   # 可选：仅 responses 接口生效，留空用模型默认
api_max_output_tokens=16384             # 可选：输出 token 上限（responses 接口含推理 token）
github_client_id=xxx                    # 可选：GitHub OAuth
github_client_secret=xxx                # 可选：GitHub OAuth
ad_client=ca-pub-xxx                    # 可选：广告客户端
ad_slot=123                             # 可选：广告位
```

2. **开发模式运行（前后端分离热更新）**：

```bash
# 终端 1：启动后端（默认监听 8000）
python3 -m venv ./venv
./venv/bin/python3 -m pip install -r requirements.txt
./venv/bin/python3 main.py

# 终端 2：启动前端（内置 /api 代理至 127.0.0.1:8000）
cd frontend
pnpm install
VITE_API_BASE="" pnpm dev
```

打开 `http://localhost:5173` 即可开发调试。

3. **生产构建并由后端托管静态文件**：

```bash
cd frontend
pnpm install
pnpm build --emptyOutDir
cd ..
rm -rf dist && cp -r frontend/dist dist
./venv/bin/python3 main.py
```

打开浏览器访问 `http://localhost:8000`。

---

## License

MIT License
