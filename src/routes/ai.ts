import { Hono } from 'hono'

const aiApp = new Hono()

// Antigravityの画面から「会話履歴の配列」を受け取るAPI
aiApp.post('/chat', async (c) => {
  const body = await c.req.json()
  // 今度は1文ではなく、配列（messages）をごっそり受け取ります
  const messages = body.messages

  try {
    // Ollamaの「チャット専用API（/api/chat）」に履歴を丸ごと投げる！
    const response = await fetch('http://localhost:11434/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'qwen2.5',
        messages: messages, // 履歴の配列をそのまま渡す
        stream: false
      })
    })

    const data = await response.json()
    // チャットAPIの場合は、data.message.content に返答が入ってきます
    return c.json({ reply: data.message.content })

  } catch (error) {
    return c.json({ reply: "AIサーバー（Ollama）が起動していないか、接続エラーです。" }, 500)
  }
})

export { aiApp }
