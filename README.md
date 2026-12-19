# 四川省绵阳中学校园数字孪生

**[打开三维校园](https://whereissilksong.github.io/mianyang-campus/) · [从正大门出发](https://whereissilksong.github.io/mianyang-campus/#gate) · [下载离线版和源码 ZIP](https://github.com/whereissilksong/mianyang-campus/archive/refs/heads/main.zip)**

沿毓才路缓坡走过第一运动场，穿过风华苑，再顺着登山长阶抵达远翔楼。这座用 Three.js 搭建的三维校园，既能从空中看清两片园区的高差，也能切到行人视角，沿路走一遍。

| [正大门](https://whereissilksong.github.io/mianyang-campus/#gate) | [风华苑](https://whereissilksong.github.io/mianyang-campus/#fountain) | [高三园区 · 远翔楼](https://whereissilksong.github.io/mianyang-campus/#xiang) |
| :---: | :---: | :---: |
| [![正门广场与飞机展区](assets/gate.webp)](https://whereissilksong.github.io/mianyang-campus/#gate) | [![风华苑内院与喷泉](assets/fountain.webp)](https://whereissilksong.github.io/mianyang-campus/#fountain) | [![山上的教学楼、生活区与第二运动场](assets/xiang.webp)](https://whereissilksong.github.io/mianyang-campus/#xiang) |

## 直接运行

- **在线体验**　点击上方链接，或点选任意一张图片直达对应地点。
- **本地离线**　下载并解压 ZIP，双击根目录的 `index.html`。网页已内嵌模型、地图、图片和运行依赖，单独复制这一个文件也能打开，无需安装 Node.js 或启动服务器。

建议使用支持 WebGL 2 的新版 Edge 或 Chrome。手动打开校外的实景全景或参考资料时需要联网。

## 第一次逛校园

1. **从正门进校。** 在正大门详情中点「沿毓才路上行」，跟随镜头走到风华苑入口。想自己走，在全校鸟瞰时按 `F`，从正门内的毓才路出发。左上角可以切换 24 个漫游起点。
2. **寻找熟悉的地方。** 按 `/` 搜索，或在「校园名录」中查找 57 处建筑、场地与景观。打开[全部标注](https://whereissilksong.github.io/mianyang-campus/#atlas)，可对照手绘地图查看 35 处地标。
3. **比较几条上山路线。** 打开「登山步道」，分别体验长阶、折返路窄梯和经过体育馆高层入口的公路。切换「行人视角」与「俯视跟随」，观察同一段路的坡度与走向。
4. **看看操场下面。** 点击「地下车库」剖开第一运动场。也可在自由行走中选择「第一运动场地下车库」，沿车道走到正门旁的出入口。

### 操作速查

| 场景 | 操作 |
| --- | --- |
| 三维地图 | 鼠标左键拖动旋转，右键拖动平移，滚轮缩放。可切换 2D 视图和夜景 |
| 自由行走 | `F` 进入或退出，`W A S D` 移动，鼠标环视，按住 `Shift` 疾走，空格跳跃 |
| 视角与起点 | `V` 切换第一人称和第三人称，`R` 回到当前起点，`Esc` 释放鼠标 |
| 随身练习 | `E` 拿出或收起笔和试卷，`Q` 换本，`1` 至 `4` 作答，`N` 下一题。答题后可查看解析 |
| 触屏漫游 | 左侧摇杆移动，右侧滑动环视，屏幕按钮控制疾走与跳跃 |

## 体验运行监测

「运行监测」按整点模拟 19 个校内建筑或组团的有功功率、温度和相对湿度。**页面没有接入校方实时设备。** 点击「导入快照」选择 [示例快照.json](示例快照.json)，也可以对照 [监测点位.csv](监测点位.csv) 只填一处点位。导入在浏览器本地完成，刷新后恢复模拟数据。

下面是一条远航楼的示例读数。

```json
{
  "timestamp": "2026-05-20T14:00:00+08:00",
  "readings": [
    { "id": "ship", "kw": 60.1, "temp": 26, "rh": 51 }
  ]
}
```

时间须带时区，同一快照内的 `id` 不能重复，文件不超过 100,000 字节。`kw` 为有功功率（0–10,000 kW），`temp` 为温度（−50–70 ℃），`rh` 为相对湿度（0–100%）。

## 从源码构建

只有修改模型或界面时才需要 Node.js 和 npm。在项目根目录打开终端，执行以下命令。

```sh
npm ci
npm run build
```

`build.mjs` 使用 esbuild 打包 `src/main.js` 和引用的 `assets/` 资源，合并页面模板与样式，重新生成根目录的 `index.html`。运行 `npm start` 会先构建，再启动[本地预览](http://127.0.0.1:4173/)。按 `Ctrl+C` 停止服务。

| 想修改的内容 | 源码入口 |
| --- | --- |
| 地点、标注与全景链接 | `src/places.js`、`src/guide-labels.js`、`src/viewpoints.js` |
| 建筑、山体和道路 | `src/buildings.js`、`src/terrain.js`、`src/hill.js` |
| 行走、碰撞与随身练习 | `src/roam.js`、`src/walk-world.js`、`src/study.js` |
| 监测模拟与快照校验 | `src/telemetry.js` |

## 参考与说明

模型参考绵阳中学手绘地图、现场照片、[720 云校园实景](https://www.720yun.com/t/5y77eenzogh233wjhw?pano_id=W4LLgcZGQut5S3kh)和[四川文明网校园图文](https://www.scwmw.cn/yw/gn/202111/t20211115_1215791.htm)。

本项目用于校园展示与交互体验，非官方发布，由GPT6.3 Astra完成全部建模，经过十几轮对话改进。受困于“苯”人财力和时间限制，还有很多地方比较粗糙，还望大家谅解。欢迎大家对项目进行改进，但请记住一点，切勿做有辱学校声誉、违反法律法规和公序良俗的事情，还请大家善待该半成品项目，使其发挥正面作用。感谢大家配合。
