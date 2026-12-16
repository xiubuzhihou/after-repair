# 修补之后 / AFTER REPAIR

中文单页互动叙事网站，使用原生 HTML、CSS、JavaScript 和本地图片资源。

## GitHub Pages 发布

1. 将此目录中的全部文件放入公开 GitHub 仓库根目录并推送。
2. 在仓库打开 **Settings → Pages**。
3. 选择 **Deploy from a branch**，选择 `main`（或实际默认分支）和 `/(root)`，保存。
4. 等待 GitHub Pages 构建完成，再从仓库 Pages 设置复制公开网址。
5. 用无痕窗口和手机浏览器打开公开网址，检查页面及图片。

仓库用户页通常使用 `https://用户名.github.io/`；项目页通常使用 `https://用户名.github.io/仓库名/`。最终网址由实际仓库和 GitHub 账号决定，本说明不预设网址。

## 文件与素材

- `index.html`：页面内容和本地图片引用。
- `style.css`、`script.js`：页面样式和交互。
- `images/`：六张页面实际使用的本地图片。
- `素材来源与授权.md`：逐项注明图片来源及许可。
- `提交文案.md`：CreativeCoding 提交内容草案。
- `修补之后_Netlify发布.zip`：兼容 Netlify 静态拖放发布的独立包。

网站内三件物品的故事为示例叙事。个人旧物记录保存在访问者当前浏览器的 localStorage，不会上传。