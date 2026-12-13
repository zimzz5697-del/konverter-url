// api/upload.js
export const config = {
  api: {
    bodyParser: false, // Wajib dimatikan agar bisa menerima file
  },
};

export default async function handler(req, res) {
  // Hanya izinkan metode POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    // Ambil raw body dari request (karena bodyParser dimatikan)
    const chunks = [];
    for await (const chunk of req) {
      chunks.push(chunk);
    }
    const buffer = Buffer.concat(chunks);

    // Teruskan ke Catbox
    const response = await fetch('https://catbox.moe/user/api.php', {
      method: 'POST',
      headers: {
        'Content-Type': req.headers['content-type'],
      },
      body: buffer,
    });

    const data = await response.text();
    
    // Kirim balik response dari Catbox ke frontend
    res.status(200).send(data);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Gagal upload ke Catbox' });
  }
}
