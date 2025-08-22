@echo off
REM 羊了个羊消除游戏 - GitHub发布脚本
REM 使用前请确保已安装Git并配置好GitHub账号
REM 使用方法：右键以管理员身份运行，或在命令提示符中执行

echo 羊了个羊消除游戏 - GitHub发布工具
 echo ===================================
echo.

REM 检查Git是否已安装
where git >nul 2>nul
if %errorlevel% neq 0 (
    echo 错误: 未找到Git命令。请先从 https://git-scm.com/downloads 下载并安装Git。
    pause
    exit /b 1
)

echo Git已安装，继续...

REM 提示用户输入GitHub用户名
set /p github_username="请输入您的GitHub用户名: "
if "%github_username%"=="" (
    echo 错误: GitHub用户名不能为空。
    pause
    exit /b 1
)

REM 提示用户输入仓库名称（默认为sheep-elimination-game）
set default_repo_name=sheep-elimination-game
set /p repo_name="请输入GitHub仓库名称（默认: %default_repo_name%）: "
if "%repo_name%"=="" (
    set repo_name=%default_repo_name%
)

echo.
echo 正在初始化Git仓库...
git init

REM 检查是否已经有.gitignore文件
if not exist ".gitignore" (
    echo 警告: 未找到.gitignore文件，将创建一个基础的.gitignore文件。
    echo # Dependencies >> .gitignore
    echo node_modules/ >> .gitignore
    echo /dist >> .gitignore
    echo 
    echo # Environment variables >> .gitignore
    echo .env >> .gitignore
    echo .env.local >> .gitignore
    echo 
    echo # Logs >> .gitignore
    echo npm-debug.log* >> .gitignore
    echo yarn-debug.log* >> .gitignore
    echo yarn-error.log* >> .gitignore
    echo pnpm-debug.log* >> .gitignore
    echo lerna-debug.log* >> .gitignore
    echo 
    echo # Editor directories and files >> .gitignore
    echo .idea >> .gitignore
    echo .vscode >> .gitignore
    echo *.suo >> .gitignore
    echo *.ntvs* >> .gitignore
    echo *.njsproj >> .gitignore
    echo *.sln >> .gitignore
    echo *.sw? >> .gitignore
)

echo 正在添加所有文件...
git add .

echo 正在创建初始提交...
git commit -m "Initial commit"

echo 正在添加远程仓库...
git remote add origin https://github.com/%github_username%/%repo_name%.git

REM 检查远程仓库是否存在
REM 这里使用一个简单的方法来验证 - 如果推送失败，脚本会提示用户检查

echo 正在推送代码到GitHub...
git push -u origin master

REM 如果master分支不存在，尝试main分支
if %errorlevel% neq 0 (
    echo 尝试使用main分支...
    git push -u origin main
    if %errorlevel% neq 0 (
        echo.
        echo 错误: 推送失败。可能的原因：
        echo 1. 您尚未在GitHub上创建名为 '%repo_name%' 的仓库
        echo 2. 您的GitHub凭证不正确
        echo 3. 网络连接问题
        echo.
        echo 请先在GitHub上手动创建仓库，然后再次运行此脚本。
        echo 或访问 https://github.com/new 创建仓库，然后执行以下命令：
        echo git remote add origin https://github.com/%github_username%/%repo_name%.git
        echo git push -u origin master
        pause
        exit /b 1
    )
)

echo.
echo ===================================
echo 恭喜！项目已成功发布到GitHub！
echo 仓库地址: https://github.com/%github_username%/%repo_name%
echo.
echo 提示: 您可以在GitHub仓库页面的Settings -> Pages中启用GitHub Pages功能，
echo       让您的游戏可以通过网络访问。
echo ===================================

pause