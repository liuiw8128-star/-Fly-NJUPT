# Windows 窗口版

需要 Windows x64 及 Microsoft Edge WebView2 Runtime。应用在本机载入内嵌的游戏页面，禁用窗口内的浏览器快捷键，方便按住 Ctrl 配合 WASD 静步。游戏设置保存在本地应用数据目录下的 FlyNJUPT 文件夹中，与普通浏览器分开。

在项目根目录的 PowerShell 中执行以下命令。构建结果是 windows 目录下的 FlyNJUPT.exe。WebView2 SDK 许可和声明收录于 sdk 目录，也随程序嵌入。

```powershell
.\windows\build.ps1 -Html '.\njupt-flight.html'
```
