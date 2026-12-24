# 茉茉的画会动！

[打开画册](https://momo.liuwa.xyz/)

茉茉负责画画，爸爸负责让画动起来。

![两幅画的互动封面](public/assets/cover.jpg)

## 翻开一幅画

| 作品 | 玩法 | 入口 |
| --- | --- | --- |
| [小太阳，接住啦！](https://momo.liuwa.xyz/works/sun/) | 拨动彩纸、驾船接星星，给太阳做一张明信片 | [出海](https://momo.liuwa.xyz/picture/) |
| [跳到云上去](https://momo.liuwa.xyz/works/sky/) | 跟着彩绳起跳，按住左右滑动摘星，给角色换色 | [跳绳](https://momo.liuwa.xyz/jump/) |

首页可以切换原画和动画，也可以下载两张涂色纸。点开作品页，能看见这幅画变成小游戏的故事。支持触屏、鼠标和键盘。作品导出在浏览器内完成。

## 本地运行

无需安装前端依赖。在仓库根目录运行以下命令后打开 [本地画册](http://127.0.0.1:41851/)。

```sh
python3 -m http.server 41851 --bind 127.0.0.1 --directory public
```

- `public/index.html` 是画册首页，`public/assets/` 放共用的插画、封面和样式。
- `public/works/` 保存各幅画的故事页和动画，视频只在点播时加载。
- `public/picture/` 和 `public/jump/` 是可以独立访问的互动作品。
- 发布目录为 `public`。添加新画时，先移除原图的定位和设备信息，再放入对应作品目录。
