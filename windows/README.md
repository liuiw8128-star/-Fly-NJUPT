# Windows 窗口版

需要 Windows x64 及 Microsoft Edge WebView2 Runtime。双击 `FlyNJUPT.exe` 即可在本机打开内嵌的游戏页面。启动时自动关闭游戏窗口内的浏览器右键手势、右键菜单和浏览器快捷键。右键仍可环视、格挡和使用钩索，也可按 **Z** 代替右键。游戏设置保存在本地应用数据目录下的 FlyNJUPT 文件夹中，与普通浏览器分开。

在项目根目录的 PowerShell 中执行以下命令。构建结果是 windows 目录下的 FlyNJUPT.exe。WebView2 SDK 许可和声明收录于 sdk 目录，也随程序嵌入。

```powershell
.\windows\build.ps1 -Html '.\njupt-flight.html'
```
