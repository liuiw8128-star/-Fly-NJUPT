# 素材与来源

- vendor/three.js 为 Three.js r160，随附 [MIT 许可](vendor/LICENSE-three.txt)。
- assets/clouds.webp 由 tools/sky.cpp 生成。assets/raster.wasm 由 tools/raster.wat 编译。两个文件都可以在本地重新生成。
- 纸飞机和建筑使用代码建模，窗墙图集由 src/facade-art.js 在本机绘制。截图来自本仓库游戏的兼容模式。
- 未包含卫星地图截图、校方原始照片或从这些照片裁剪的旧版图集。地名、校名和标识用于场景描述，不代表南京邮电大学认可或授权。项目许可不授予第三方商标、照片或地图的权利。
- 导入的照片在浏览器中处理，裁剪后的贴图尝试保存在当前站点的本机存储中。导入自己的照片不会改变仓库文件。请勿提交无权再分发的图片或个人定位信息。

## 布局与外观参考

校园位置以[南京邮电大学仙林校区平面图](https://www.njupt.edu.cn/2017/0904/c20a111908/page.psp)为参考。建筑外观参考[南门](https://college.k618.cn/gxzt/njyddx/xyfg/201806/t20180615_16197837.html)和[图书馆](https://college.k618.cn/gxzt/njyddx/xyfg/201806/t20180615_16197945.html)的公开照片。新版还对照了[研招办地图](https://yzb.njupt.edu.cn/2025/0829/c7797a287980/page.htm)、[教学区平面图](https://www.njupt.edu.cn/2026/0611/c72a303994/page.htm)、[校园景色](https://www.njupt.edu.cn/17229/list.htm)和[后勤处照片](https://hqc.njupt.edu.cn/2022/1006/c5000a227653/page.htm)。建筑以原创几何模型构建，场景包含简化、位移和艺术化处理，不适合校园导航。
