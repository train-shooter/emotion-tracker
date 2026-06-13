# 情绪记录 App

一个简约的个人情绪记录 Web App。用户每天为自己的情绪打 0 到 10 的整数分，并查看近 30 天趋势和所有周的周内平均。

## 功能

- 今日情绪评分，支持当天重复保存并覆盖旧分数
- 固定使用 UTC+8 生成业务日期 `YYYY-MM-DD`
- 使用 Postgres 持久化数据，适合部署到 Vercel
- 自动补齐缺失日期，分数延续最近一次记录
- 近 30 天每日折线图
- 所有周的周内平均折线图
- 移动端优先的底部 Tab 导航

## 本地运行

```bash
npm install
npm run dev
```

创建 `.env.local` 并填入数据库连接：

```bash
DATABASE_URL="postgres://..."
```

也可以使用 Vercel Postgres 自动提供的 `POSTGRES_URL`。应用首次调用 API 时会自动创建 `emotion_records` 表。

## 数据表

```sql
CREATE TABLE IF NOT EXISTS emotion_records (
  id TEXT PRIMARY KEY,
  date_key TEXT UNIQUE NOT NULL,
  score INTEGER NOT NULL CHECK (score >= 0 AND score <= 10),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

## API

- `GET /api/emotions/today`
- `POST /api/emotions/today`
- `GET /api/emotions/daily?range=30`
- `GET /api/emotions/weekly`

## 部署到 Vercel

1. 将项目推送到 GitHub。
2. 在 Vercel 创建项目并导入仓库。
3. 添加 `DATABASE_URL` 或连接 Vercel Postgres。
4. 使用默认构建命令 `npm run build`。
5. 部署完成后通过 `*.vercel.app` 地址访问。

