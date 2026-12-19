# 素材与来源

- vendor/three.js 为 Three.js r160，随附 [MIT 许可](vendor/LICENSE-three.txt)。
- assets/clouds.webp 由 tools/sky.cpp 生成。assets/raster.wasm 由 tools/raster.wat 编译。两个文件都可以在本地重新生成。
- 纸飞机和建筑使用代码建模，窗墙图集由 src/facade-art.js 在本机绘制。截图来自本仓库游戏的兼容模式。
- 未包含卫星地图截图、校方原始照片或从这些照片裁剪的旧版图集。地名、校名和标识用于场景描述，不代表南京邮电大学认可或授权。项目许可不授予第三方商标、照片或地图的权利。
- 导入的照片在浏览器中处理，裁剪后的贴图尝试保存在当前站点的本机存储中。导入自己的照片不会改变仓库文件。请勿提交无权再分发的图片或个人定位信息。

## 布局与外观参考

校园位置以[南京邮电大学仙林校区平面图](https://www.njupt.edu.cn/2017/0904/c20a111908/page.psp)为参考。建筑外观参考[南门](https://college.k618.cn/gxzt/njyddx/xyfg/201806/t20180615_16197837.html)和[图书馆](https://college.k618.cn/gxzt/njyddx/xyfg/201806/t20180615_16197945.html)的公开照片。新版还对照了[研招办地图](https://yzb.njupt.edu.cn/2025/0829/c7797a287980/page.htm)、[教学区平面图](https://www.njupt.edu.cn/2026/0611/c72a303994/page.htm)、[校园景色](https://www.njupt.edu.cn/17229/list.htm)和[后勤处照片](https://hqc.njupt.edu.cn/2022/1006/c5000a227653/page.htm)。建筑以原创几何模型构建，场景包含简化、位移和艺术化处理，不适合校园导航。

## 多动作版的人物动画

本版沿用项目的学生模型。动作关键帧来自以下两个 [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) 资源，游戏不加载外部模型或在线服务。只保留以下 24 个片段的关节数据，挥手由本项目程序生成。

- [Quaternius · Universal Animation Library](https://quaternius.com/packs/universalanimationlibrary.html)，[作者下载页](https://quaternius.itch.io/universal-animation-library)，[标准版原地动作文件镜像](https://github.com/WaviestSun/atelier-packs/releases/tag/characters-1)。使用 UAL1_Standard.glb 中的 Idle_Loop、Idle_Talking_Loop、Walk_Loop、Walk_Formal_Loop、Jog_Fwd_Loop、Sprint_Loop、Crouch_Idle_Loop、Crouch_Fwd_Loop、Dance_Loop、Jump_Start、Jump_Land、Punch_Jab、Punch_Cross、Hit_Chest、Hit_Head。
- [Kay Lousberg · KayKit Adventurers 1.0](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0/tree/672074b73ba276876a19e8816ecdc5241817ab47)，[Knight.glb](https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0/blob/672074b73ba276876a19e8816ecdc5241817ab47/addons/kaykit_character_pack_adventures/Characters/gltf/Knight.glb)。使用 Cheer、Sit_Floor_Down、Sit_Floor_Idle、Sit_Floor_StandUp、Unarmed_Idle、Unarmed_Melee_Attack_Kick、Block、Dodge_Left、Death_A。最后一段截取仰倒动作，反向播放用于起身。
- 校园学生和原动作骨架的比例不同。程序对关节方向重新取样，调整步幅和播放时长，混合起停、坐起和落地动作。动作菜单图标与挥手轨迹为本版绘制。
