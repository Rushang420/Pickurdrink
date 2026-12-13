# 酒库数据库编辑说明（drinks-db.json）

当前网站的完整酒库数据位于：
- **`src/data/drinks-db.json`**（默认已内置 18 款酒，直接编辑保存后网页会实时热更新生效）
- 也可以在网页右上角点 **「我的酒柜」→ 底部「导出酒库 JSON」** 下载编辑，再点 **「导入 JSON」** 导入。

> 数据模型**不再区分酒类分类（都是酒）**，统一按 **「口味口感（`taste`）」** 分类；`containerType` 仅用于控制 3D 瓶型与开瓶动画。

---

## 新增一款酒的模板（直接复制追加到 JSON 数组即可）

```json
{
  "id": "laoshan",
  "brand": "Laoshan Beer",
  "cnName": "崂山啤酒",
  "taste": "清爽杀口",
  "style": "PALE LAGER",
  "abv": "4.0%",
  "volume": "500mL",
  "containerType": "can",
  "primaryColor": "#0d6b35",
  "secondaryColor": "#f4efe4",
  "accentColor": "#e5be5c",
  "badgeText": "LAOSHAN · 1947",
  "quote": "清冽爽口的山泉麦香，冰镇之后一口入魂。"
}
```

---

## 字段说明

| 字段 | 是否必填 | 说明 | 可选值 / 示例 |
| :--- | :---: | :--- | :--- |
| `id` | 推荐 | 唯一英文/数字标识 | `"wusu"`, `"laoshan"`, `"meijian"` |
| `brand` | 必填 | 主展示名称（印在酒标最醒目位置） | `"WUSU Red"`、`"梅见青梅酒"` |
| `cnName` | 必填 | 中文展示名（显示在卡片与列表） | `"夺命大乌苏"` |
| `taste` | 必填 | **口味口感分类**（支持自定义任意口味词） | `"清爽杀口"` / `"麦香醇厚"` / `"果香微甜"` / `"酒花微苦"` / `"焦香绵密"` / `"烟熏木桶"` / `"凛冽净爽"` / `"绵柔回甘"` |
| `containerType` | 可选 | 仅决定 3D 瓶型与开瓶方式（默认 `"can"`） | `"can"`（易拉罐拉环）<br>`"beer-bottle"`（玻璃瓶皇冠盖弹飞）<br>`"wine-bottle"`（长颈瓶拔木塞）<br>`"whiskey-bottle"`（方瓶拧瓶盖）<br>`"vodka-bottle"`（圆瓶拧瓶盖） |
| `style` | 可选 | 补充风味/副标 | `"CRAFT IPA"`, `"BELGIAN WHITE"` |
| `abv` | 可选 | 酒精度 | `"5.0%"`, `"40%"`, `"12%"` |
| `volume` | 可选 | 容量 | `"500mL"`, `"330mL"`, `"750mL"` |
| `primaryColor` | 可选 | 瓶身 / 酒标主色（十六进制） | `"#b8181f"`, `"#0d6b35"`, `"#124ab8"` |
| `secondaryColor` | 可选 | 酒标辅色 / 边框色 | `"#f5efe2"`, `"#141519"` |
| `accentColor` | 可选 | 点缀高光与烟花主色 | `"#e8bc5a"`, `"#63bdf7"` |
| `glassColor` | 可选 | 玻璃色调（仅玻璃瓶有效） | `"#f9f7f0"`（透明）, `"#0a399e"`（钴蓝）, `"#0b160e"`（深绿） |
| `liquidColor` | 可选 | 内部酒液颜色（仅玻璃瓶有效） | `"#e0a21c"`（金黄）, `"#8f430b"`（琥珀） |
| `badgeText` | 可选 | 酒标徽章短字 | `"MUNICH · SEIT 1363"` |
| `quote` | 可选 | 开瓶后左下角展示的深夜微醺文案 | `"今晚不醉不归。"` |
