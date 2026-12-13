export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const chunks = [];
    for await (const chunk of req) {
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);

    const response = await fetch('https://catbox.moe/user/api.php', {
      method: 'POST',
      headers: {
        'Content-Type': req.headers['content-type'],
      },
      body: buffer,
    });

    const data = await response.text();
    
    // Kirim balik hasil URL dari Catbox ke frontend
    res.status(200).send(data);
  } catch (error) {
    console.error("API Error:", error);
    res.status(500).json({ error: 'Gagal upload' });
  }
}
