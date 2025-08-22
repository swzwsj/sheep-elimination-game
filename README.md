# 羊了个羊消除游戏

一款类似于"羊了个羊"的消除类网页游戏，玩家需要通过选择卡片进行匹配消除，挑战多关卡的难度。

## 游戏规则

1. 点击游戏板上的卡片将其添加到放置区
2. 放置区最多可以放置7张卡片
3. 当放置区中有3张相同类型的卡片时，它们会自动消除
4. 消除所有卡片即可通关
5. 如果放置区填满且无法消除任何卡片，则游戏失败
6. 每通过一关，难度会逐渐增加

## 技术栈

- HTML5
- CSS3
- JavaScript (ES6+)
- Font Awesome (图标库)
- 无需框架，纯原生开发

## 项目结构

```
sheep-elimination-game/
├── css/             # 样式文件
│   └── style.css
├── js/              # JavaScript代码
│   ├── game-config.js  # 游戏配置
│   ├── game-core.js    # 核心游戏逻辑
│   ├── game-ui.js      # UI交互
│   └── game-utils.js   # 工具函数
├── index.html       # 游戏主页面
├── package.json     # 项目配置
└── .gitignore       # Git忽略文件
```

## 如何运行项目

### 前提条件
- 安装Node.js

### 步骤

1. 克隆项目（如果已存在，跳过此步）
   ```bash
   git clone <your-repository-url>
   cd sheep-elimination-game
   ```

2. 安装依赖
   ```bash
   npm install
   ```

3. 启动开发服务器
   ```bash
   npm run dev
   ```

4. 在浏览器中访问 `http://localhost:8080` 开始游戏

## 如何构建项目

```bash
npm run build
```

构建后的文件将生成在 `dist` 目录中，可以部署到任何静态网站托管服务。

## 如何发布到GitHub

为了简化发布过程，项目提供了多个方案帮助您将游戏发布到GitHub。

### 重要提示：关于GitHub认证

**请注意：GitHub已不再支持使用密码直接进行认证！**
为了成功发布项目，您需要：
1. 配置Git用户名和邮箱
2. 生成GitHub个人访问令牌(PAT)作为密码替代品

项目根目录中的 `setup-git-credentials.bat` 脚本提供了详细的配置指南，请先运行该脚本完成凭证配置。

### 方法一：使用Windows批处理脚本（推荐）

项目提供了两个批处理脚本帮助你发布到GitHub：

#### 脚本A：简化版发布脚本（推荐）

1. 首先，确保你已经安装了Git并完成了凭证配置（运行 `setup-git-credentials.bat` 脚本）。
2. 在项目根目录中找到 `simple-publish-github.bat` 文件。
3. 双击该文件直接运行（无需管理员权限）。
4. 按照脚本提示，输入你的GitHub用户名和仓库名称。
5. 当提示输入密码时，请使用你生成的GitHub个人访问令牌(PAT)。
6. 脚本会自动检查Git安装情况、初始化仓库、添加文件、创建提交、添加远程仓库和推送代码。

#### 脚本B：原始发布脚本

1. 确保已完成Git凭证配置（运行 `setup-git-credentials.bat` 脚本）。
2. 在项目根目录中找到 `publish-to-github.bat` 文件。
3. 右键点击该文件，选择"以管理员身份运行"。
4. 按照脚本提示完成发布过程。

### 方法二：手动发布步骤

如果你偏好手动操作或批处理脚本无法运行，可以按照以下步骤进行：

1. **在GitHub上创建仓库**：访问 [GitHub新建仓库页面](https://github.com/new)，创建一个新的空仓库（不要初始化README、.gitignore或license）。
2. **检查Git是否正确安装**：
   - 打开命令提示符（Win+R -> 输入cmd -> 回车）
   - 输入 `where git` 并按回车，如果显示Git的安装路径，则Git已正确安装
   - 如果未找到，请重新安装Git并确保在安装过程中选择"Add Git to PATH"
3. **在项目目录中打开命令提示符**：
   - 按住Shift键，右键点击项目文件夹空白处
   - 选择"在此处打开PowerShell窗口"或"在此处打开命令窗口"
4. **执行以下Git命令**：

```bash
# 初始化Git仓库
git init

# 添加所有文件
git add .

# 创建初始提交
git commit -m "Initial commit: 羊了个羊消除游戏项目"

# 添加远程仓库（将YOUR_USERNAME和YOUR_REPO_NAME替换为你的信息）
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git

# 推送代码到GitHub
git push -u origin master

# 如果master分支推送失败，尝试main分支
git push -u origin main
```

### 常见问题解决

- **如果Git命令不可用**：检查Git是否正确安装并添加到系统PATH中，或者尝试重新安装Git。
- **推送失败**：确保你在GitHub上有创建仓库的权限，并检查远程仓库地址是否正确。
- **分支不存在**：如果`master`和`main`分支都不存在，GitHub会自动创建你推送的第一个分支。

### 启用GitHub Pages（可选）

发布后，您可以启用GitHub Pages功能，让游戏可以通过网络访问：

1. 打开GitHub上的仓库页面
2. 点击"Settings" -> "Pages"
3. 在"Source"下拉菜单中选择分支（通常是main或master）和文件夹（通常是root）
4. 点击"Save"，等待几分钟，您的游戏将可以通过GitHub Pages访问

## 游戏特色

- 精心设计的关卡系统，难度逐渐递增
- 美观的UI设计和流畅的动画效果
- 三种道具帮助玩家通关：洗牌、移除和提示
- 响应式设计，支持桌面和移动设备
- 游戏数据持久化，记录最高分

## 开发说明

- 游戏配置可以在 `js/game-config.js` 中修改
- 核心游戏逻辑位于 `js/game-core.js`
- UI相关代码在 `js/game-ui.js`
- 工具函数在 `js/game-utils.js`

## License

MIT