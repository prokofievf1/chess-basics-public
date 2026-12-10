# 西洋棋入门 Windows 测试版

双击 **ChessBasics-Setup-1.1.0-x64.exe**。安装完成后，从开始菜单打开「西洋棋入门」，或在安装时选择创建桌面快捷方式。

适用于 Windows 10 22H2 和 Windows 11 的 x64 电脑。安装程序按当前用户安装，内含微软 WebView2 x64 离线运行时。已装有兼容运行时的电脑会跳过这一步。课程、题库和 Stockfish 引擎随应用安装，使用时无需联网。

软件默认静音，进度和分数保存在当前 Windows 用户下。安装包无需复制现有用户资料。测试版安装程序尚未做代码签名。

## 构建

运行以下命令。

    powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\Build-Release.ps1 -Version 1.1.0

脚本需要 Inno Setup 6.7.3，默认从 %LOCALAPPDATA%\ChessBasics\BuildTools\InnoSetup-6.7.3\ISCC.exe 读取编译器，也可用 -Compiler 指定。-RuntimeInstaller 可以指定微软签名的 WebView2 x64 离线运行时安装程序。缺省时脚本会从微软下载。输出目录默认为 releases，可用 -OutputDirectory 指定。

源码包包含本版代码、应用使用的离线题库、相关上游代码，以及 Stockfish 编译源码和对应的网络文件。桌面构建使用已经生成的题库，课程生成脚本所依赖的个人 PGN 不随包分发。

重建 Windows 版本需要把 stockfish-windows-x86-64-sse41-popcnt.exe 放到 engine\stockfish。可用源码及网络重新编译，也可从 [Stockfish 18 官方发布页](https://github.com/official-stockfish/Stockfish/releases/tag/sf_18) 取得对应的预构建文件。Stockfish 许可证见 engine\stockfish\Copying.txt，Lichess 和棋盘资产的来源和许可见 ui\来源与许可.md。
