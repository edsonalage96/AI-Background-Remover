const cdnHost = 'cdn.' + 'jsdelivr.net';
const pkgPath = '/npm/@imgly/background-removal@1.5.5/+esm';
const { removeBackground } = await import('https://' + cdnHost + pkgPath);

const uploadBox = document.getElementById('uploadBox');
const imageInput = document.getElementById('imageInput');
const statusBar = document.getElementById('statusBar');
const workspace = document.getElementById('workspace');
const canvas = document.getElementById('resultCanvas');
const ctx = canvas.getContext('2d');
const bgButtons = document.querySelectorAll('.bg-btn[data-type="color"]');
const customBgBtn = document.getElementById('customBgBtn');
const bgImageInput = document.getElementById('bgImageInput');
const resSelect = document.getElementById('resSelect');
const formatSelect = document.getElementById('formatSelect');
const dimDisplay = document.getElementById('dimDisplay');
const downloadBtn = document.getElementById('downloadBtn');
const resetBtn = document.getElementById('resetBtn');

let foregroundImg = null;
let currentBg = { type: 'color', value: '#ffffff', img: null };

const targetLongSide = {
  '720': 1280,
  '1080': 1920,
  '1440': 2560,
  '2160': 3840
};

function applyAutoSharpen(context, w, h) {
  const imgData = context.getImageData(0, 0, w, h);
  const src = imgData.data;
  const out = new Uint8ClampedArray(src);
  const mix = 0.22;
  const kernel = [0, -1, 0, -1, 5, -1, 0, -1, 0];

  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const idx = (y * w + x) * 4;
      for (let c = 0; c < 3; c++) {
        let val = 0;
        let k = 0;
        for (let ky = -1; ky <= 1; ky++) {
          for (let kx = -1; kx <= 1; kx++) {
            val += src[((y + ky) * w + (x + kx)) * 4 + c] * kernel[k++];
          }
        }
        out[idx + c] = src[idx + c] * (1 - mix) + val * mix;
      }
    }
  }
  imgData.data.set(out);
  context.putImageData(imgData, 0, 0);
}

function renderResult() {
  if (!foregroundImg) return;

  const origW = foregroundImg.naturalWidth;
  const origH = foregroundImg.naturalHeight;
  const mode = resSelect.value;

  let outW = origW;
  let outH = origH;

  if (mode !== 'original') {
    const targetMax = targetLongSide[mode];
    const ratio = targetMax / Math.max(origW, origH);
    outW = Math.round(origW * ratio);
    outH = Math.round(origH * ratio);
  }

  canvas.width = outW;
  canvas.height = outH;
  dimDisplay.textContent = `Output: ${outW} × ${outH} px`;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.clearRect(0, 0, outW, outH);

  // 1. Draw Background
  if (currentBg.type === 'color') {
    ctx.fillStyle = currentBg.value;
    ctx.fillRect(0, 0, outW, outH);
  } else if (currentBg.type === 'image' && currentBg.img) {
    const scale = Math.max(outW / currentBg.img.width, outH / currentBg.img.height);
    const bgW = currentBg.img.width * scale;
    const bgH = currentBg.img.height * scale;
    ctx.drawImage(currentBg.img, (outW - bgW) / 2, (outH - bgH) / 2, bgW, bgH);
  }

  // 2. Draw Foreground Subject
  ctx.drawImage(foregroundImg, 0, 0, outW, outH);

  // 3. Apply Automatic Sharpening on Upscale
  if (mode !== 'original' && outW > origW) {
    applyAutoSharpen(ctx, outW, outH);
  }
}

imageInput.addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  uploadBox.style.display = 'none';
  workspace.style.display = 'none';
  statusBar.style.display = 'block';
  statusBar.textContent = '⏳ Loading AI model and removing background...';

  try {
    const transparentBlob = await removeBackground(file);
    const url = URL.createObjectURL(transparentBlob);
    const img = new Image();
    img.onload = () => {
      foregroundImg = img;
      statusBar.style.display = 'none';
      workspace.style.display = 'block';
      renderResult();
    };
    img.src = url;
  } catch (err) {
    statusBar.textContent = '❌ Error processing image. Please check your internet connection.';
    console.error(err);
  }
});

bgButtons.forEach((btn) => {
  btn.addEventListener('click', () => {
    bgButtons.forEach((b) => b.classList.remove('active'));
    customBgBtn.classList.remove('active');
    btn.classList.add('active');
    currentBg = { type: 'color', value: btn.dataset.val, img: null };
    renderResult();
  });
});

bgImageInput.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    const bgImg = new Image();
    bgImg.onload = () => {
      bgButtons.forEach((b) => b.classList.remove('active'));
      customBgBtn.classList.add('active');
      currentBg = { type: 'image', value: null, img: bgImg };
      renderResult();
    };
    bgImg.src = ev.target.result;
  };
  reader.readAsDataURL(file);
});

resSelect.addEventListener('change', renderResult);

downloadBtn.addEventListener('click', () => {
  const mime = formatSelect.value;
  const ext = formatSelect.options[formatSelect.selectedIndex].dataset.ext;
  const resTag = resSelect.value === 'original' ? 'original' : resSelect.value + 'p';
  const link = document.createElement('a');
  link.download = `edson-bg-editor-${resTag}.${ext}`;
  link.href = canvas.toDataURL(mime, 0.95);
  link.click();
});

resetBtn.addEventListener('click', () => {
  foregroundImg = null;
  imageInput.value = '';
  bgImageInput.value = '';
  resSelect.value = '1080';
  formatSelect.value = 'image/png';
  currentBg = { type: 'color', value: '#ffffff', img: null };
  bgButtons.forEach((b, i) => b.classList.toggle('active', i === 0));
  customBgBtn.classList.remove('active');
  workspace.style.display = 'none';
  statusBar.style.display = 'none';
  uploadBox.style.display = 'block';
});
