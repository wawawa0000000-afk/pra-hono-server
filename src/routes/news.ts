import { Hono } from 'hono'

// ここが「news専用」の小さなHonoサーバー（ルーター）になります
const newsApp = new Hono()

// 「/」へのアクセス（実際には後で繋ぐので /news/ になります）
newsApp.get('/', (c) => {
  return c.json({ message: "ニュースのトップ画面です" })
})

// 「/latest」へのアクセス
newsApp.get('/latest', (c) => {
  return c.json({ headline: "本日の和座製作所の最新情報！" })
})

// 最後にこの「news専用ルーター」を外に公開（export）します
export { newsApp }
