async function uploadFile() {
  if (!selectedFile) return;

  uploadBtn.disabled = true;
  showStatus('⏳ Mengunggah ke server...', 'loading');
  result.style.display = 'none';

  try {
    const formData = new FormData();
    formData.append('reqtype', 'fileupload');
    formData.append('fileToUpload', selectedFile);

    // Panggil API Vercel kita sendiri
    const res = await fetch('/api/upload', {
      method: 'POST',
      body: formData
    });

    const url = await res.text(); 

    if (res.ok && url.startsWith('http')) {
      resultUrl.value = url;
      result.style.display = 'block';
      showStatus('✅ Berhasil diunggah!', 'success');
    } else {
      throw new Error('Upload gagal di server.');
    }
  } catch (err) {
    console.warn("Error:", err);
    // Fallback Base64 (jika tetap gagal)
    const reader = new FileReader();
    reader.onload = (e) => {
      resultUrl.value = e.target.result;
      result.style.display = 'block';
      showStatus('⚠️ Gagal terhubung ke server. Link Base64 digunakan.', 'error');
      uploadBtn.disabled = false;
    };
    reader.readAsDataURL(selectedFile);
  } finally {
    if(result.style.display === 'block') {
      uploadBtn.disabled = false;
    }
  }
}
