# Chess Basics for Windows

Choose one x64 installer from the [release files](https://github.com/prokofievf1/chess-basics-public/releases).

| Package | When to use it |
| --- | --- |
| Full | Install offline with the bundled WebView2 runtime and native Stockfish 18. The native engine requires SSE4.1 and POPCNT. |
| Lite | Use the portable engine. If WebView2 needs an update, the installer downloads it from Microsoft. |

Run the installer on Windows 10 (build 19041 or newer) or Windows 11. Choose the interface language and whether you want shortcuts. Open Chess Basics and select **Learn** on a course to begin. The installed courses work offline. Sign in if you want to synchronize your progress.

## Building the Windows packages

Run these commands from the source directory in Windows PowerShell. Both scripts use the version declared in the scripts and write to `releases`. The full build also creates the source archive.

```powershell
.\Build-Release.ps1
.\packaging\Build-Light.ps1
```

Install Inno Setup 6.7.3 in `%LOCALAPPDATA%\ChessBasics\BuildTools\InnoSetup-6.7.3`. The full build accepts `-Compiler` and `-RuntimeInstaller` for custom paths. Both builds check the Microsoft signature of their WebView2 installer.

For the full build, place `stockfish-windows-x86-64-sse41-popcnt.exe` in `engine\stockfish`. Use the source and networks from the matching source archive or the [Stockfish 18 release](https://github.com/official-stockfish/Stockfish/releases/tag/sf_18). See `engine\stockfish\Copying.txt` and `ui\来源与许可.md` for third-party notices.
