const dropZone       = document.getElementById('dropZone');
const fileInput      = document.getElementById('fileInput');
const preview        = document.getElementById('preview');
const previewContent = document.getElementById('previewContent');
const fileInfo       = document.getElementById('fileInfo');
const uploadBtn      = document.getElementById('uploadBtn');
const statusEl       = document.getElementById('status');
const result         = document.getElementById('result');
const resultUrl      = document.getElementById('resultUrl');
const copyBtn        = document.getElementById('copyBtn');

let selectedFile = null;

// EVENT LISTENERS
dropZone.addEventListener('click', () => fileInput.click());

dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  dropZone.classList.add('dragover');
});
dropZone.addEventListener('dragleave', () => dropZone.classList.remove('dragover'));
dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  dropZone.classList.remove('dragover');
  if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
});

fileInput.addEventListener('change', (e) => {
  if (e.target.files.length) handleFile(e.target.files[0]);
});

uploadBtn.addEventListener('click', uploadFile);

copyBtn.addEventListener('click', () => {
  if(!resultUrl.value) return;
  resultUrl.select();
  document.execCommand('copy');
  copyBtn.classList.add('copied');
  copyBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  setTimeout(() => {
    copyBtn.classList.remove('copied');
    copyBtn.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>';
  }, 2000);
});

// HANDLE FILE
function handleFile(file) {
  selectedFile = file;
  previewContent.innerHTML = '';
  result.style.display = 'none';
  statusEl.style.display = 'none';

  const reader = new FileReader();
  reader.onload = (e) => {
    if (file.type.startsWith('image/')) {
      const img = document.createElement('img');
      img.src = e.target.result;
      previewContent.appendChild(img);
    } else {
      const video = document.createElement('video');
      video.src = e.target.result;
      video.controls = true;
      previewContent.appendChild(video);
    }
  };
  reader.readAsDataURL(file);

  preview.style.display = 'block';
  fileInfo.textContent = `${file.name} — ${(file.size / 1024 / 1024).toFixed(2)} MB`;
  uploadBtn.disabled = false;
}

// UPLOAD KE CATBOX VIA PROXY (Agar tidak diblokir Vercel)
async function uploadFile() {
  if (!selectedFile) return;

  uploadBtn.disabled = true;
  showStatus('⏳ Mengunggah ke server... (Mohon tunggu)', 'loading');
  result.style.display = 'none';

  try {
    const formData = new FormData();
    formData.append('reqtype', 'fileupload');
    formData.append('fileToUpload', selectedFile);

    // MENGGUNAKAN PROXY ALLORIGINS UNTUK MENEMBUS BLOKIRAN CORS
    const proxyUrl = 'https://api.allorigins.win/raw?url=';
    const targetUrl = encodeURIComponent('https://catbox.moe/user/api.php');

    const res = await fetch(proxyUrl + targetUrl, {
      method: 'POST',
      body: formData
    });

    const url = await res.text(); 

    // Cek jika berhasil mendapatkan URL
    if (res.ok && url.startsWith('http')) {
      resultUrl.value = url;
      result.style.display = 'block';
      showStatus('✅ Berhasil diunggah! Link siap digunakan.', 'success');
    } else {
      throw new Error('Server Catbox menolak atau sibuk.');
    }
  } catch (err) {
    console.warn("Catbox error, fallback ke data URL", err);
    
    // CADANGAN: Jika proxy juga gagal, tampilkan link darurat Base64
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

// HELPER UNTUK MENAMPILKAN STATUS
function showStatus(msg, type) {
  statusEl.textContent = msg;
  statusEl.className = 'status ' + type;
  statusEl.style.display = 'block';
}
