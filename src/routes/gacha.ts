import { Hono } from 'hono'
import { Database } from 'bun:sqlite'

// ① データベースの準備（gacha.db というファイルが自動で作られます）
const db = new Database('gacha.db')
// もし pulls（履歴）テーブルが無ければ作る
db.run('CREATE TABLE IF NOT EXISTS pulls (id INTEGER PRIMARY KEY AUTOINCREMENT, item TEXT, rarity TEXT, created_at DATETIME DEFAULT CURRENT_TIMESTAMP)')

const gachaApp = new Hono()

// ガチャの排出アイテム一覧
const items = [
  { name: "普通のボールペン", rarity: "N" },
  { name: "エナジードリンク", rarity: "R" },
  { name: "O'Reillyの技術書", rarity: "SR" },
  { name: "EPOMAKER Split 70", rarity: "SSR" },
  { name: "Meta Quest 3S", rarity: "UR" }
]

// ② ガチャを引いてDBに保存するAPI
gachaApp.get('/pull', (c) => {
  const result = items[Math.floor(Math.random() * items.length)]
  
  // DBに結果を書き込む
  const query = db.query('INSERT INTO pulls (item, rarity) VALUES (?, ?)')
  query.run(result.name, result.rarity)

  return c.json({ success: true, pulled: result })
})

// ③ 過去の履歴（最新10件）をDBから取得するAPI
gachaApp.get('/history', (c) => {
  const query = db.query('SELECT * FROM pulls ORDER BY id DESC LIMIT 10')
  const history = query.all()
  return c.json({ history: history })
})

export { gachaApp }
