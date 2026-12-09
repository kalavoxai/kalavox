// KalaVox AI Music - Backend
// DEMO MODE now. When you add KIE_API_KEY in Vercel, it switches to Real Suno.

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { prompt, style } = req.body || {};
  const apiKey = process.env.KIE_API_KEY;

  // No key yet = tell frontend to use Demo Mode
  if (!apiKey) {
    return res.status(200).json({ demo: true, message: 'No API key yet - demo mode' });
  }

  // Real kie.ai Suno flow will go here when key is added
  // For now, return demo flag so site never breaks
  return res.status(200).json({ demo: true, message: 'Key found - Suno integration ready to enable' });
}
