# 薄肌打卡台 (Lean Muscle Tracker)

为 **190 cm / 82 kg / 40 岁 / 目标低体脂薄肌（77.5 kg，体脂 12–13%）** 定制的本地个人训练与饮食打卡工具。

## 文件结构
- `index.html`：主页面（可直接双击用浏览器打开）
- `styles.css`：深色运动仪表盘样式（兼容桌面端与手机端）
- `app.js`：训练排期、饮食计算、缺口诊断、替代方案、本地存储与 SVG 趋势图
- `start.sh`：一键启动本地预览服务器（`http://localhost:8765`）

## 启动方式
### 方式 1：直接双击打开
在访达中双击 `index.html` 即可离线使用，所有记录自动保存在浏览器 `localStorage` 中。

### 方式 2：启动本地服务（推荐）
在终端运行：
```bash
cd /Users/jianhe/.gemini/antigravity/scratch/lean-muscle-tracker
./start.sh
```
然后访问 `http://localhost:8765`。

## 数据备份
点击页面右上角 `⚙` 可导出 / 导入 JSON 备份文件，换浏览器或换设备也不会丢失记录。
