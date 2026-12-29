import { removeBackground } from '@imgly/background-removal';
import JSZip from 'jszip';
import { createIcons, icons } from 'lucide';
import { jsPDF } from 'jspdf';
import PptxGenJS from 'pptxgenjs';
import './style.css';

document.querySelector('#app').innerHTML = `
  <header class="topbar">
    <a class="brand" href="#" aria-label="Backdrop Studio home">
      <span class="brand-mark"><i data-lucide="aperture"></i></span>
      <span>backdrop<span class="brand-light">studio</span><span class="brand-dot">.</span></span>
    </a>
    <div class="topbar-right"><span class="privacy"><i data-lucide="shield-check"></i> Your photos stay yours</span><span class="badge">YOUR CREATIVE SPACE</span></div>
  </header>

  <main>
    <div class="intro">
      <div class="eyebrow"><span class="eyebrow-dot"></span> A LITTLE PHOTO MAGIC</div>
      <h1>A fresh perspective,<br /><em>in a few clicks.</em></h1>
      <p>Give your photos a whole new setting. Drop them in, pick a backdrop, and let the magic happen.</p>
    </div>

    <div class="workspace">
      <section class="setup-panel" aria-label="Photo setup">
        <div class="panel-heading"><div><span class="section-kicker">LET'S GET STARTED</span><h2>Create your scene</h2></div><span class="heading-icon"><i data-lucide="sparkles"></i></span></div>
        <div class="step-heading"><span class="step-number">01</span><div><h3>Add your photos</h3><p>Choose as many as you like</p></div></div>
        <label class="dropzone" id="photo-drop" for="photo-input">
          <span class="upload-icon"><i data-lucide="images"></i><span>+</span></span>
          <strong>Drop your photos here</strong>
          <span>or <span class="text-link">browse files</span> on your computer</span>
          <small>JPG, PNG &amp; WEBP</small>
        </label>
        <input id="photo-input" class="file-input" type="file" accept="image/jpeg,image/png,image/webp" multiple aria-label="Choose photos" />
        <div class="file-summary" id="file-summary" hidden><span><i data-lucide="images"></i> <strong id="photo-count"></strong></span><button class="text-button" id="clear-photos" type="button">Clear all</button></div>

        <div class="divider"></div>
        <div class="step-heading"><span class="step-number">02</span><div><h3>Choose a background</h3><p>One backdrop for all your photos</p></div></div>
        <label class="background-picker" id="background-drop" for="background-input">
          <span class="background-icon"><i data-lucide="image-plus"></i></span>
          <span class="background-copy"><strong id="background-name">Upload a background image</strong><small id="background-detail">Drop an image here or browse files</small></span>
          <i data-lucide="arrow-up-right" class="picker-arrow"></i>
        </label>
        <input id="background-input" class="file-input" type="file" accept="image/jpeg,image/png,image/webp" aria-label="Choose a background image" />
        <div class="fit-row"><span>Background fit <span class="help-text">Fill or show the whole image</span></span><select id="fit-select" aria-label="Background fit"><option value="cover">Fill frame</option><option value="contain">Fit image</option></select></div>
        <div class="cleanup-row"><span>Edge cleanup <span class="help-text">Remove green/cyan fringes around hair</span></span><select id="edge-cleanup" aria-label="Edge cleanup strength"><option value="off">Off</option><option value="light">Light</option><option value="strong">Strong</option><option value="maximum" selected>Maximum</option></select></div>
        <div class="manual-key-row"><button id="pick-key" type="button" disabled><i data-lucide="pipette"></i> Pick backdrop color</button><span id="key-swatch" title="Backdrop color"></span></div>
        <button class="primary-button" id="process" type="button" disabled><i data-lucide="sparkles"></i><span>Make the magic happen</span><i data-lucide="arrow-right" class="button-arrow"></i></button>
        <p class="local-note"><i data-lucide="lock-keyhole"></i> Processed privately on your device</p>
        <div id="status" class="status" role="status" aria-live="polite"></div>
      </section>

      <section class="preview-panel" aria-label="Photo previews">
        <div class="preview-heading"><div><span class="section-kicker">THE FUN PART</span><h2>Your new look <span class="tiny-sparkle">✳</span></h2><p id="preview-subtitle">A little preview of what's possible</p></div><span class="preview-pill"><span></span> PREVIEW</span></div>
        <div class="preview-stage" id="preview-stage">
          <div class="empty-state" id="empty-state">
            <div class="illustration" aria-hidden="true"><div class="illustration-back"></div><div class="illustration-photo"><div class="sun"></div><div class="hill hill-one"></div><div class="hill hill-two"></div><div class="illustration-sparkle">✳</div></div><div class="floating-icon"><i data-lucide="wand-sparkles"></i></div></div>
            <h3>A new view awaits</h3>
            <p>Your photos will appear here, ready for their new backdrop.</p>
          </div>
          <div class="image-view" id="image-view" hidden><img id="preview-image" alt="Selected photo preview" /><span id="image-state" class="image-state"></span></div>
        </div>
        <div class="preview-bottom"><div><span class="section-kicker">YOUR PHOTO COLLECTION</span><p id="collection-text">Your story starts with a photo.</p></div><div class="preview-actions"><button class="review-button" id="open-slideshow" type="button" disabled><i data-lucide="presentation"></i> Review slideshow</button><button class="download-button" id="download" type="button" disabled><i data-lucide="download"></i> Download all</button></div></div>
        <div class="pdf-export">
          <div class="pdf-export-heading"><span class="section-kicker">CREATE & EXPORT</span><p>Turn this batch into a deck or print sheet</p></div>
          <div class="pdf-export-controls">
            <select id="pdf-layout" aria-label="PDF layout">
              <option value="slideshow">Slideshow - 1 image per page</option>
              <option value="printable">Printable - 3 images per page</option>
              <option value="powerpoint">PowerPoint - 1 image per slide</option>
            </select>
            <button class="pdf-button" id="export-pdf" type="button" disabled><i data-lucide="file-down"></i> <span id="export-format-label">Export PDF</span></button>
          </div>
        </div>
        <div class="thumbnail-list" id="thumbnail-list" aria-label="Choose a photo to preview"></div>
      </section>
    </div>
    <div class="slideshow-modal" id="slideshow-modal" role="dialog" aria-modal="true" aria-labelledby="slideshow-title" hidden>
      <div class="slideshow-dialog">
        <div class="slideshow-header">
          <div><span class="section-kicker">SLIDESHOW REVIEW</span><h2 id="slideshow-title">Photo 1 of 1</h2></div>
          <button class="slideshow-close" id="slideshow-close" type="button" aria-label="Close slideshow review"><i data-lucide="x"></i></button>
        </div>
        <div class="slideshow-body">
          <button class="slideshow-arrow" id="slideshow-prev" type="button" aria-label="Previous photo"><i data-lucide="chevron-left"></i></button>
          <div class="slideshow-stage"><img id="slideshow-image" alt="Slideshow photo preview" /><span id="slideshow-state">NEW LOOK</span></div>
          <button class="slideshow-arrow" id="slideshow-next" type="button" aria-label="Next photo"><i data-lucide="chevron-right"></i></button>
        </div>
        <div class="slideshow-selection">
          <span id="slideshow-selection-label">Select photos to redo</span>
          <div class="slideshow-selection-strip" id="slideshow-selection-strip" aria-label="Select photos to redo"></div>
        </div>
        <div class="slideshow-footer">
          <span id="slideshow-status">Review each photo</span>
          <div class="slideshow-actions">
            <button class="slideshow-secondary" id="slideshow-redo-all" type="button"><i data-lucide="refresh-cw"></i> Redo all</button>
            <button class="slideshow-secondary" id="slideshow-redo-selected" type="button" disabled><i data-lucide="check-check"></i> Redo selected</button>
            <button class="slideshow-primary" id="slideshow-redo" type="button"><i data-lucide="wand-sparkles"></i> Redo this photo</button>
          </div>
        </div>
      </div>
    </div>
    <div class="footer-note"><i data-lucide="heart"></i> Made for the moments worth keeping <span>•</span> Simple, private, and all yours.</div>
  </main>
  <footer><span>© Backdrop Studio</span><span>Make room for a little magic <i data-lucide="sparkles"></i></span></footer>
`;
createIcons({ icons });

const $ = (selector) => document.querySelector(selector);
const photoInput = $('#photo-input');
const backgroundInput = $('#background-input');
const fitSelect = $('#fit-select');
const edgeCleanupSelect = $('#edge-cleanup');
const processButton = $('#process');
const downloadButton = $('#download');
const pickKeyButton = $('#pick-key');
const keySwatch = $('#key-swatch');
const pdfLayoutSelect = $('#pdf-layout');
const exportPdfButton = $('#export-pdf');
const exportFormatLabel = $('#export-format-label');
const slideshowModal = $('#slideshow-modal');
const slideshowImage = $('#slideshow-image');
const slideshowTitle = $('#slideshow-title');
const slideshowState = $('#slideshow-state');
const slideshowStatus = $('#slideshow-status');
const slideshowPrev = $('#slideshow-prev');
const slideshowNext = $('#slideshow-next');
const slideshowRedo = $('#slideshow-redo');
const slideshowRedoAll = $('#slideshow-redo-all');
const slideshowRedoSelected = $('#slideshow-redo-selected');
const slideshowSelectionLabel = $('#slideshow-selection-label');
const slideshowSelectionStrip = $('#slideshow-selection-strip');
const slideshowClose = $('#slideshow-close');
const openSlideshowButton = $('#open-slideshow');
const status = $('#status');
let photos = [];
let background = null;
let selected = 0;
let busy = false;
let previewUrl = null;
let previewVersion = 0;
let keyPicking = false;
let slideshowPreviewUrl = null;
let slideshowIndex = 0;
let slideshowRequestVersion = 0;
let slideshowSelected = new Set();
const slideshowCompositeCache = new Map();

function message(text, isError = false) {
  status.textContent = text;
  status.classList.toggle('error', isError);
}

function clearSlideshowCompositeCache() {
  for (const cached of slideshowCompositeCache.values()) {
    if (cached?.url) URL.revokeObjectURL(cached.url);
  }
  slideshowCompositeCache.clear();
  slideshowPreviewUrl = null;
  slideshowRequestVersion++;
}

function setBusy(value) {
  busy = value;
  photoInput.disabled = value;
  backgroundInput.disabled = value;
  fitSelect.disabled = value;
  edgeCleanupSelect.disabled = value;
  pickKeyButton.disabled = value;
  pdfLayoutSelect.disabled = value;
  exportPdfButton.disabled = value;
  openSlideshowButton.disabled = value || !photos.some((photo) => photo.cutout);
  slideshowPrev.disabled = value;
  slideshowNext.disabled = value;
  slideshowRedo.disabled = value;
  slideshowRedoAll.disabled = value;
  slideshowRedoSelected.disabled = value || !slideshowSelected.size;
  $('#clear-photos').disabled = value;
  updateControls();
}

function updateControls() {
  processButton.disabled = busy || !photos.some((photo) => !photo.cutout) || !background;
  downloadButton.disabled = busy || !background || !photos.some((photo) => photo.cutout);
  exportPdfButton.disabled = busy || !background || !photos.some((photo) => photo.cutout);
  exportFormatLabel.textContent = pdfLayoutSelect.value === 'powerpoint'
    ? 'Export PPTX'
    : 'Export PDF';
  openSlideshowButton.disabled = busy || !photos.some((photo) => photo.cutout);
  processButton.querySelector('span').textContent = photos.length && photos.every((photo) => photo.cutout) ? 'Photos are ready' : 'Make the magic happen';
  const photo = photos[selected];
  if (photo?.manualKey) {
    const [red, green, blue] = photo.manualKey;
    keySwatch.style.background = `rgb(${red} ${green} ${blue})`;
  } else {
    keySwatch.style.background = 'transparent';
  }
  pickKeyButton.disabled = busy || !photos.length;
  $('#file-summary').hidden = !photos.length;
  $('#photo-count').textContent = `${photos.length} photo${photos.length === 1 ? '' : 's'} added`;
  $('#collection-text').textContent = photos.length ? `${photos.length} photo${photos.length === 1 ? '' : 's'} in your collection` : 'Your story starts with a photo.';
  $('#preview-subtitle').textContent = photos.length ? 'Select a photo to see its new look' : "A little preview of what's possible";
}

function validImage(file) {
  return ['image/jpeg', 'image/png', 'image/webp'].includes(file.type);
}

async function addPhotos(files) {
  if (busy) return;
  const images = Array.from(files);
  const valid = images.filter(validImage);
  if (valid.length !== images.length) message('Only JPG, PNG, and WebP images can be added.', true);
  else message('');
  for (const file of valid) {
    try {
      const bitmap = await createImageBitmap(file);
      bitmap.close();
      photos.push({ file, originalUrl: URL.createObjectURL(file), cutout: null, cleanedCutouts: null, manualKey: null, error: false });
    } catch {
      message(`Could not open "${file.name}". Please choose a valid image.`, true);
    }
  }
  updateControls();
  renderThumbnails();
  await renderPreview();
}

async function setBackground(file) {
  if (busy || !file) return;
  if (!validImage(file)) {
    message('Choose a JPG, PNG, or WebP background image.', true);
    return;
  }
  try {
    const bitmap = await createImageBitmap(file);
    if (background) background.bitmap.close();
    background = { file, bitmap };
    clearSlideshowCompositeCache();
    $('#background-name').textContent = file.name;
    $('#background-detail').textContent = 'Click or drop an image to change';
    $('#background-drop').classList.add('has-background');
    message('');
    updateControls();
    await renderPreview();
  } catch {
    message(`Could not open "${file.name}". Please choose a valid image.`, true);
  }
}

function renderThumbnails() {
  const list = $('#thumbnail-list');
  list.replaceChildren();
  photos.forEach((photo, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `thumbnail${index === selected ? ' selected' : ''}`;
    button.setAttribute('aria-label', `Preview ${photo.file.name}${photo.cutout ? ', processed' : ''}`);
    button.setAttribute('aria-pressed', String(index === selected));
    const img = document.createElement('img');
    img.src = photo.originalUrl;
    img.alt = '';
    const indicator = document.createElement('span');
    indicator.className = `thumb-indicator${photo.cutout ? ' done' : ''}${photo.error ? ' failed' : ''}`;
    indicator.textContent = photo.error ? '!' : photo.cutout ? '✓' : '';
    button.append(img, indicator);
    button.addEventListener('click', () => {
      selected = index;
      if (keyPicking) {
        keyPicking = false;
        pickKeyButton.classList.remove('active');
      }
      updateControls();
      renderThumbnails();
      renderPreview().catch((error) => message(`Could not render preview: ${error.message}`, true));
    });
    list.append(button);
  });
}

async function cleanCutout(cutout, level = 'strong', originalFile = null, manualKey = null) {
  const source = await createImageBitmap(cutout);
  const original = originalFile ? await createImageBitmap(originalFile).catch(() => null) : null;

  try {
    const canvas = document.createElement('canvas');
    canvas.width = source.width;
    canvas.height = source.height;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('Canvas is not available in this browser.');

    context.drawImage(source, 0, 0);
    const image = context.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = image.data;
    const width = canvas.width;
    const height = canvas.height;

    let originalData = null;
    if (original) {
      const originalCanvas = document.createElement('canvas');
      originalCanvas.width = width;
      originalCanvas.height = height;
      const originalContext = originalCanvas.getContext('2d', { willReadFrequently: true });
      if (originalContext) {
        originalContext.drawImage(original, 0, 0, width, height);
        originalData = originalContext.getImageData(0, 0, width, height).data;
      }
    }

    let key = manualKey;
    if (!key && originalData) {
      const samples = [];
      for (let y = 0; y < height; y += 2) {
        for (let x = 0; x < width; x += 2) {
          const offset = (y * width + x) * 4;
          const alpha = pixels[offset + 3];
          const r = originalData[offset];
          const g = originalData[offset + 1];
          const b = originalData[offset + 2];
          const onOuterEdge = x < 8 || y < 8 || x >= width - 8 || y >= height - 8;
          if ((onOuterEdge || alpha < 64) && g - Math.max(r, b) > 12) {
            samples.push([r, g, b]);
          }
          if (samples.length >= 5000) break;
        }
        if (samples.length >= 5000) break;
      }
      if (samples.length >= 40) {
        const median = (channel) => {
          const values = samples.map((sample) => sample[channel]).sort((a, b) => a - b);
          return values[Math.floor(values.length * 0.5)];
        };
        key = [median(0), median(1), median(2)];
      }
    }

    if (!key || level === 'off') {
      context.putImageData(image, 0, 0);
      return await new Promise((resolve, reject) => canvas.toBlob(
        (blob) => blob ? resolve(blob) : reject(new Error('Could not clean the cutout edge.')),
        'image/png'
      ));
    }

    const passes = level === 'maximum' ? 3 : level === 'strong' ? 2 : 1;
    const keyTolerance = level === 'light' ? 75 : level === 'strong' ? 105 : 140;
    const alpha = new Uint8Array(width * height);

    for (let pass = 0; pass < passes; pass++) {
      for (let index = 0; index < alpha.length; index++) {
        alpha[index] = pixels[index * 4 + 3];
      }

      for (let y = 0; y < height; y++) {
        for (let x = 0; x < width; x++) {
          const pixelIndex = y * width + x;
          const offset = pixelIndex * 4;
          const currentAlpha = alpha[pixelIndex];
          if (!currentAlpha) continue;

          const red = pixels[offset];
          const green = pixels[offset + 1];
          const blue = pixels[offset + 2];
          const outputLuma = red * 0.299 + green * 0.587 + blue * 0.114;
          const sourceR = originalData ? originalData[offset] : red;
          const sourceG = originalData ? originalData[offset + 1] : green;
          const sourceB = originalData ? originalData[offset + 2] : blue;

          const keyDistance = Math.sqrt(
            (sourceR - key[0]) ** 2
            + (sourceG - key[1]) ** 2
            + (sourceB - key[2]) ** 2
          );
          const keyMatch = Math.max(0, 1 - keyDistance / keyTolerance);
          const sourceGreenDominance = sourceG - Math.max(sourceR, sourceB);

          let lowNeighbors = 0;
          let opaqueNeighbors = 0;
          let neighborCount = 0;
          for (let dy = -2; dy <= 2; dy++) {
            for (let dx = -2; dx <= 2; dx++) {
              if (!dx && !dy) continue;
              const nx = x + dx;
              const ny = y + dy;
              if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
              const neighborAlpha = alpha[ny * width + nx];
              neighborCount++;
              if (neighborAlpha < 64) lowNeighbors++;
              if (neighborAlpha > 180) opaqueNeighbors++;
            }
          }
          const lowRatio = neighborCount ? lowNeighbors / neighborCount : 0;
          const opaqueRatio = neighborCount ? opaqueNeighbors / neighborCount : 0;

          const darkHairOrSkin = outputLuma < 150
            && sourceGreenDominance < 18
            && (sourceR < 185 || sourceG < 185);

          if (darkHairOrSkin) {
            if (currentAlpha < 255 && opaqueRatio > 0.35) {
              pixels[offset + 3] = Math.max(currentAlpha, Math.round(255 * opaqueRatio));
            }
            continue;
          }

          if (keyMatch > 0.18) {
            const strength = level === 'maximum'
              ? 1
              : level === 'strong'
                ? 0.82
                : 0.58;
            const edgeFactor = level === 'maximum'
              ? 0.75 + lowRatio * 0.25
              : 0.5 + lowRatio * 0.35;

            const removal = Math.min(1, keyMatch * strength * edgeFactor);
            pixels[offset + 1] = Math.round(sourceR * 0.56 + sourceB * 0.44);
            pixels[offset + 3] = Math.round(currentAlpha * (1 - removal));
          } else {
            const genericGreen = green - Math.max(red, blue);
            if (genericGreen > 8 && currentAlpha < 210) {
              const neutral = red * 0.56 + blue * 0.44;
              pixels[offset + 1] = Math.round(neutral);
            }
          }
        }
      }
      context.putImageData(image, 0, 0);
      if (pass === passes - 1) break;
    }

    context.putImageData(image, 0, 0);
    return await new Promise((resolve, reject) => canvas.toBlob(
      (blob) => blob ? resolve(blob) : reject(new Error('Could not clean the cutout edge.')),
      'image/png'
    ));
  } finally {
    source.close();
    if (original) original.close();
  }
}

async function getForeground(photo) {
  const level = edgeCleanupSelect.value;
  if (level === 'off') return photo.cutout;
  if (!photo.cleanedCutouts) photo.cleanedCutouts = {};
  if (!photo.cleanedCutouts[level]) {
    photo.cleanedCutouts[level] = await cleanCutout(photo.cutout, level, photo.file, photo.manualKey);
  }
  return photo.cleanedCutouts[level];
}

async function composite(photo) {
  const foregroundSource = await getForeground(photo);
  const foreground = await createImageBitmap(foregroundSource);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = foreground.width;
    canvas.height = foreground.height;
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas is not available in this browser.');
    const bg = background.bitmap;
    const scale = fitSelect.value === 'contain'
      ? Math.min(canvas.width / bg.width, canvas.height / bg.height)
      : Math.max(canvas.width / bg.width, canvas.height / bg.height);
    const width = bg.width * scale;
    const height = bg.height * scale;
    if (fitSelect.value === 'contain') {
      context.fillStyle = '#ffffff';
      context.fillRect(0, 0, canvas.width, canvas.height);
    }
    context.drawImage(bg, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
    context.drawImage(foreground, 0, 0);
    return await new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Could not create the image.')), 'image/png'));
  } finally {
    foreground.close();
  }
}

async function renderPreview() {
  const version = ++previewVersion;
  const photo = photos[selected];
  $('#empty-state').hidden = Boolean(photo);
  $('#image-view').hidden = !photo;
  if (!photo) {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    previewUrl = null;
    $('#preview-image').removeAttribute('src');
    return;
  }
  let url = photo.originalUrl;
  if (photo.cutout && background && !keyPicking) {
    const blob = await composite(photo);
    if (version !== previewVersion) return;
    url = URL.createObjectURL(blob);
  }
  if (version !== previewVersion) return;
  if (previewUrl) URL.revokeObjectURL(previewUrl);
  previewUrl = url === photo.originalUrl ? null : url;
  $('#preview-image').src = url;
  $('#image-state').textContent = keyPicking
    ? 'CLICK BACKDROP COLOR'
    : photo.cutout
      ? 'NEW LOOK'
      : photo.error
        ? 'NEEDS ANOTHER TRY'
        : 'ORIGINAL';
}

function getProcessedPhotos() {
  return photos.filter((photo) => photo.cutout);
}

function renderSlideshowSelection() {
  const processed = getProcessedPhotos();
  slideshowSelectionStrip.replaceChildren();
  processed.forEach((photo, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `slideshow-selection-thumb${slideshowSelected.has(photo) ? ' selected-for-redo' : ''}`;
    button.setAttribute('aria-label', `${slideshowSelected.has(photo) ? 'Unselect' : 'Select'} ${photo.file.name} for redo`);
    button.setAttribute('aria-pressed', String(slideshowSelected.has(photo)));

    const image = document.createElement('img');
    image.src = photo.originalUrl;
    image.alt = '';
    const badge = document.createElement('span');
    badge.textContent = String(index + 1);
    button.append(image, badge);
    button.addEventListener('click', () => {
      if (slideshowSelected.has(photo)) slideshowSelected.delete(photo);
      else slideshowSelected.add(photo);
      slideshowIndex = index;
      renderSlideshowSelection();
      updateSlideshow().catch((error) => {
        slideshowStatus.textContent = `Could not preview photo: ${error.message}`;
      });
    });
    slideshowSelectionStrip.append(button);
  });

  const count = slideshowSelected.size;
  slideshowSelectionLabel.textContent = count
    ? `${count} photo${count === 1 ? '' : 's'} selected for redo`
    : 'Select photos to redo';
  slideshowRedoSelected.disabled = busy || count === 0;
  slideshowRedoSelected.textContent = count
    ? `Redo selected (${count})`
    : 'Redo selected';
}

async function rerunPhoto(photo, index, total) {
  const previousCutout = photo.cutout;
  photo.error = false;
  try {
    const cutout = await removeBackground(photo.file, {
      model: 'isnet',
      device: 'cpu',
      progress: (key, current, totalAssets) => {
        if (totalAssets > 0) {
          const percent = Math.min(100, Math.round((current / totalAssets) * 100));
          slideshowStatus.textContent = `Redoing photo ${index + 1} of ${total}... ${percent}%`;
        }
      },
    });
    photo.cutout = cutout;
    photo.cleanedCutouts = null;
    photo.error = false;
    clearSlideshowCompositeCache();
    return true;
  } catch (error) {
    photo.cutout = previousCutout;
    photo.error = true;
    console.error(`Redo failed for ${photo.file.name}:`, error);
    return false;
  }
}

async function updateSlideshow() {
  const processed = getProcessedPhotos();
  if (!processed.length) {
    slideshowModal.hidden = true;
    return;
  }
  const requestVersion = ++slideshowRequestVersion;
  slideshowIndex = Math.max(0, Math.min(processed.length - 1, slideshowIndex));
  const photo = processed[slideshowIndex];
  selected = photos.indexOf(photo);
  slideshowTitle.textContent = `Photo ${slideshowIndex + 1} of ${processed.length}`;
  slideshowState.textContent = photo.error ? 'REDO FAILED' : 'NEW LOOK';
  slideshowStatus.textContent = photo.error
    ? `${photo.file.name} could not be redone`
    : `Reviewing ${photo.file.name}`;
  slideshowPrev.disabled = busy || slideshowIndex === 0;
  slideshowNext.disabled = busy || slideshowIndex === processed.length - 1;

  renderThumbnails();
  renderSlideshowSelection();
  if (busy) return;

  try {
    slideshowImage.removeAttribute('src');
    slideshowImage.alt = `Loading ${photo.file.name}`;

    let cached = slideshowCompositeCache.get(photo);
    if (!cached) {
      const blob = await composite(photo);
      if (requestVersion !== slideshowRequestVersion || slideshowModal.hidden) return;
      const url = URL.createObjectURL(blob);
      cached = { url };
      slideshowCompositeCache.set(photo, cached);
    }

    if (requestVersion !== slideshowRequestVersion || slideshowModal.hidden) return;
    if (slideshowPreviewUrl && slideshowPreviewUrl !== cached.url) {
      URL.revokeObjectURL(slideshowPreviewUrl);
    }
    slideshowPreviewUrl = cached.url;
    slideshowImage.alt = `${photo.file.name} slideshow preview`;
    slideshowImage.src = cached.url;
    await slideshowImage.decode();
    if (requestVersion !== slideshowRequestVersion || slideshowModal.hidden) return;
  } catch (error) {
    slideshowStatus.textContent = `Could not preview ${photo.file.name}: ${error.message}`;
  }
}

function openSlideshow() {
  const processed = getProcessedPhotos();
  if (!processed.length) return;
  slideshowSelected.clear();
  const currentIndex = processed.indexOf(photos[selected]);
  slideshowIndex = currentIndex >= 0 ? currentIndex : 0;
  slideshowModal.hidden = false;
  document.body.classList.add('slideshow-open');
  updateSlideshow().catch((error) => {
    slideshowStatus.textContent = `Could not open slideshow: ${error.message}`;
  });
}

function closeSlideshow() {
  slideshowModal.hidden = true;
  document.body.classList.remove('slideshow-open');
  slideshowRequestVersion++;
  slideshowSelected.clear();
  if (slideshowPreviewUrl) {
    URL.revokeObjectURL(slideshowPreviewUrl);
    slideshowPreviewUrl = null;
  }
  slideshowImage.removeAttribute('src');
}

async function redoCurrentPhoto() {
  if (busy) return;
  const processed = getProcessedPhotos();
  const photo = processed[slideshowIndex];
  if (!photo) return;

  setBusy(true);
  slideshowStatus.textContent = `Redoing ${photo.file.name}...`;
  try {
    await rerunPhoto(photo, slideshowIndex, processed.length);
  } finally {
    setBusy(false);
    updateControls();
    await updateSlideshow();
  }
}

async function redoAllPhotos() {
  if (busy) return;
  const processed = getProcessedPhotos();
  if (!processed.length) return;

  setBusy(true);
  let failures = 0;
  try {
    for (let index = 0; index < processed.length; index++) {
      const success = await rerunPhoto(processed[index], index, processed.length);
      if (!success) failures++;
      await updateSlideshow();
    }
  } finally {
    setBusy(false);
    updateControls();
    slideshowStatus.textContent = failures
      ? `${failures} photo${failures === 1 ? '' : 's'} could not be redone`
      : 'All photos redone';
    await updateSlideshow();
  }
}

async function redoSelectedPhotos() {
  if (busy || !slideshowSelected.size) return;
  const processed = getProcessedPhotos();
  const selectedPhotos = processed.filter((photo) => slideshowSelected.has(photo));
  if (!selectedPhotos.length) return;

  setBusy(true);
  let failures = 0;
  try {
    for (let index = 0; index < selectedPhotos.length; index++) {
      const photo = selectedPhotos[index];
      const originalIndex = processed.indexOf(photo);
      slideshowStatus.textContent = `Redoing selected photo ${index + 1} of ${selectedPhotos.length}: ${photo.file.name}`;
      const success = await rerunPhoto(photo, originalIndex, processed.length);
      if (!success) failures++;
    }
  } finally {
    setBusy(false);
    updateControls();
    slideshowSelected.clear();
    renderSlideshowSelection();
    slideshowStatus.textContent = failures
      ? `${failures} selected photo${failures === 1 ? '' : 's'} could not be redone`
      : 'Selected photos redone';
    await updateSlideshow();
  }
}

async function processPhotos() {
  if (busy || !photos.length || !background) return;
  setBusy(true);
  let failures = 0;
  try {
    for (let index = 0; index < photos.length; index++) {
      const photo = photos[index];
      if (photo.cutout) continue;
      photo.error = false;
      message(`Removing background ${index + 1} of ${photos.length}... The first run may take a few minutes while the AI model downloads.`);
      try {
        photo.cutout = await removeBackground(photo.file, {
          model: 'isnet',
          device: 'cpu',
          progress: (key, current, total) => {
            if (total > 0) {
              const percent = Math.min(100, Math.round((current / total) * 100));
              message(`Removing background ${index + 1} of ${photos.length}... ${percent}% (${key})`);
            }
          },
        });
      } catch (error) {
        photo.error = true;
        failures++;
        console.error(`Background removal failed for ${photo.file.name}:`, error);
      }
      renderThumbnails();
      if (selected === index) await renderPreview();
    }
    const completed = photos.filter((photo) => photo.cutout).length;
    if (failures) message(`${failures} photo${failures === 1 ? '' : 's'} could not be processed. ${completed ? 'You can download the successful photos or try again.' : 'Check your connection and try again.'}`, true);
    else message(`All done! ${completed} photo${completed === 1 ? ' is' : 's are'} ready to download.`);
  } catch (error) {
    message(`Something went wrong: ${error.message}`, true);
  } finally {
    setBusy(false);
  }
}

async function downloadAll() {
  if (busy || !background) return;
  setBusy(true);
  try {
    const completed = photos.filter((photo) => photo.cutout);
    const zip = new JSZip();
    for (let index = 0; index < completed.length; index++) {
      message(`Preparing download ${index + 1} of ${completed.length}...`);
      const name = completed[index].file.name.replace(/\.[^.]+$/, '') || 'photo';
      zip.file(`${String(index + 1).padStart(3, '0')}-${name}-backdrop.png`, await composite(completed[index]));
    }
    const blob = await zip.generateAsync({ type: 'blob' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'backdrop-studio-photos.zip';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    message(`${completed.length} photo${completed.length === 1 ? '' : 's'} ready in your download.`);
  } catch (error) {
    message(`Could not prepare your download: ${error.message}`, true);
  } finally {
    setBusy(false);
  }
}

function fitImageInRect(width, height, rectWidth, rectHeight) {
  const scale = Math.min(rectWidth / width, rectHeight / height);
  const fittedWidth = width * scale;
  const fittedHeight = height * scale;
  return {
    width: fittedWidth,
    height: fittedHeight,
    x: (rectWidth - fittedWidth) / 2,
    y: (rectHeight - fittedHeight) / 2,
  };
}

async function preparePdfImage(blob, layout) {
  const source = await createImageBitmap(blob);
  try {
    const maxLongEdge = layout === 'slideshow' ? 1800 : 1200;
    const scale = Math.min(1, maxLongEdge / Math.max(source.width, source.height));
    const width = Math.max(1, Math.round(source.width * scale));
    const height = Math.max(1, Math.round(source.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) throw new Error('Canvas is not available for PDF export.');

    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    context.drawImage(source, 0, 0, width, height);

    const jpegBlob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (result) => result ? resolve(result) : reject(new Error('Could not prepare an image for PDF export.')),
        'image/jpeg',
        layout === 'slideshow' ? 0.88 : 0.84
      );
    });
    const bytes = new Uint8Array(await jpegBlob.arrayBuffer());
    return { bytes, width, height };
  } finally {
    source.close();
  }
}

async function preparePowerPointImage(blob) {
  const source = await createImageBitmap(blob);
  try {
    const maxLongEdge = 1600;
    const scale = Math.min(1, maxLongEdge / Math.max(source.width, source.height));
    const width = Math.max(1, Math.round(source.width * scale));
    const height = Math.max(1, Math.round(source.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) throw new Error('Canvas is not available for PowerPoint export.');

    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    context.drawImage(source, 0, 0, width, height);
    return {
      data: canvas.toDataURL('image/jpeg', 0.88),
      width,
      height,
    };
  } finally {
    source.close();
  }
}

async function exportPowerPoint(completed) {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = 'Backdrop Studio';
  pptx.subject = 'Processed photo batch';
  pptx.title = 'Backdrop Studio Presentation';
  pptx.company = 'Backdrop Studio';

  for (let index = 0; index < completed.length; index++) {
    const blob = await composite(completed[index]);
    const prepared = await preparePowerPointImage(blob);
    const slide = pptx.addSlide();
    slide.background = { color: 'FFFFFF' };

    const slideWidth = 13.333;
    const slideHeight = 7.5;
    const margin = 0.35;
    const fit = fitImageInRect(
      prepared.width,
      prepared.height,
      (slideWidth - margin * 2) * 96,
      (slideHeight - margin * 2) * 96
    );

    slide.addImage({
      data: prepared.data,
      x: margin + fit.x / 96,
      y: margin + fit.y / 96,
      w: fit.width / 96,
      h: fit.height / 96,
    });

    message(`Creating PowerPoint ${index + 1} of ${completed.length}...`);
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  await pptx.writeFile({
    fileName: 'backdrop-studio-presentation.pptx',
    compression: true,
  });
  message('PowerPoint exported: backdrop-studio-presentation.pptx');
}

async function exportPdf() {
  if (busy || !background) return;
  setBusy(true);
  try {
    const completed = photos.filter((photo) => photo.cutout);
    if (!completed.length) throw new Error('Process at least one photo before creating a PDF.');

    const layout = pdfLayoutSelect.value;
    if (layout === 'powerpoint') {
      await exportPowerPoint(completed);
      return;
    }

    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'pt',
      format: 'letter',
      compress: true,
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();

    for (let index = 0; index < completed.length; index++) {
      const blob = await composite(completed[index]);
      const prepared = await preparePdfImage(blob, layout);

      if (layout === 'slideshow') {
        if (index > 0) pdf.addPage('letter', 'landscape');
        const margin = 42;
        const rectWidth = pageWidth - margin * 2;
        const rectHeight = pageHeight - margin * 2;
        const fitted = fitImageInRect(prepared.width, prepared.height, rectWidth, rectHeight);
        pdf.addImage(
          prepared.bytes,
          'JPEG',
          margin + fitted.x,
          margin + fitted.y,
          fitted.width,
          fitted.height,
          undefined,
          'FAST'
        );
      } else {
        const gridIndex = index % 3;
        if (index > 0 && gridIndex === 0) pdf.addPage('letter', 'landscape');

        const margin = 36;
        const gap = 18;
        const cellWidth = (pageWidth - margin * 2 - gap * 2) / 3;
        const cellHeight = pageHeight - margin * 2;
        const cellX = margin + gridIndex * (cellWidth + gap);

        pdf.setDrawColor(218, 226, 215);
        pdf.setFillColor(250, 251, 248);
        pdf.setLineWidth(1);
        pdf.roundedRect(cellX, margin, cellWidth, cellHeight, 8, 8, 'FD');

        const inset = 10;
        const fitted = fitImageInRect(
          prepared.width,
          prepared.height,
          cellWidth - inset * 2,
          cellHeight - inset * 2
        );
        pdf.addImage(
          prepared.bytes,
          'JPEG',
          cellX + inset + fitted.x,
          margin + inset + fitted.y,
          fitted.width,
          fitted.height,
          undefined,
          'FAST'
        );
      }

      message(`Creating PDF ${index + 1} of ${completed.length}...`);
      await new Promise((resolve) => setTimeout(resolve, 0));
    }

    const filename = layout === 'slideshow'
      ? 'backdrop-studio-slideshow.pdf'
      : 'backdrop-studio-3-per-page.pdf';
    const pdfBlob = pdf.output('blob');
    if (!pdfBlob || pdfBlob.size === 0) {
      throw new Error('The PDF was created but contained no data.');
    }
    const pdfUrl = URL.createObjectURL(pdfBlob);
    const link = document.createElement('a');
    link.href = pdfUrl;
    link.download = filename;
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(pdfUrl), 60000);
    message(`PDF exported: ${filename}`);
  } catch (error) {
    message(`Could not create the PDF: ${error.message}`, true);
  } finally {
    setBusy(false);
  }
}

function setupDropzone(element, handler) {
  for (const eventName of ['dragenter', 'dragover']) element.addEventListener(eventName, (event) => {
    event.preventDefault();
    if (!busy) element.classList.add('dragging');
  });
  for (const eventName of ['dragleave', 'drop']) element.addEventListener(eventName, (event) => {
    event.preventDefault();
    element.classList.remove('dragging');
  });
  element.addEventListener('drop', (event) => {
    if (!busy) Promise.resolve(handler(event.dataTransfer.files)).catch((error) => message(error.message, true));
  });
}

photoInput.addEventListener('change', async () => {
  await addPhotos(photoInput.files);
  photoInput.value = '';
});
backgroundInput.addEventListener('change', async () => {
  await setBackground(backgroundInput.files[0]);
  backgroundInput.value = '';
});
setupDropzone($('#photo-drop'), addPhotos);
setupDropzone($('#background-drop'), (files) => setBackground(files[0]));
$('#clear-photos').addEventListener('click', () => {
  photos.forEach((photo) => URL.revokeObjectURL(photo.originalUrl));
  photos = [];
  selected = 0;
  keyPicking = false;
  closeSlideshow();
  clearSlideshowCompositeCache();
  pickKeyButton.classList.remove('active');
  keySwatch.style.background = 'transparent';
  message('');
  updateControls();
  renderThumbnails();
  renderPreview().catch((error) => message(error.message, true));
});
fitSelect.addEventListener('change', () => {
  clearSlideshowCompositeCache();
  renderPreview().catch((error) => message(`Could not render preview: ${error.message}`, true));
});
edgeCleanupSelect.addEventListener('change', () => {
  for (const photo of photos) if (photo.cutout) photo.cleanedCutouts = null;
  clearSlideshowCompositeCache();
  renderPreview().catch((error) => message(`Could not render preview: ${error.message}`, true));
});
pdfLayoutSelect.addEventListener('change', updateControls);
pickKeyButton.addEventListener('click', () => {
  if (!photos[selected]) return;
  keyPicking = !keyPicking;
  pickKeyButton.classList.toggle('active', keyPicking);
  if (keyPicking) message('Click the backdrop color in the original photo.');
  else message('');
  renderPreview().catch((error) => message(`Could not render preview: ${error.message}`, true));
});
$('#preview-image').addEventListener('click', async (event) => {
  if (!keyPicking) return;
  const photo = photos[selected];
  if (!photo) return;
  const image = event.currentTarget;
  if (!image.naturalWidth || !image.naturalHeight) return;
  const rect = image.getBoundingClientRect();
  const x = Math.max(0, Math.min(image.naturalWidth - 1, Math.round((event.clientX - rect.left) / rect.width * image.naturalWidth)));
  const y = Math.max(0, Math.min(image.naturalHeight - 1, Math.round((event.clientY - rect.top) / rect.height * image.naturalHeight)));
  let bitmap = null;
  try {
    bitmap = await createImageBitmap(photo.file);
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    if (!context) throw new Error('Canvas is not available.');
    context.drawImage(bitmap, 0, 0);
    const imageX = Math.round(x * bitmap.width / image.naturalWidth);
    const imageY = Math.round(y * bitmap.height / image.naturalHeight);
    const data = context.getImageData(imageX, imageY, 1, 1).data;
    photo.manualKey = [data[0], data[1], data[2]];
    photo.cleanedCutouts = null;
    clearSlideshowCompositeCache();
    keyPicking = false;
    pickKeyButton.classList.remove('active');
    keySwatch.style.background = `rgb(${data[0]} ${data[1]} ${data[2]})`;
    message(`Backdrop color selected: RGB ${data[0]}, ${data[1]}, ${data[2]}`);
    await renderPreview();
  } catch (error) {
    message(`Could not sample the backdrop color: ${error.message}`, true);
  } finally {
    if (bitmap) bitmap.close();
  }
});
processButton.addEventListener('click', processPhotos);
downloadButton.addEventListener('click', downloadAll);
exportPdfButton.addEventListener('click', exportPdf);
openSlideshowButton.addEventListener('click', openSlideshow);
slideshowClose.addEventListener('click', closeSlideshow);
slideshowPrev.addEventListener('click', () => {
  if (slideshowIndex > 0) {
    slideshowIndex--;
    updateSlideshow().catch((error) => {
      slideshowStatus.textContent = `Could not preview photo: ${error.message}`;
    });
  }
});
slideshowNext.addEventListener('click', () => {
  const processed = getProcessedPhotos();
  if (slideshowIndex < processed.length - 1) {
    slideshowIndex++;
    updateSlideshow().catch((error) => {
      slideshowStatus.textContent = `Could not preview photo: ${error.message}`;
    });
  }
});
slideshowRedo.addEventListener('click', redoCurrentPhoto);
slideshowRedoAll.addEventListener('click', redoAllPhotos);
slideshowRedoSelected.addEventListener('click', redoSelectedPhotos);
slideshowModal.addEventListener('click', (event) => {
  if (event.target === slideshowModal) closeSlideshow();
});
document.addEventListener('keydown', (event) => {
  if (slideshowModal.hidden) return;
  if (event.key === 'Escape') closeSlideshow();
  if (event.key === 'ArrowLeft' && slideshowIndex > 0) {
    slideshowIndex--;
    updateSlideshow().catch((error) => {
      slideshowStatus.textContent = `Could not preview photo: ${error.message}`;
    });
  }
  if (event.key === 'ArrowRight') {
    const processed = getProcessedPhotos();
    if (slideshowIndex < processed.length - 1) {
      slideshowIndex++;
      updateSlideshow().catch((error) => {
        slideshowStatus.textContent = `Could not preview photo: ${error.message}`;
      });
    }
  }
});
updateControls();
