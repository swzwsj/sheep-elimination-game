@echo off
REM 羊了个羊消除游戏 - 简化版GitHub发布脚本
REM 请确保已安装Git并配置好GitHub账号
REM 直接双击运行此脚本即可

echo 羊了个羊消除游戏 - GitHub发布工具
 echo ===================================
echo.

REM 使用where命令检查Git是否已安装，这比直接运行git命令更可靠
where git >nul 2>nul
if %errorlevel% neq 0 (
    echo 错误: 未找到Git命令。请先从 https://git-scm.com/downloads 下载并安装Git。
    echo 安装完成后请重启计算机并再次运行此脚本。
    pause
    exit /b 1
)

echo Git已检测到，版本信息：
git --version
echo.

REM 提示用户输入GitHub用户名
set /p github_username="请输入您的GitHub用户名: "
if "%github_username%"=="" (
    echo 错误: GitHub用户名不能为空。
    pause
    exit /b 1
)

REM 提示用户输入仓库名称
set default_repo_name=sheep-elimination-game
set /p repo_name="请输入GitHub仓库名称（默认: %default_repo_name%）: "
if "%repo_name%"=="" (
    set repo_name=%default_repo_name%
)

echo.
echo 正在初始化Git仓库...
git init

REM 检查.gitignore文件是否存在
echo 检查.gitignore文件...
if exist ".gitignore" (
    echo 已找到.gitignore文件，跳过创建。
) else (
    echo 正在创建.gitignore文件...
    echo # Dependencies >> .gitignore
    echo node_modules/ >> .gitignore
    echo /dist >> .gitignore
    echo. >> .gitignore
    echo # Environment variables >> .gitignore
    echo .env >> .gitignore
    echo .env.local >> .gitignore
    echo. >> .gitignore
    echo # Logs >> .gitignore
    echo npm-debug.log* >> .gitignore
    echo yarn-debug.log* >> .gitignore
    echo yarn-error.log* >> .gitignore
    echo. >> .gitignore
    echo # Editor directories and files >> .gitignore
    echo .idea >> .gitignore
    echo .vscode >> .gitignore
    echo *.suo >> .gitignore
    echo *.ntvs* >> .gitignore
    echo *.njsproj >> .gitignore
    echo *.sln >> .gitignore
)

echo 正在添加所有文件...
git add .

echo 正在创建初始提交...
git commit -m "Initial commit: 羊了个羊消除游戏项目"

echo 正在添加远程仓库...
git remote add origin https://github.com/%github_username%/%repo_name%.git

echo.
echo 重要提示：请确保您已经在GitHub网站上创建了名为 '%repo_name%' 的仓库！
echo 如果尚未创建，请先访问 https://github.com/new 创建仓库，然后按任意键继续。
echo.
pause

echo 正在推送代码到GitHub...
git push -u origin master

REM 如果master分支推送失败，尝试使用main分支
if %errorlevel% neq 0 (
    echo 尝试使用main分支...
    git push -u origin main
    if %errorlevel% neq 0 (
        echo.
        echo 错误: 推送失败。可能的原因：
        echo 1. 您尚未在GitHub上创建名为 '%repo_name%' 的仓库
        echo 2. 您的GitHub凭证需要验证
        echo 3. 网络连接问题
        echo.
        echo 手动发布步骤：
        echo 1. 访问 https://github.com/new 创建新仓库
        echo 2. 打开命令提示符，导航到项目文件夹
        echo 3. 执行以下命令：
        echo    git init
        echo    git add .
        echo    git commit -m "Initial commit"
        echo    git remote add origin https://github.com/%github_username%/%repo_name%.git
        echo    git push -u origin master
        echo.
        echo 更多帮助，请参考README.md文件中的发布指南。
        pause
        exit /b 1
    )
)

echo.
echo ===================================
echo 恭喜！项目已成功发布到GitHub！
echo 仓库地址: https://github.com/%github_username%/%repo_name%
echo.
echo 下一步建议：
echo 1. 访问您的GitHub仓库查看项目
 echo 2. 在仓库的Settings -> Pages中启用GitHub Pages功能，让游戏可以通过网络访问
 echo 3. 分享您的游戏链接给朋友体验！
echo ===================================

pause