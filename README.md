# 飞越南邮 · Fly-NJUPT

驾驶一架印着「1942」的纸飞机从南门起飞，沿鼎新大道掠过教学楼和图书馆。也可以换成路上的一位同学，步行去看仙林的初雪。

![南门起飞画面](screenshots/takeoff.jpg)

**V6.0 开源版** · 浏览器 3D 游戏 · Three.js r160 · 手机与电脑 · 简体中文

本项目是非官方校园作品。楼宇、地形和道路经过简化，不能用作导航。开源版用程序绘制的窗墙替换原版的两处照片贴图。玩家仍可在暂停菜单的「建筑贴图」中导入自己的照片。

## 先玩一圈

- **离线试玩**　下载并解压项目，双击 `njupt-flight.html`。该文件已包含运行所需资源。
- **修改源码**　在包含 `index.html` 的目录打开终端，运行下面的命令，访问 [本机网页](http://127.0.0.1:8000/)。浏览器需要通过 HTTP 加载分模块源码。Windows 也可以把 python 换成 py。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

如果 WebGL 无法启动，可打开 [兼容模式](http://127.0.0.1:8000/?lite=1)。兼容模式使用 WebAssembly 软件渲染，画面与帧率可能不同。

| 操作 | 键盘 | 触屏 |
| --- | --- | --- |
| 起飞、悬停、继续 | 空格 | 起飞按钮、右下悬停键 |
| 升降、转向 | W / S、A / D | 左侧摇杆 |
| 加速、侧翻 | Shift、Q / E | 长按、双击加速键 |
| 冲刺 | N | 能量达到 50% 后点闪电 |
| 地图与传送 | Tab | 点小地图 |
| 接管学生、切换镜头 | P、C | 点人像、相机 |
| 初雪、昼暮 | F、T | 暂停菜单 |
| 暂停与设置 | Esc | 右上角暂停键 |

打开地图，选「生活」里的「彩虹阶梯」，可以直接飞到图书馆前。点相机退出固定取景，继续探索。

![图书馆窗墙和阶梯](screenshots/library.jpg)

## 怎样改游戏

| 位置 | 内容 |
| --- | --- |
| index.html、style.css | 界面、触屏控件、响应式布局 |
| src/flight.js | 入口、速度档位 profiles、镜头、航拍点、键盘操作 |
| src/glider.js | 纸飞机折翼、涂装、尾迹 |
| src/campus.js、architecture.js、zhanyou.js | 地标坐标、建筑、碰撞与战邮广场 |
| src/students.js、people.js、walk.js | 校园行人和学生视角 |
| src/photos.js、facade-art.js、uv.js | 照片导入、默认窗墙绘制与贴图区域 |
| src/weather.js、scenery.js、gardens.js | 天气和校园景观 |
| assets/、vendor/ | 本地运行资源和 Three.js |
| tools/ | 离线打包、云层生成与兼容渲染器源码 |

第一次改代码可以打开 `src/glider.js`，搜索 `#0854e2` 并替换为喜欢的颜色。保存后刷新本机网页。想让离线文件同步变化，请按下文重新打包。

## 发布与构建

GitHub Pages 可以直接发布 main 分支的根目录。进入 Settings → Pages，在 Source 选择 Deploy from a branch，选择 main 和 / (root)，保存后以页面显示的网址为准。[GitHub Pages 文档](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

浏览和修改网页无需 npm。重新生成离线版需要 Python 3、Node.js 和 esbuild。以下命令在仓库根目录运行。

```sh
npm install -g esbuild@0.28.2
python tools/make-offline.py
```

可选重建资源。第一条需要 WABT。后两条使用 Linux、g++、OpenMP 与 ImageMagick。更新资源后再生成离线版。

```sh
wat2wasm tools/raster.wat -o assets/raster.wasm
g++ -O3 -ffast-math -fopenmp tools/sky.cpp -o /tmp/njupt-cloud
/tmp/njupt-cloud | convert -size 4096x900 -depth 8 rgb:- -quality 97 assets/clouds.webp
```

## 贡献与许可

欢迎提交校园位置纠错、移动端兼容性反馈或代码改进。请查看 [贡献说明](CONTRIBUTING.md)。本仓库项目代码采用 [MIT](LICENSE)，Three.js 保留[原许可证](vendor/LICENSE-three.txt)。详见[素材与来源说明](NOTICE.md)。
