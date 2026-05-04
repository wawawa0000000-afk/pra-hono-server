import { Hono } from 'hono'

const gameApp = new Hono()

// ガチャの排出データ（独自の面白い機能）
const gachaItems = [
  { rarity: 'SSR', name: '伝説のフルリモート権（永続）', prob: 0.03 },
  { rarity: 'SR', name: '社長のおごりランチ券', prob: 0.15 },
  { rarity: 'R', name: '高級コーヒー豆', prob: 0.30 },
  { rarity: 'N', name: '普通のボールペン', prob: 0.52 },
]

gameApp.get('/gacha', (c) => {
  const rand = Math.random()
  let cumulativeProb = 0
  
  let result = gachaItems[gachaItems.length - 1] // デフォルト
  for (const item of gachaItems) {
    cumulativeProb += item.prob
    if (rand < cumulativeProb) {
      result = item
      break
    }
  }

  // 少しだけ遅延を入れて「ガチャを引いている感」を演出（任意）
  return c.json({
    success: true,
    rarity: result.rarity,
    item: result.name,
    timestamp: new Date().toISOString()
  })
})

export { gameApp }
