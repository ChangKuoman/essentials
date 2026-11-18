// MP3 Modal
const modal = document.getElementById('urlModal');
const mp3Button = document.getElementById('mp3-button');
const closeBtn = document.querySelector('.close');
const youtubeUrl = document.getElementById('youtubeUrl');
const downloadBtn = document.getElementById('downloadBtn');
const cancelBtn = document.getElementById('cancelBtn');
const loading = document.getElementById('loading');

// MP4 Modal
const modalMp4 = document.getElementById('urlModalMp4');
const mp4Button = document.getElementById('mp4-button');
const closeBtnMp4 = document.querySelector('[data-modal="mp4"]');
const youtubeUrlMp4 = document.getElementById('youtubeUrlMp4');
const downloadBtnMp4 = document.getElementById('downloadBtnMp4');
const cancelBtnMp4 = document.getElementById('cancelBtnMp4');
const loadingMp4 = document.getElementById('loadingMp4');

// MP3: Open modal when button is clicked
mp3Button.addEventListener('click', function() {
    modal.style.display = 'block';
    youtubeUrl.focus();
    youtubeUrl.value = '';
    loading.style.display = 'none';
});

// MP3: Close modal when X is clicked
closeBtn.addEventListener('click', function() {
    modal.style.display = 'none';
});

// MP3: Close modal when Cancel button is clicked
cancelBtn.addEventListener('click', function() {
    modal.style.display = 'none';
});

// MP4: Open modal when button is clicked
mp4Button.addEventListener('click', function() {
    modalMp4.style.display = 'block';
    youtubeUrlMp4.focus();
    youtubeUrlMp4.value = '';
    loadingMp4.style.display = 'none';
});

// MP4: Close modal when X is clicked
closeBtnMp4.addEventListener('click', function() {
    modalMp4.style.display = 'none';
});

// MP4: Close modal when Cancel button is clicked
cancelBtnMp4.addEventListener('click', function() {
    modalMp4.style.display = 'none';
});

// Close modal when clicking outside of it
window.addEventListener('click', function(event) {
    if (event.target === modal) {
        modal.style.display = 'none';
    }
    if (event.target === modalMp4) {
        modalMp4.style.display = 'none';
    }
    // hide QR modal if present
    const modalQr = document.getElementById('urlModalQr');
    if (modalQr && event.target === modalQr) modalQr.style.display = 'none';
    const modalQrLogo = document.getElementById('urlModalQrLogo');
    if (modalQrLogo && event.target === modalQrLogo) modalQrLogo.style.display = 'none';
    const modalMerge = document.getElementById('urlModalMergePdf');
    if (modalMerge && event.target === modalMerge) modalMerge.style.display = 'none';
    const modalImages = document.getElementById('urlModalImagesPdf');
    if (modalImages && event.target === modalImages) modalImages.style.display = 'none';
    const modalGrid = document.getElementById('urlModalGridPdf');
    if (modalGrid && event.target === modalGrid) modalGrid.style.display = 'none';
    const modalGrid2 = document.getElementById('urlModalGrid2Pdf');
    if (modalGrid2 && event.target === modalGrid2) modalGrid2.style.display = 'none';
    // the 2-up and 4-up modals handle their own outside-click in createNupPagesTool
    const modalSelectPages = document.getElementById('urlModalSelectPages');
    if (modalSelectPages && event.target === modalSelectPages) modalSelectPages.style.display = 'none';
    const modalReadQr = document.getElementById('urlModalReadQr');
    if (modalReadQr && event.target === modalReadQr) modalReadQr.style.display = 'none';
});

// MP3: Handle download
downloadBtn.addEventListener('click', async function() {
    const url = youtubeUrl.value.trim();
    
    if (!url) {
        alert('Please enter a YouTube URL');
        return;
    }

    loading.style.display = 'block';
    downloadBtn.disabled = true;

    try {
        const response = await fetch('/download-mp3', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ url: url })
        });

        const data = await response.json();

        if (response.ok) {
            alert('✓ Download completed! Check your downloads/mp3 folder.');
            modal.style.display = 'none';
        } else {
            alert('Error: ' + (data.error || 'Download failed'));
        }
    } catch (error) {
        alert('Error: ' + error.message);
    } finally {
        loading.style.display = 'none';
        downloadBtn.disabled = false;
    }
});

// MP4: Handle download
downloadBtnMp4.addEventListener('click', async function() {
    const url = youtubeUrlMp4.value.trim();
    
    if (!url) {
        alert('Please enter a YouTube URL');
        return;
    }

    loadingMp4.style.display = 'block';
    downloadBtnMp4.disabled = true;

    try {
        const response = await fetch('/download-mp4', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ url: url })
        });

        const data = await response.json();

        if (response.ok) {
            alert('✓ Download completed! Check your downloads/mp4 folder.');
            modalMp4.style.display = 'none';
        } else {
            alert('Error: ' + (data.error || 'Download failed'));
        }
    } catch (error) {
        alert('Error: ' + error.message);
    } finally {
        loadingMp4.style.display = 'none';
        downloadBtnMp4.disabled = false;
    }
});

// MP3: Allow Enter key to trigger download
youtubeUrl.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        downloadBtn.click();
    }
});

// MP4: Allow Enter key to trigger download
youtubeUrlMp4.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') {
        downloadBtnMp4.click();
    }
});

// QR Modal
const qrButton = document.getElementById('qr-button');
const modalQr = document.getElementById('urlModalQr');
const closeQr = document.querySelector('[data-modal="qr"]');
const qrText = document.getElementById('qrText');
const generateQrBtn = document.getElementById('generateQrBtn');
const cancelQrBtn = document.getElementById('cancelQrBtn');
const loadingQr = document.getElementById('loadingQr');

qrButton.addEventListener('click', function() {
    modalQr.style.display = 'block';
    qrText.value = '';
    qrText.focus();
    loadingQr.style.display = 'none';
});

closeQr.addEventListener('click', function() {
    modalQr.style.display = 'none';
});

cancelQrBtn.addEventListener('click', function() {
    modalQr.style.display = 'none';
});

generateQrBtn.addEventListener('click', async function() {
    const text = qrText.value.trim();
    if (!text) {
        alert('Please enter text or URL for the QR code');
        return;
    }

    loadingQr.style.display = 'block';
    generateQrBtn.disabled = true;

    try {
        const response = await fetch('/generate-qr', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ text: text })
        });

        const data = await response.json();
        if (response.ok) {
            alert('✓ QR generated and saved to ' + (data.path || ('downloads/qr/' + data.filename)));
            modalQr.style.display = 'none';
        } else {
            alert('Error: ' + (data.error || 'QR generation failed'));
        }
    } catch (err) {
        alert('Error: ' + err.message);
    } finally {
        loadingQr.style.display = 'none';
        generateQrBtn.disabled = false;
    }
});

qrText.addEventListener('keypress', function(e) {
    if (e.key === 'Enter') generateQrBtn.click();
});

// QR with logo modal handlers
const qrLogoButton = document.getElementById('qr-logo-button');
const modalQrLogo = document.getElementById('urlModalQrLogo');
const closeQrLogo = document.querySelector('[data-modal="qrlogo"]');
const qrLogoText = document.getElementById('qrLogoText');
const qrLogoFile = document.getElementById('qrLogoFile');
const generateQrLogoBtn = document.getElementById('generateQrLogoBtn');
const cancelQrLogoBtn = document.getElementById('cancelQrLogoBtn');
const loadingQrLogo = document.getElementById('loadingQrLogo');

qrLogoButton.addEventListener('click', function() {
    modalQrLogo.style.display = 'block';
    qrLogoText.value = '';
    qrLogoFile.value = null;
    qrLogoText.focus();
    loadingQrLogo.style.display = 'none';
});

closeQrLogo.addEventListener('click', function() {
    modalQrLogo.style.display = 'none';
});

cancelQrLogoBtn.addEventListener('click', function() {
    modalQrLogo.style.display = 'none';
});

generateQrLogoBtn.addEventListener('click', async function() {
    const text = qrLogoText.value.trim();
    const file = qrLogoFile.files[0];
    if (!text) { alert('Please enter text/URL'); return; }
    if (!file) { alert('Please choose a logo image'); return; }

    loadingQrLogo.style.display = 'block';
    generateQrLogoBtn.disabled = true;

    try {
        const form = new FormData();
        form.append('text', text);
        form.append('logo', file);

        const response = await fetch('/generate-qr-logo', { method: 'POST', body: form });
        const data = await response.json();
        if (response.ok) {
            alert('✓ QR with logo saved to ' + (data.path || ('downloads/qr/' + data.filename)));
            modalQrLogo.style.display = 'none';
        } else {
            alert('Error: ' + (data.error || 'Generation failed'));
        }
    } catch (err) {
        alert('Error: ' + err.message);
    } finally {
        loadingQrLogo.style.display = 'none';
        generateQrLogoBtn.disabled = false;
    }
});

qrLogoText.addEventListener('keypress', function(e) { if (e.key === 'Enter') generateQrLogoBtn.click(); });

// Video to GIF UI
const videoGifButton = document.getElementById('video-gif-button');
const modalVideoGif = document.getElementById('urlModalVideoGif');
const closeVideoGif = document.querySelector('[data-modal="videogif"]');
const videoGifInput = document.getElementById('videoGifInput');
const videoGifControls = document.getElementById('videoGifControls');
const videoGifMeta = document.getElementById('videoGifMeta');
const videoGifStart = document.getElementById('videoGifStart');
const videoGifDuration = document.getElementById('videoGifDuration');
const videoGifFps = document.getElementById('videoGifFps');
const videoGifWidth = document.getElementById('videoGifWidth');
const videoGifEstimate = document.getElementById('videoGifEstimate');
const videoGifResult = document.getElementById('videoGifResult');
const loadingVideoInfo = document.getElementById('loadingVideoInfo');
const loadingVideoGif = document.getElementById('loadingVideoGif');
const generateVideoGifBtn = document.getElementById('generateVideoGifBtn');
const cancelVideoGifBtn = document.getElementById('cancelVideoGifBtn');

let videoGifFile = null;
let videoGifInfo = null;
let videoGifMaxSeconds = 120;

function formatBytes(n) {
    if (n < 1024) return n + ' B';
    if (n < 1024 * 1024) return (n / 1024).toFixed(1) + ' KB';
    return (n / (1024 * 1024)).toFixed(1) + ' MB';
}

// rough warning about how heavy the GIF will be, since that is the main trap
function updateVideoGifEstimate() {
    if (!videoGifInfo) {
        videoGifEstimate.textContent = '';
        return;
    }
    const dur = parseFloat(videoGifDuration.value) || 0;
    const fps = parseInt(videoGifFps.value, 10) || 0;
    const w = parseInt(videoGifWidth.value, 10) || 0;
    const frames = Math.round(dur * fps);
    const h = videoGifInfo.width
        ? Math.round(w * videoGifInfo.height / videoGifInfo.width)
        : 0;

    let text = frames + ' frames at ' + w + (h ? '×' + h : '') + ' px';
    let warn = '';
    if (dur > videoGifMaxSeconds) {
        warn = ' - longer than the ' + videoGifMaxSeconds + 's limit';
    } else if (frames > 600) {
        warn = ' - that is a lot of frames, expect a big file and a slow convert';
    }
    videoGifEstimate.textContent = text + warn;
    videoGifEstimate.style.color = warn ? '#b26a00' : '#666';
}

function resetVideoGif() {
    videoGifFile = null;
    videoGifInfo = null;
    videoGifControls.style.display = 'none';
    videoGifResult.innerHTML = '';
    videoGifMeta.textContent = '';
    videoGifEstimate.textContent = '';
    loadingVideoInfo.style.display = 'none';
    loadingVideoGif.style.display = 'none';
}

[videoGifStart, videoGifDuration, videoGifFps, videoGifWidth].forEach((el) => {
    el.addEventListener('input', updateVideoGifEstimate);
});

videoGifInput.addEventListener('change', async (e) => {
    const file = e.target.files[0] || null;
    resetVideoGif();
    videoGifFile = file;
    if (!file) return;

    loadingVideoInfo.style.display = 'block';
    try {
        const form = new FormData();
        form.append('video', file);
        const resp = await fetch('/video-info', { method: 'POST', body: form });
        const data = await resp.json();
        // ignore the answer if a different file was picked meanwhile
        if (videoGifFile !== file) return;
        if (!resp.ok || !data.success) {
            videoGifResult.innerHTML = '';
            const p = document.createElement('p');
            p.textContent = 'Error: ' + (data.error || 'could not read that video');
            p.style.cssText = 'font-size:13px;margin:0;color:#f44336;';
            videoGifResult.appendChild(p);
            return;
        }

        videoGifInfo = data.info;
        videoGifMaxSeconds = data.max_seconds || 120;

        videoGifMeta.textContent = 'Source: ' + videoGifInfo.width + '×'
            + videoGifInfo.height + ', ' + videoGifInfo.duration + 's, '
            + videoGifInfo.fps + ' fps';

        // prefill the whole clip, capped at the server's limit so the default is
        // always something that will actually convert
        videoGifStart.value = 0;
        videoGifStart.max = Math.max(0, videoGifInfo.duration - 0.1);
        videoGifDuration.value = Math.min(videoGifInfo.duration, videoGifMaxSeconds);
        videoGifDuration.max = videoGifMaxSeconds;
        // never upscale past the source width by default
        videoGifWidth.value = Math.min(480, videoGifInfo.width || 480);
        videoGifControls.style.display = 'block';
        updateVideoGifEstimate();
    } catch (err) {
        videoGifResult.textContent = 'Error: ' + err.message;
    } finally {
        if (videoGifFile === file) loadingVideoInfo.style.display = 'none';
    }
});

videoGifButton.addEventListener('click', () => {
    modalVideoGif.style.display = 'block';
    videoGifInput.value = null;
    resetVideoGif();
});

closeVideoGif.addEventListener('click', () => modalVideoGif.style.display = 'none');
cancelVideoGifBtn.addEventListener('click', () => modalVideoGif.style.display = 'none');
window.addEventListener('click', (event) => {
    if (event.target === modalVideoGif) modalVideoGif.style.display = 'none';
});

generateVideoGifBtn.addEventListener('click', async () => {
    if (!videoGifFile) {
        alert('Please choose a video file');
        return;
    }
    const dur = parseFloat(videoGifDuration.value);
    if (!dur || dur <= 0) {
        alert('Enter a clip length greater than zero');
        return;
    }
    if (dur > videoGifMaxSeconds) {
        alert('Clip length is capped at ' + videoGifMaxSeconds + ' seconds');
        return;
    }

    videoGifResult.innerHTML = '';
    loadingVideoGif.style.display = 'block';
    generateVideoGifBtn.disabled = true;
    try {
        const form = new FormData();
        form.append('video', videoGifFile);
        form.append('start', videoGifStart.value || '0');
        form.append('duration', String(dur));
        form.append('fps', videoGifFps.value || '12');
        form.append('width', videoGifWidth.value || '480');

        const resp = await fetch('/video-to-gif', { method: 'POST', body: form });
        const data = await resp.json();
        if (!resp.ok || !data.success) {
            const p = document.createElement('p');
            p.textContent = 'Error: ' + (data.error || 'conversion failed');
            p.style.cssText = 'font-size:13px;margin:0;color:#f44336;';
            videoGifResult.appendChild(p);
            return;
        }

        const heading = document.createElement('p');
        heading.textContent = 'Saved to ' + data.path + ' (' + formatBytes(data.size_bytes) + ')';
        heading.style.cssText = 'font-size:13px;font-weight:bold;margin:0 0 6px;';
        videoGifResult.appendChild(heading);

        const img = document.createElement('img');
        // cache-bust so regenerating in the same minute still shows the new GIF
        img.src = data.preview_url + '?t=' + Date.now();
        img.alt = 'Generated GIF';
        img.style.cssText = 'max-width:100%;border:1px solid #ddd;border-radius:4px;display:block;';
        videoGifResult.appendChild(img);
    } catch (err) {
        videoGifResult.textContent = 'Error: ' + err.message;
    } finally {
        loadingVideoGif.style.display = 'none';
        generateVideoGifBtn.disabled = false;
    }
});

// Read QR code UI
const readQrButton = document.getElementById('read-qr-button');
const modalReadQr = document.getElementById('urlModalReadQr');
const closeReadQr = document.querySelector('[data-modal="readqr"]');
const readQrInput = document.getElementById('readQrInput');
const readQrDrop = document.getElementById('readQrDrop');
const readQrPreviewWrap = document.getElementById('readQrPreviewWrap');
const readQrPreview = document.getElementById('readQrPreview');
const readQrResults = document.getElementById('readQrResults');
const loadingReadQr = document.getElementById('loadingReadQr');
const cancelReadQrBtn = document.getElementById('cancelReadQrBtn');

// revoked when replaced so previews don't leak blob URLs
let readQrPreviewUrl = null;

function readQrSetMessage(text, colour) {
    readQrResults.innerHTML = '';
    const p = document.createElement('p');
    p.textContent = text;
    p.style.fontSize = '13px';
    p.style.margin = '0';
    p.style.color = colour || '#666';
    readQrResults.appendChild(p);
}

async function copyTextToClipboard(text) {
    // navigator.clipboard needs a secure context; localhost counts, but fall
    // back to a hidden textarea if it is unavailable or blocked
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return true;
        }
    } catch (err) {
        /* fall through to the legacy path */
    }
    try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        const ok = document.execCommand('copy');
        document.body.removeChild(ta);
        return ok;
    } catch (err) {
        return false;
    }
}

function renderReadQrResults(results) {
    readQrResults.innerHTML = '';

    if (!results || results.length === 0) {
        readQrSetMessage('No QR code found in that image. Try a sharper or less cropped picture.', '#f44336');
        return;
    }

    const heading = document.createElement('p');
    heading.textContent = results.length === 1
        ? 'Found 1 code:'
        : 'Found ' + results.length + ' codes:';
    heading.style.fontSize = '13px';
    heading.style.fontWeight = 'bold';
    heading.style.margin = '0 0 6px';
    readQrResults.appendChild(heading);

    results.forEach((res) => {
        const box = document.createElement('div');
        box.style.marginBottom = '10px';

        const value = document.createElement('div');
        value.className = 'qr-value';
        value.textContent = res.text;
        box.appendChild(value);

        const row = document.createElement('div');
        row.style.display = 'flex';
        row.style.alignItems = 'center';
        row.style.gap = '8px';
        row.style.marginTop = '4px';
        row.style.flexWrap = 'wrap';

        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'mini';
        copyBtn.textContent = 'Copy';
        copyBtn.addEventListener('click', async () => {
            const ok = await copyTextToClipboard(res.text);
            if (ok) {
                copyBtn.textContent = 'Copied';
            } else {
                // browser refused the clipboard; select the value so Ctrl+C works
                copyBtn.textContent = 'Press Ctrl+C';
                try {
                    const range = document.createRange();
                    range.selectNodeContents(value);
                    const sel = window.getSelection();
                    sel.removeAllRanges();
                    sel.addRange(range);
                } catch (err) {
                    /* nothing else to try; the value is on screen to copy by hand */
                }
            }
            setTimeout(() => { copyBtn.textContent = 'Copy'; }, 2000);
        });
        row.appendChild(copyBtn);

        // offer to open it when the payload is a link
        if (/^https?:\/\//i.test(res.text.trim())) {
            const open = document.createElement('a');
            open.href = res.text.trim();
            open.target = '_blank';
            open.rel = 'noopener noreferrer';
            open.textContent = 'Open link';
            open.style.fontSize = '12px';
            row.appendChild(open);
        }

        const meta = document.createElement('span');
        meta.textContent = (res.format || 'unknown') + ' · ' + res.text.length + ' chars';
        meta.style.fontSize = '11px';
        meta.style.color = '#999';
        row.appendChild(meta);

        box.appendChild(row);
        readQrResults.appendChild(box);
    });
}

async function readQrFromBlob(blob) {
    if (!blob) return;
    if (blob.type && !blob.type.startsWith('image/')) {
        readQrSetMessage('That is not an image file.', '#f44336');
        return;
    }

    // show what we are reading
    if (readQrPreviewUrl) URL.revokeObjectURL(readQrPreviewUrl);
    readQrPreviewUrl = URL.createObjectURL(blob);
    readQrPreview.src = readQrPreviewUrl;
    readQrPreviewWrap.style.display = 'block';

    readQrResults.innerHTML = '';
    loadingReadQr.style.display = 'block';
    try {
        const form = new FormData();
        form.append('image', blob, blob.name || 'pasted.png');
        const resp = await fetch('/read-qr', { method: 'POST', body: form });
        const data = await resp.json();
        if (!resp.ok || !data.success) {
            readQrSetMessage('Error: ' + (data.error || 'could not read that image'), '#f44336');
            return;
        }
        renderReadQrResults(data.results);
    } catch (err) {
        readQrSetMessage('Error: ' + err.message, '#f44336');
    } finally {
        loadingReadQr.style.display = 'none';
    }
}

readQrButton.addEventListener('click', function() {
    modalReadQr.style.display = 'block';
    readQrInput.value = null;
    readQrResults.innerHTML = '';
    readQrPreviewWrap.style.display = 'none';
    loadingReadQr.style.display = 'none';
    if (readQrPreviewUrl) {
        URL.revokeObjectURL(readQrPreviewUrl);
        readQrPreviewUrl = null;
    }
});

closeReadQr.addEventListener('click', () => modalReadQr.style.display = 'none');
cancelReadQrBtn.addEventListener('click', () => modalReadQr.style.display = 'none');

readQrInput.addEventListener('change', (e) => {
    readQrFromBlob(e.target.files[0] || null);
});

// paste an image straight from the clipboard while the modal is open
document.addEventListener('paste', (e) => {
    if (modalReadQr.style.display !== 'block') return;
    const items = (e.clipboardData && e.clipboardData.items) || [];
    for (let i = 0; i < items.length; i++) {
        if (items[i].kind === 'file' && items[i].type.startsWith('image/')) {
            const blob = items[i].getAsFile();
            if (blob) {
                e.preventDefault();
                readQrFromBlob(blob);
                return;
            }
        }
    }
    readQrSetMessage('No image found on the clipboard. Copy an image first, then paste.', '#f44336');
});

['dragenter', 'dragover'].forEach((evt) => {
    readQrDrop.addEventListener(evt, (e) => {
        e.preventDefault();
        readQrDrop.style.borderColor = '#4CAF50';
        readQrDrop.style.color = '#4CAF50';
    });
});

['dragleave', 'drop'].forEach((evt) => {
    readQrDrop.addEventListener(evt, (e) => {
        e.preventDefault();
        readQrDrop.style.borderColor = '#ccc';
        readQrDrop.style.color = '#888';
    });
});

readQrDrop.addEventListener('drop', (e) => {
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) readQrFromBlob(file);
});

// Merge PDFs UI
const mergeButton = document.getElementById('merge-pdf-button');
const modalMerge = document.getElementById('urlModalMergePdf');
const closeMerge = document.querySelector('[data-modal="mergepdf"]');
const mergeFilesInput = document.getElementById('mergeFilesInput');
const fileList = document.getElementById('fileList');
const generateMergeBtn = document.getElementById('generateMergeBtn');
const cancelMergeBtn = document.getElementById('cancelMergeBtn');
const loadingMerge = document.getElementById('loadingMerge');

let filesArray = [];

function renderFileList() {
    fileList.innerHTML = '';
    filesArray.forEach((f, idx) => {
        const li = document.createElement('li');
        li.draggable = true;
        li.dataset.index = idx;
        li.style.padding = '6px 8px';
        li.style.border = '1px solid #eee';
        li.style.marginBottom = '6px';
        li.style.background = '#fff';
        li.textContent = f.name;

        li.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', idx);
        });

        li.addEventListener('dragover', (e) => {
            e.preventDefault();
            li.style.border = '1px dashed #aaa';
        });

        li.addEventListener('dragleave', (e) => {
            li.style.border = '1px solid #eee';
        });

        li.addEventListener('drop', (e) => {
            e.preventDefault();
            const from = parseInt(e.dataTransfer.getData('text/plain'), 10);
            const to = parseInt(li.dataset.index, 10);
            if (!isNaN(from) && !isNaN(to) && from !== to) {
                const item = filesArray.splice(from, 1)[0];
                filesArray.splice(to, 0, item);
                renderFileList();
            }
        });

        fileList.appendChild(li);
    });
}

mergeFilesInput.addEventListener('change', (e) => {
    filesArray = Array.from(e.target.files);
    renderFileList();
});

mergeButton.addEventListener('click', () => {
    modalMerge.style.display = 'block';
    filesArray = [];
    renderFileList();
    mergeFilesInput.value = null;
    loadingMerge.style.display = 'none';
});

closeMerge.addEventListener('click', () => modalMerge.style.display = 'none');
cancelMergeBtn.addEventListener('click', () => modalMerge.style.display = 'none');

generateMergeBtn.addEventListener('click', async () => {
    if (filesArray.length === 0) { alert('Please choose PDF files'); return; }
    loadingMerge.style.display = 'block';
    generateMergeBtn.disabled = true;
    try {
        const form = new FormData();
        // append files in current order
        filesArray.forEach((f) => form.append('files', f));

        const resp = await fetch('/merge-pdf', { method: 'POST', body: form });
        if (!resp.ok) {
            const err = await resp.json();
            alert('Error: ' + (err.error || 'Merge failed'));
            return;
        }

        const data = await resp.json();
        if (data && data.success) {
            alert('✓ Merged PDF saved to: ' + (data.path || ('downloads/pdf/' + data.filename)));
            modalMerge.style.display = 'none';
        } else {
            alert('Error: merge failed');
        }
    } catch (err) {
        alert('Error: ' + err.message);
    } finally {
        loadingMerge.style.display = 'none';
        generateMergeBtn.disabled = false;
    }
});

// Images to PDF UI
const imagesButton = document.getElementById('images-to-pdf-button');
const modalImages = document.getElementById('urlModalImagesPdf');
const closeImages = document.querySelector('[data-modal="imagespdf"]');
const imagesInput = document.getElementById('imagesInput');
const imagesFileList = document.getElementById('imagesFileList');
const generateImagesPdfBtn = document.getElementById('generateImagesPdfBtn');
const cancelImagesBtn = document.getElementById('cancelImagesBtn');
const loadingImages = document.getElementById('loadingImages');

let imagesArray = [];

function renderImagesList() {
    imagesFileList.innerHTML = '';
    imagesArray.forEach((f, idx) => {
        const li = document.createElement('li');
        li.draggable = true;
        li.dataset.index = idx;
        li.style.padding = '6px 8px';
        li.style.border = '1px solid #eee';
        li.style.marginBottom = '6px';
        li.style.background = '#fff';
        li.textContent = f.name;

        li.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/plain', idx); });
        li.addEventListener('dragover', (e) => { e.preventDefault(); li.style.border = '1px dashed #aaa'; });
        li.addEventListener('dragleave', (e) => { li.style.border = '1px solid #eee'; });
        li.addEventListener('drop', (e) => {
            e.preventDefault();
            const from = parseInt(e.dataTransfer.getData('text/plain'), 10);
            const to = parseInt(li.dataset.index, 10);
            if (!isNaN(from) && !isNaN(to) && from !== to) {
                const item = imagesArray.splice(from, 1)[0];
                imagesArray.splice(to, 0, item);
                renderImagesList();
            }
        });

        imagesFileList.appendChild(li);
    });
}

imagesInput.addEventListener('change', (e) => { imagesArray = Array.from(e.target.files); renderImagesList(); });

imagesButton.addEventListener('click', () => { modalImages.style.display = 'block'; imagesArray = []; renderImagesList(); imagesInput.value = null; loadingImages.style.display = 'none'; });
closeImages.addEventListener('click', () => modalImages.style.display = 'none');
cancelImagesBtn.addEventListener('click', () => modalImages.style.display = 'none');

generateImagesPdfBtn.addEventListener('click', async () => {
    if (imagesArray.length === 0) { alert('Please choose image files'); return; }
    loadingImages.style.display = 'block';
    generateImagesPdfBtn.disabled = true;
    try {
        const form = new FormData();
        imagesArray.forEach((f) => form.append('images', f));
        const resp = await fetch('/images-to-pdf', { method: 'POST', body: form });
        if (!resp.ok) {
            const err = await resp.json();
            alert('Error: ' + (err.error || 'Conversion failed'));
            return;
        }
        const data = await resp.json();
        if (data && data.success) {
            alert('✓ Images PDF saved to: ' + (data.path || ('downloads/pdf/' + data.filename)));
            modalImages.style.display = 'none';
        } else {
            alert('Error: conversion failed');
        }
    } catch (err) {
        alert('Error: ' + err.message);
    } finally {
        loadingImages.style.display = 'none';
        generateImagesPdfBtn.disabled = false;
    }
});

// Grid PDF UI
const gridPdfButton = document.getElementById('grid-pdf-button');
const modalGridPdf = document.getElementById('urlModalGridPdf');
const closeGridPdf = document.querySelector('[data-modal="gridpdf"]');
const gridPdfInput = document.getElementById('gridPdfInput');
const generateGridPdfBtn = document.getElementById('generateGridPdfBtn');
const cancelGridPdfBtn = document.getElementById('cancelGridPdfBtn');
const loadingGridPdf = document.getElementById('loadingGridPdf');

let gridPdfFile = null;

// Grid PDF: Open modal when button is clicked
gridPdfButton.addEventListener('click', function() {
    modalGridPdf.style.display = 'block';
    gridPdfInput.value = '';
    gridPdfFile = null;
    loadingGridPdf.style.display = 'none';
});

// Grid PDF: Close modal when X is clicked
closeGridPdf.addEventListener('click', function() {
    modalGridPdf.style.display = 'none';
});

// Grid PDF: Close modal when Cancel button is clicked
cancelGridPdfBtn.addEventListener('click', function() {
    modalGridPdf.style.display = 'none';
});

// Grid PDF: Store file when input changes
gridPdfInput.addEventListener('change', (e) => {
    gridPdfFile = e.target.files[0] || null;
});

// Grid PDF: Generate and download
generateGridPdfBtn.addEventListener('click', async function() {
    if (!gridPdfFile) {
        alert('Please choose a PDF file');
        return;
    }
    
    loadingGridPdf.style.display = 'block';
    generateGridPdfBtn.disabled = true;
    try {
        const form = new FormData();
        form.append('file', gridPdfFile);
        const resp = await fetch('/grid-pdf', { method: 'POST', body: form });
        if (!resp.ok) {
            const err = await resp.json();
            alert('Error: ' + (err.error || 'Grid PDF generation failed'));
            return;
        }
        const data = await resp.json();
        if (data && data.success) {
            alert('OK - Grid PDF saved to: ' + (data.path || ('downloads/pdf/' + data.filename)));
            modalGridPdf.style.display = 'none';
        } else {
            alert('Error: generation failed');
        }
    } catch (err) {
        alert('Error: ' + err.message);
    } finally {
        loadingGridPdf.style.display = 'none';
        generateGridPdfBtn.disabled = false;
    }
});

// Grid2 PDF UI
const grid2PdfButton = document.getElementById('grid2-pdf-button');
const modalGrid2Pdf = document.getElementById('urlModalGrid2Pdf');
const closeGrid2Pdf = document.querySelector('[data-modal="grid2pdf"]');
const grid2PdfInput = document.getElementById('grid2PdfInput');
const generateGrid2PdfBtn = document.getElementById('generateGrid2PdfBtn');
const cancelGrid2PdfBtn = document.getElementById('cancelGrid2PdfBtn');
const loadingGrid2Pdf = document.getElementById('loadingGrid2Pdf');

let grid2PdfFile = null;

// Grid2 PDF: Open modal when button is clicked
grid2PdfButton.addEventListener('click', function() {
    modalGrid2Pdf.style.display = 'block';
    grid2PdfInput.value = '';
    grid2PdfFile = null;
    loadingGrid2Pdf.style.display = 'none';
});

// Grid2 PDF: Close modal when X is clicked
closeGrid2Pdf.addEventListener('click', function() {
    modalGrid2Pdf.style.display = 'none';
});

// Grid2 PDF: Close modal when Cancel button is clicked
cancelGrid2PdfBtn.addEventListener('click', function() {
    modalGrid2Pdf.style.display = 'none';
});

// Grid2 PDF: Store file when input changes
grid2PdfInput.addEventListener('change', (e) => {
    grid2PdfFile = e.target.files[0] || null;
});

// Grid2 PDF: Generate and save
generateGrid2PdfBtn.addEventListener('click', async function() {
    if (!grid2PdfFile) {
        alert('Please choose a PDF file');
        return;
    }
    
    loadingGrid2Pdf.style.display = 'block';
    generateGrid2PdfBtn.disabled = true;
    try {
        const form = new FormData();
        form.append('file', grid2PdfFile);
        const resp = await fetch('/grid2-pdf', { method: 'POST', body: form });
        if (!resp.ok) {
            const err = await resp.json();
            alert('Error: ' + (err.error || 'Grid2 PDF generation failed'));
            return;
        }
        const data = await resp.json();
        if (data && data.success) {
            alert('OK - Grid2 PDF saved to: ' + (data.path || ('downloads/pdf/' + data.filename)));
            modalGrid2Pdf.style.display = 'none';
        } else {
            alert('Error: generation failed');
        }
    } catch (err) {
        alert('Error: ' + err.message);
    } finally {
        loadingGrid2Pdf.style.display = 'none';
        generateGrid2PdfBtn.disabled = false;
    }
});

// N-up page-picker tools (2-up and 4-up share this entire UI: a reorderable file
// list with per-file settings, a clickable page preview for ignoring pages, and
// automatic landscape flagging). Only the endpoint, element ids and a couple of
// labels differ, so both are built from this one factory.
function createNupPagesTool(cfg) {
    const button = document.getElementById(cfg.buttonId);
    const modal = document.getElementById(cfg.modalId);
    if (!button || !modal) return;

    const closeBtn = document.querySelector('[data-modal="' + cfg.closeAttr + '"]');
    const input = document.getElementById(cfg.inputId);
    const fileList = document.getElementById(cfg.listId);
    const generateBtn = document.getElementById(cfg.generateId);
    const cancelBtn = document.getElementById(cfg.cancelId);
    const loading = document.getElementById(cfg.loadingId);
    const preview = document.getElementById(cfg.previewId);
    const previewName = document.getElementById(cfg.previewNameId);
    const thumbsEl = document.getElementById(cfg.thumbsId);
    const loadingPreview = document.getElementById(cfg.loadingPreviewId);
    const keepAllBtn = document.getElementById(cfg.keepAllId);
    const ignoreAllBtn = document.getElementById(cfg.ignoreAllId);

    // each item: { file, already2up, rotateLandscape, skipped: Set of 0-based page
    //              indices, thumbs: array|null, pageCount: number|null, landscapeCount: number|null }
    let items = [];
    // index of the file currently shown in the preview panel, or -1 for none
    let previewIdx = -1;

    function renderList() {
        fileList.innerHTML = '';
        items.forEach((item, idx) => {
            const li = document.createElement('li');
            li.draggable = true;
            li.dataset.index = idx;
            li.style.padding = '6px 8px';
            li.style.border = '1px solid #eee';
            li.style.marginBottom = '6px';
            li.style.background = '#fff';
            li.style.display = 'flex';
            li.style.alignItems = 'center';
            li.style.gap = '8px';
            // wrap instead of overflowing when the window is too narrow for one line
            li.style.flexWrap = 'wrap';

            const handle = document.createElement('span');
            handle.textContent = '☰';
            handle.style.color = '#999';
            handle.style.cursor = 'grab';
            handle.style.flex = '0 0 auto';

            const name = document.createElement('span');
            name.textContent = item.file.name;
            name.style.flex = '1 1 auto';
            // keep the name readable instead of letting the badges squeeze it away
            name.style.minWidth = '140px';
            name.style.overflow = 'hidden';
            name.style.textOverflow = 'ellipsis';
            name.style.whiteSpace = 'nowrap';
            name.style.cursor = 'pointer';
            name.style.textDecoration = 'underline';
            name.style.color = idx === previewIdx ? '#1a73e8' : '#333';
            name.title = item.file.name + ' - click to preview pages';
            name.addEventListener('click', () => showPreview(idx));

            // page count and how many of them are landscape, once known
            let meta = null;
            if (item.pageCount !== null) {
                meta = document.createElement('span');
                let text = item.pageCount + (item.pageCount === 1 ? ' page' : ' pages');
                if (item.landscapeCount > 0) text += ' · ' + item.landscapeCount + ' landscape';
                meta.textContent = text;
                meta.style.fontSize = '11px';
                meta.style.color = item.landscapeCount > 0 ? '#b26a00' : '#999';
                meta.style.whiteSpace = 'nowrap';
                meta.style.flex = '0 0 auto';
            }

            // ignored-page count, shown only when some pages are actually ignored
            let badge = null;
            if (item.skipped.size > 0) {
                badge = document.createElement('span');
                badge.textContent = item.skipped.size + ' ignored';
                badge.style.fontSize = '11px';
                badge.style.color = '#fff';
                badge.style.background = '#f44336';
                badge.style.borderRadius = '10px';
                badge.style.padding = '1px 7px';
                badge.style.whiteSpace = 'nowrap';
                badge.style.flex = '0 0 auto';
            }

            // rotation toggle, only meaningful for files that have landscape pages
            let rotLabel = null;
            if (item.landscapeCount > 0) {
                rotLabel = document.createElement('label');
                rotLabel.style.fontSize = '12px';
                rotLabel.style.whiteSpace = 'nowrap';
                rotLabel.style.cursor = 'pointer';
                rotLabel.style.flex = '0 0 auto';
                rotLabel.title = cfg.rotateHint;
                const rotCb = document.createElement('input');
                rotCb.type = 'checkbox';
                rotCb.checked = item.rotateLandscape;
                rotCb.addEventListener('change', () => { item.rotateLandscape = rotCb.checked; });
                rotLabel.appendChild(rotCb);
                rotLabel.appendChild(document.createTextNode(' rotate'));
            }

            const label = document.createElement('label');
            label.style.fontSize = '12px';
            label.style.whiteSpace = 'nowrap';
            label.style.cursor = 'pointer';
            label.style.flex = '0 0 auto';
            const cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.checked = item.already2up;
            cb.addEventListener('change', () => { item.already2up = cb.checked; });
            label.appendChild(cb);
            label.appendChild(document.createTextNode(' ' + cfg.alreadyLabel));

            // left to right: handle, name, meta, ignored badge, rotate, already laid out
            [handle, name, meta, badge, rotLabel, label].forEach((el) => {
                if (el) li.appendChild(el);
            });

            li.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', idx);
            });

            li.addEventListener('dragover', (e) => {
                e.preventDefault();
                li.style.border = '1px dashed #aaa';
            });

            li.addEventListener('dragleave', () => {
                li.style.border = '1px solid #eee';
            });

            li.addEventListener('drop', (e) => {
                e.preventDefault();
                const from = parseInt(e.dataTransfer.getData('text/plain'), 10);
                const to = parseInt(li.dataset.index, 10);
                if (!isNaN(from) && !isNaN(to) && from !== to) {
                    const previewed = items[previewIdx] || null;
                    const moved = items.splice(from, 1)[0];
                    items.splice(to, 0, moved);
                    // keep the preview pointed at the same file after reordering
                    if (previewed) previewIdx = items.indexOf(previewed);
                    renderList();
                }
            });

            fileList.appendChild(li);
        });
    }

    // draw the page thumbnails for the file being previewed
    function renderThumbs() {
        thumbsEl.innerHTML = '';
        const item = items[previewIdx];
        if (!item || !item.thumbs) return;

        item.thumbs.forEach((src, pageIdx) => {
            const ignored = item.skipped.has(pageIdx);

            const cell = document.createElement('div');
            cell.style.position = 'relative';
            cell.style.cursor = 'pointer';
            cell.style.padding = '2px';
            cell.style.borderRadius = '3px';
            cell.style.background = '#fff';
            cell.style.border = '2px solid ' + (ignored ? '#f44336' : '#ddd');
            cell.title = ignored ? 'Ignored - click to keep' : 'Click to ignore';

            const img = document.createElement('img');
            img.src = src;
            img.alt = 'Page ' + (pageIdx + 1);
            img.style.display = 'block';
            img.style.width = '112px';
            img.style.height = 'auto';
            img.style.opacity = ignored ? '0.3' : '1';

            const num = document.createElement('span');
            num.textContent = ignored ? '✕' : (pageIdx + 1);
            num.style.position = 'absolute';
            num.style.bottom = '4px';
            num.style.right = '4px';
            num.style.fontSize = '11px';
            num.style.lineHeight = '1';
            num.style.color = '#fff';
            num.style.background = ignored ? '#f44336' : 'rgba(0,0,0,0.6)';
            num.style.borderRadius = '3px';
            num.style.padding = '2px 5px';

            cell.appendChild(img);
            cell.appendChild(num);
            cell.addEventListener('click', () => {
                if (item.skipped.has(pageIdx)) {
                    item.skipped.delete(pageIdx);
                } else {
                    item.skipped.add(pageIdx);
                }
                renderThumbs();
                renderList();
            });

            thumbsEl.appendChild(cell);
        });
    }

    // open the preview panel for one file, fetching thumbnails once
    async function showPreview(idx) {
        const item = items[idx];
        if (!item) return;

        previewIdx = idx;
        preview.style.display = 'block';
        previewName.textContent = item.file.name;
        renderList();

        if (item.thumbs) {
            renderThumbs();
            return;
        }

        thumbsEl.innerHTML = '';
        loadingPreview.style.display = 'block';
        try {
            const form = new FormData();
            form.append('file', item.file);
            const resp = await fetch('/pdf-thumbnails', { method: 'POST', body: form });
            const data = await resp.json();
            if (!resp.ok || !data.success) {
                alert('Error: ' + (data.error || 'Could not preview this PDF'));
                preview.style.display = 'none';
                previewIdx = -1;
                renderList();
                return;
            }
            item.thumbs = data.thumbnails;
            // only draw if this file is still the one being previewed
            if (previewIdx === idx) renderThumbs();
        } catch (err) {
            alert('Error: ' + err.message);
        } finally {
            loadingPreview.style.display = 'none';
        }
    }

    // look up page counts and orientations so landscape readings are flagged in
    // the list without having to open each preview. Best effort - if it fails the
    // files still generate, landscape pages just get rotated by default.
    async function fetchInfo() {
        const mine = items;
        if (mine.length === 0) return;
        try {
            const form = new FormData();
            mine.forEach((item) => form.append('files', item.file));
            const resp = await fetch('/pdf-page-info', { method: 'POST', body: form });
            const data = await resp.json();
            // drop the result if the selection changed while we were waiting
            if (items !== mine) return;
            if (!resp.ok || !data.success) return;
            (data.info || []).forEach((info, i) => {
                if (!mine[i]) return;
                mine[i].pageCount = info.pages || 0;
                mine[i].landscapeCount = info.landscape_count || 0;
            });
            renderList();
        } catch (err) {
            /* identification is optional; leave the rows as they are */
        }
    }

    keepAllBtn.addEventListener('click', () => {
        const item = items[previewIdx];
        if (!item) return;
        item.skipped.clear();
        renderThumbs();
        renderList();
    });

    ignoreAllBtn.addEventListener('click', () => {
        const item = items[previewIdx];
        if (!item || !item.thumbs) return;
        item.thumbs.forEach((_, i) => item.skipped.add(i));
        renderThumbs();
        renderList();
    });

    input.addEventListener('change', (e) => {
        items = Array.from(e.target.files).map((f) => ({
            file: f,
            already2up: false,
            rotateLandscape: true,
            skipped: new Set(),
            thumbs: null,
            pageCount: null,
            landscapeCount: null,
        }));
        previewIdx = -1;
        preview.style.display = 'none';
        renderList();
        fetchInfo();
    });

    button.addEventListener('click', () => {
        modal.style.display = 'block';
        input.value = null;
        items = [];
        previewIdx = -1;
        preview.style.display = 'none';
        thumbsEl.innerHTML = '';
        renderList();
        loading.style.display = 'none';
        loadingPreview.style.display = 'none';
    });

    if (closeBtn) closeBtn.addEventListener('click', () => modal.style.display = 'none');
    cancelBtn.addEventListener('click', () => modal.style.display = 'none');
    window.addEventListener('click', (event) => {
        if (event.target === modal) modal.style.display = 'none';
    });

    generateBtn.addEventListener('click', async () => {
        if (items.length === 0) {
            alert('Please choose PDF files');
            return;
        }

        loading.style.display = 'block';
        generateBtn.disabled = true;
        try {
            const form = new FormData();
            // append files in current order, with every flag aligned to that order
            items.forEach((item) => form.append('files', item.file));
            form.append('already_2up', JSON.stringify(items.map((i) => i.already2up)));
            form.append('skip_pages', JSON.stringify(
                items.map((i) => Array.from(i.skipped).sort((a, b) => a - b))
            ));
            form.append('rotate_landscape', JSON.stringify(
                items.map((i) => i.rotateLandscape)
            ));

            const resp = await fetch(cfg.endpoint, { method: 'POST', body: form });
            if (!resp.ok) {
                const err = await resp.json();
                alert('Error: ' + (err.error || cfg.noun + ' PDF generation failed'));
                return;
            }
            const data = await resp.json();
            if (data && data.success) {
                alert('OK - ' + cfg.noun + ' PDF saved to: '
                    + (data.path || ('downloads/pdf/' + data.filename)));
                modal.style.display = 'none';
            } else {
                alert('Error: generation failed');
            }
        } catch (err) {
            alert('Error: ' + err.message);
        } finally {
            loading.style.display = 'none';
            generateBtn.disabled = false;
        }
    });
}

// 2-up: two pages side by side on a landscape Letter sheet
createNupPagesTool({
    buttonId: 'grid2-pages-pdf-button',
    modalId: 'urlModalGrid2PagesPdf',
    closeAttr: 'grid2pagespdf',
    inputId: 'grid2PagesPdfInput',
    listId: 'grid2PagesFileList',
    generateId: 'generateGrid2PagesPdfBtn',
    cancelId: 'cancelGrid2PagesPdfBtn',
    loadingId: 'loadingGrid2PagesPdf',
    previewId: 'grid2PagesPreview',
    previewNameId: 'grid2PagesPreviewName',
    thumbsId: 'grid2PagesThumbs',
    loadingPreviewId: 'loadingGrid2PagesPreview',
    keepAllId: 'grid2PagesKeepAllBtn',
    ignoreAllId: 'grid2PagesIgnoreAllBtn',
    endpoint: '/grid2-pages-pdf',
    alreadyLabel: 'already 2x1',
    rotateHint: 'Turn landscape pages 90° so they fill the half-sheet '
        + 'instead of being shrunk to its width',
    noun: '2-up',
});

// 4-up: a 2x2 grid of pages on a portrait Letter sheet
createNupPagesTool({
    buttonId: 'grid4-pages-pdf-button',
    modalId: 'urlModalGrid4PagesPdf',
    closeAttr: 'grid4pagespdf',
    inputId: 'grid4PagesPdfInput',
    listId: 'grid4PagesFileList',
    generateId: 'generateGrid4PagesPdfBtn',
    cancelId: 'cancelGrid4PagesPdfBtn',
    loadingId: 'loadingGrid4PagesPdf',
    previewId: 'grid4PagesPreview',
    previewNameId: 'grid4PagesPreviewName',
    thumbsId: 'grid4PagesThumbs',
    loadingPreviewId: 'loadingGrid4PagesPreview',
    keepAllId: 'grid4PagesKeepAllBtn',
    ignoreAllId: 'grid4PagesIgnoreAllBtn',
    endpoint: '/grid4-pages-pdf',
    alreadyLabel: 'already 2x2',
    rotateHint: 'Turn landscape pages 90° so they fill the grid cell '
        + 'instead of being shrunk to its width',
    noun: '4-up',
});

// Keep / Remove PDF pages UI
const selectPagesButton = document.getElementById('select-pages-button');
const modalSelectPages = document.getElementById('urlModalSelectPages');
const closeSelectPages = document.querySelector('[data-modal="selectpages"]');
const selectPagesInput = document.getElementById('selectPagesInput');
const selectPagesControls = document.getElementById('selectPagesControls');
const selectPagesThumbsEl = document.getElementById('selectPagesThumbs');
const selectPagesSummary = document.getElementById('selectPagesSummary');
const selectPagesModeRemoveBtn = document.getElementById('selectPagesModeRemove');
const selectPagesModeKeepBtn = document.getElementById('selectPagesModeKeep');
const selectPagesAllBtn = document.getElementById('selectPagesAllBtn');
const selectPagesNoneBtn = document.getElementById('selectPagesNoneBtn');
const generateSelectPagesBtn = document.getElementById('generateSelectPagesBtn');
const cancelSelectPagesBtn = document.getElementById('cancelSelectPagesBtn');
const loadingSelectPages = document.getElementById('loadingSelectPages');

let selectPagesFile = null;
let selectPagesThumbData = null;
// indices we will keep; the mode only decides what a click does and where we start
let selectPagesKeep = new Set();
let selectPagesMode = 'remove';   // 'remove' | 'keep'

function renderSelectPagesList() {
    if (!selectPagesThumbData) {
        selectPagesControls.style.display = 'none';
        return;
    }
    selectPagesControls.style.display = 'block';

    // highlight whichever mode is active
    const active = '#4CAF50';
    const idle = '#777';
    selectPagesModeRemoveBtn.style.backgroundColor = selectPagesMode === 'remove' ? active : idle;
    selectPagesModeKeepBtn.style.backgroundColor = selectPagesMode === 'keep' ? active : idle;

    const total = selectPagesThumbData.length;
    const kept = selectPagesKeep.size;
    selectPagesSummary.textContent = 'Keeping ' + kept + ' of ' + total
        + (total === 1 ? ' page' : ' pages')
        + (kept === 0 ? ' - pick at least one' : '');
    selectPagesSummary.style.color = kept === 0 ? '#f44336' : '#333';

    selectPagesThumbsEl.innerHTML = '';
    selectPagesThumbData.forEach((src, pageIdx) => {
        const keep = selectPagesKeep.has(pageIdx);

        const cell = document.createElement('div');
        cell.style.position = 'relative';
        cell.style.cursor = 'pointer';
        cell.style.padding = '2px';
        cell.style.borderRadius = '3px';
        cell.style.background = '#fff';
        cell.style.border = '2px solid ' + (keep ? '#4CAF50' : '#f44336');
        cell.title = keep ? 'Kept - click to drop' : 'Dropped - click to keep';

        const img = document.createElement('img');
        img.src = src;
        img.alt = 'Page ' + (pageIdx + 1);
        img.style.display = 'block';
        img.style.width = '112px';
        img.style.height = 'auto';
        img.style.opacity = keep ? '1' : '0.3';

        const num = document.createElement('span');
        num.textContent = keep ? (pageIdx + 1) : '✕';
        num.style.position = 'absolute';
        num.style.bottom = '4px';
        num.style.right = '4px';
        num.style.fontSize = '11px';
        num.style.lineHeight = '1';
        num.style.color = '#fff';
        num.style.background = keep ? 'rgba(0,0,0,0.6)' : '#f44336';
        num.style.borderRadius = '3px';
        num.style.padding = '2px 5px';

        cell.appendChild(img);
        cell.appendChild(num);
        cell.addEventListener('click', () => {
            if (selectPagesKeep.has(pageIdx)) {
                selectPagesKeep.delete(pageIdx);
            } else {
                selectPagesKeep.add(pageIdx);
            }
            renderSelectPagesList();
        });

        selectPagesThumbsEl.appendChild(cell);
    });
}

function setSelectPagesMode(mode) {
    selectPagesMode = mode;
    if (!selectPagesThumbData) return;
    // each mode has its natural starting point: subtract from all, or add to none
    if (mode === 'remove') {
        selectPagesKeep = new Set(selectPagesThumbData.map((_, i) => i));
    } else {
        selectPagesKeep = new Set();
    }
    renderSelectPagesList();
}

function resetSelectPages() {
    selectPagesFile = null;
    selectPagesThumbData = null;
    selectPagesKeep = new Set();
    selectPagesMode = 'remove';
    selectPagesControls.style.display = 'none';
    selectPagesThumbsEl.innerHTML = '';
    selectPagesSummary.textContent = '';
    loadingSelectPages.style.display = 'none';
}

selectPagesButton.addEventListener('click', function() {
    modalSelectPages.style.display = 'block';
    selectPagesInput.value = null;
    resetSelectPages();
});

closeSelectPages.addEventListener('click', () => modalSelectPages.style.display = 'none');
cancelSelectPagesBtn.addEventListener('click', () => modalSelectPages.style.display = 'none');

selectPagesModeRemoveBtn.addEventListener('click', () => setSelectPagesMode('remove'));
selectPagesModeKeepBtn.addEventListener('click', () => setSelectPagesMode('keep'));

selectPagesAllBtn.addEventListener('click', () => {
    if (!selectPagesThumbData) return;
    selectPagesKeep = new Set(selectPagesThumbData.map((_, i) => i));
    renderSelectPagesList();
});

selectPagesNoneBtn.addEventListener('click', () => {
    if (!selectPagesThumbData) return;
    selectPagesKeep = new Set();
    renderSelectPagesList();
});

selectPagesInput.addEventListener('change', async (e) => {
    const file = e.target.files[0] || null;
    resetSelectPages();
    selectPagesFile = file;
    if (!file) return;

    loadingSelectPages.style.display = 'block';
    try {
        const form = new FormData();
        form.append('file', file);
        const resp = await fetch('/pdf-thumbnails', { method: 'POST', body: form });
        const data = await resp.json();
        // ignore the response if a different file was chosen meanwhile
        if (selectPagesFile !== file) return;
        if (!resp.ok || !data.success) {
            alert('Error: ' + (data.error || 'Could not read this PDF'));
            resetSelectPages();
            return;
        }
        selectPagesThumbData = data.thumbnails;
        // start from "keep everything" so removing a few pages is the quick path
        selectPagesKeep = new Set(selectPagesThumbData.map((_, i) => i));
        renderSelectPagesList();
    } catch (err) {
        alert('Error: ' + err.message);
        resetSelectPages();
    } finally {
        if (selectPagesFile === file) loadingSelectPages.style.display = 'none';
    }
});

generateSelectPagesBtn.addEventListener('click', async function() {
    if (!selectPagesFile) {
        alert('Please choose a PDF file');
        return;
    }
    if (selectPagesKeep.size === 0) {
        alert('Select at least one page to keep');
        return;
    }

    loadingSelectPages.style.display = 'block';
    generateSelectPagesBtn.disabled = true;
    try {
        const form = new FormData();
        form.append('file', selectPagesFile);
        form.append('keep_pages', JSON.stringify(
            Array.from(selectPagesKeep).sort((a, b) => a - b)
        ));
        const resp = await fetch('/select-pages-pdf', { method: 'POST', body: form });
        const data = await resp.json();
        if (!resp.ok || !data.success) {
            alert('Error: ' + (data.error || 'Page selection failed'));
            return;
        }
        alert('OK - saved to: ' + (data.path || ('downloads/pdf/' + data.filename)));
        modalSelectPages.style.display = 'none';
    } catch (err) {
        alert('Error: ' + err.message);
    } finally {
        loadingSelectPages.style.display = 'none';
        generateSelectPagesBtn.disabled = false;
    }
});

// Redact PDF UI
const redactButton = document.getElementById('redact-pdf-button');
const modalRedact = document.getElementById('urlModalRedactPdf');
const closeRedact = document.querySelector('[data-modal="redactpdf"]');
const redactInput = document.getElementById('redactPdfInput');
const redactThumbnails = document.getElementById('redactThumbnails');
const redactPreviewArea = document.getElementById('redactPreviewArea');
const redactCanvas = document.getElementById('redactCanvas');
const generateRedactPdfBtn = document.getElementById('generateRedactPdfBtn');
const cancelRedactPdfBtn = document.getElementById('cancelRedactPdfBtn');
const loadingRedact = document.getElementById('loadingRedact');

let redactTmpPath = null;
let redactThumbSizes = []; // array of {width,height}
let redactPageCount = 0;
let currentPageIndex = 0;
let pageRedactions = {}; // map page -> array of boxes {x,y,w,h} normalized
let currentHighResImage = null; // Image object for current page (high-res)

function clearRedactModal() {
    redactThumbnails.innerHTML = '';
    redactPreviewArea.style.display = 'none';
    redactCanvas.width = redactCanvas.height = 0;
    redactTmpPath = null;
    redactThumbSizes = [];
    redactPageCount = 0;
    currentPageIndex = 0;
    pageRedactions = {};
}

redactButton.addEventListener('click', function() {
    modalRedact.style.display = 'block';
    clearRedactModal();
    redactInput.value = null;
    loadingRedact.style.display = 'none';
});

closeRedact.addEventListener('click', () => modalRedact.style.display = 'none');
cancelRedactPdfBtn.addEventListener('click', () => modalRedact.style.display = 'none');

// upload PDF and get thumbnails
redactInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    loadingRedact.style.display = 'block';
    try {
        const form = new FormData();
        form.append('file', file);
        const resp = await fetch('/redact-upload', { method: 'POST', body: form });
        if (!resp.ok) {
            const err = await resp.json();
            alert('Error: ' + (err.error || 'Upload failed'));
            return;
        }
        const data = await resp.json();
        if (data && data.success) {
            redactTmpPath = data.tmp_path;
            const thumbs = data.thumbnails || [];
            redactThumbSizes = data.sizes || [];
            redactPageCount = thumbs.length;

            redactThumbnails.innerHTML = '';
            thumbs.forEach((src, idx) => {
                const img = document.createElement('img');
                img.src = src;
                img.style.width = '120px';
                img.style.height = 'auto';
                img.style.cursor = 'pointer';
                img.style.border = '1px solid #ddd';
                img.style.padding = '2px';
                img.dataset.index = idx;
                img.addEventListener('click', () => showRedactPage(idx, src));
                redactThumbnails.appendChild(img);
            });
        }
    } catch (err) {
        alert('Error: ' + err.message);
    } finally {
        loadingRedact.style.display = 'none';
    }
});

function showRedactPage(idx, src) {
    currentPageIndex = idx;
    redactPreviewArea.style.display = 'block';
    // request a high-resolution image for this page from the server
    loadingRedact.style.display = 'block';
    (async () => {
        try {
            const resp = await fetch('/redact-page-image', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ tmp_path: redactTmpPath, page: idx, zoom: 2.0 })
            });
            if (!resp.ok) {
                const err = await resp.json();
                alert('Error fetching page image: ' + (err.error || resp.statusText));
                return;
            }
            const data = await resp.json();
            if (!data || !data.success) {
                alert('Error: could not get page image');
                return;
            }
            // create and store a high-res Image for future redraws
            currentHighResImage = new Image();
            currentHighResImage.onload = () => {
                // set canvas internal size to exact pixel size returned
                const desiredWidth = data.width;
                const desiredHeight = data.height;
                redactCanvas.width = desiredWidth;
                redactCanvas.height = desiredHeight;
                // let CSS scale it to modal width
                redactCanvas.style.width = Math.min(desiredWidth, redactPreviewArea.clientWidth) + 'px';
                redactCanvas.style.height = 'auto';
                const ctx = redactCanvas.getContext('2d');
                ctx.clearRect(0,0,redactCanvas.width,redactCanvas.height);
                ctx.drawImage(currentHighResImage, 0, 0, redactCanvas.width, redactCanvas.height);
                drawAllRedactions();
                enableDrawing();
            };
            currentHighResImage.src = data.data_uri;
        } catch (err) {
            alert('Error: ' + err.message);
        } finally {
            loadingRedact.style.display = 'none';
        }
    })();
}

// drawing support
let drawing = false;
let startX = 0, startY = 0;

function enableDrawing() {
    const ctx = redactCanvas.getContext('2d');
    redactCanvas.onmousedown = (e) => {
        drawing = true;
        const rect = redactCanvas.getBoundingClientRect();
        // convert CSS coords to canvas internal pixels
        const scaleX = redactCanvas.width / rect.width;
        const scaleY = redactCanvas.height / rect.height;
        startX = (e.clientX - rect.left) * scaleX;
        startY = (e.clientY - rect.top) * scaleY;
    };
    redactCanvas.onmousemove = (e) => {
        if (!drawing) return;
        const rect = redactCanvas.getBoundingClientRect();
        const scaleX = redactCanvas.width / rect.width;
        const scaleY = redactCanvas.height / rect.height;
        const mx = (e.clientX - rect.left) * scaleX;
        const my = (e.clientY - rect.top) * scaleY;
        // redraw base image and existing redactions
        drawAllRedactions();
        // draw live rubberband rectangle on top
        ctx.strokeStyle = 'red';
        ctx.lineWidth = 2;
        ctx.strokeRect(startX, startY, mx - startX, my - startY);
    };
    redactCanvas.onmouseup = (e) => {
        if (!drawing) return;
        drawing = false;
        const rect = redactCanvas.getBoundingClientRect();
        const scaleX = redactCanvas.width / rect.width;
        const scaleY = redactCanvas.height / rect.height;
        const endX = (e.clientX - rect.left) * scaleX;
        const endY = (e.clientY - rect.top) * scaleY;
        const x = Math.min(startX, endX);
        const y = Math.min(startY, endY);
        const w = Math.abs(endX - startX);
        const h = Math.abs(endY - startY);
        if (w < 5 || h < 5) return;
        // save normalized box relative to displayed canvas size
        const norm = { x: x / redactCanvas.width, y: y / redactCanvas.height, w: w / redactCanvas.width, h: h / redactCanvas.height };
        if (!pageRedactions[currentPageIndex]) pageRedactions[currentPageIndex] = [];
        pageRedactions[currentPageIndex].push(norm);
        drawAllRedactions();
    };

    // double-click to remove a rect under the pointer
    redactCanvas.ondblclick = (e) => {
        const rect = redactCanvas.getBoundingClientRect();
        const scaleX = redactCanvas.width / rect.width;
        const scaleY = redactCanvas.height / rect.height;
        const cx = (e.clientX - rect.left) * scaleX;
        const cy = (e.clientY - rect.top) * scaleY;
        const boxes = pageRedactions[currentPageIndex] || [];
        for (let i = boxes.length - 1; i >= 0; i--) {
            const b = boxes[i];
            const bx = b.x * redactCanvas.width;
            const by = b.y * redactCanvas.height;
            const bw = b.w * redactCanvas.width;
            const bh = b.h * redactCanvas.height;
            if (cx >= bx && cx <= bx + bw && cy >= by && cy <= by + bh) {
                // remove this box
                boxes.splice(i, 1);
                pageRedactions[currentPageIndex] = boxes;
                drawAllRedactions();
                return;
            }
        }
    };
}

function drawAllRedactions() {
    const img = redactThumbnails.querySelector(`img[data-index="${currentPageIndex}"]`);
    if (!img) return;
    const ctx = redactCanvas.getContext('2d');
    // redraw base image
    // prefer using the high-res image when available
    if (currentHighResImage && currentHighResImage.complete && currentHighResImage.src) {
        ctx.clearRect(0,0,redactCanvas.width,redactCanvas.height);
        ctx.drawImage(currentHighResImage,0,0,redactCanvas.width,redactCanvas.height);
    } else {
        const base = new Image();
        base.onload = () => {
            ctx.clearRect(0,0,redactCanvas.width,redactCanvas.height);
            ctx.drawImage(base,0,0,redactCanvas.width,redactCanvas.height);
        };
        base.src = img.src;
    }
    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    const boxes = pageRedactions[currentPageIndex] || [];
    boxes.forEach(b => {
        ctx.fillRect(b.x * redactCanvas.width, b.y * redactCanvas.height, b.w * redactCanvas.width, b.h * redactCanvas.height);
    });
}

// Generate redacted PDF
generateRedactPdfBtn.addEventListener('click', async () => {
    if (!redactTmpPath) { alert('Please upload a PDF first'); return; }
    loadingRedact.style.display = 'block';
    generateRedactPdfBtn.disabled = true;
    try {
        // send redactions map to server
        const payload = { tmp_path: redactTmpPath, redactions: pageRedactions };
        const resp = await fetch('/apply-redactions', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
        if (!resp.ok) {
            const err = await resp.json();
            alert('Error: ' + (err.error || 'Redaction failed'));
            return;
        }
        const data = await resp.json();
        if (data && data.success) {
            alert('OK - Redacted PDF saved to: ' + (data.path || ('downloads/pdf/' + data.filename)));
            modalRedact.style.display = 'none';
            clearRedactModal();
        }
    } catch (err) {
        alert('Error: ' + err.message);
    } finally {
        loadingRedact.style.display = 'none';
        generateRedactPdfBtn.disabled = false;
    }
});

// Lorem Ipsum generator UI
const loremButton = document.getElementById('lorem-button');
const modalLorem = document.getElementById('urlModalLorem');
const closeLorem = document.querySelector('[data-modal="lorem"]');
const loremAmount = document.getElementById('loremAmount');
const loremUnit = document.getElementById('loremUnit');
const generateLoremBtn = document.getElementById('generateLoremBtn');
const cancelLoremBtn = document.getElementById('cancelLoremBtn');
const loremPreview = document.getElementById('loremPreview');

loremButton.addEventListener('click', () => {
    modalLorem.style.display = 'block';
    loremPreview.style.display = 'none';
    loremAmount.value = 3;
    loremUnit.value = 'sentences';
});
closeLorem.addEventListener('click', () => modalLorem.style.display = 'none');
cancelLoremBtn.addEventListener('click', () => modalLorem.style.display = 'none');

function generateLorem({amount=3, unit='sentences'} = {}){
    const defaultPara = "Lorem ipsum dolor sit amet consectetur adipiscing elit. Quisque faucibus ex sapien vitae pellentesque sem placerat. In id cursus mi pretium tellus duis convallis. Tempus leo eu aenean sed diam urna tempor. Pulvinar vivamus fringilla lacus nec metus bibendum egestas. Iaculis massa nisl malesuada lacinia integer nunc posuere. Ut hendrerit semper vel class aptent taciti sociosqu. Ad litora torquent per conubia nostra inceptos himenaeos.";

    // build sentence list from the provided paragraph
    const paraSentences = defaultPara.split('.').map(s => s.trim()).filter(Boolean).map(s => s + '.');

    // build words list from paragraph (remove punctuation)
    const words = defaultPara.replace(/[.,]/g, '').split(/\s+/).filter(Boolean);

    // helper to get n words (cycle through source words)
    function wordsN(n){
        const out = [];
        for(let i=0;i<n;i++) out.push(words[i % words.length]);
        return out.join(' ');
    }
    if(unit === 'words'){
        let txt = wordsN(amount);
        // capitalise first word and add a period
        return txt.charAt(0).toUpperCase() + txt.slice(1) + '.';
    }
    if(unit === 'sentences'){
        // return sentences taken from the provided paragraph; cycle if more requested
        const out = [];
        for(let i=0;i<amount;i++){
            out.push(paraSentences[i % paraSentences.length]);
        }
        return out.join(' ');
    }
    // paragraphs
    if(unit === 'paragraphs'){
        const defaultPara = "Lorem ipsum dolor sit amet consectetur adipiscing elit. Quisque faucibus ex sapien vitae pellentesque sem placerat. In id cursus mi pretium tellus duis convallis. Tempus leo eu aenean sed diam urna tempor. Pulvinar vivamus fringilla lacus nec metus bibendum egestas. Iaculis massa nisl malesuada lacinia integer nunc posuere. Ut hendrerit semper vel class aptent taciti sociosqu. Ad litora torquent per conubia nostra inceptos himenaeos.";
        if (amount === 1) return defaultPara;
        // repeat the default paragraph amount times separated by blank lines
        const out = [];
        for (let i = 0; i < amount; i++) out.push(defaultPara);
        return out.join('\n\n');
    }
    return '';
}

generateLoremBtn.addEventListener('click', async () => {
    const amt = Math.max(1, parseInt(loremAmount.value, 10) || 1);
    const unit = loremUnit.value || 'sentences';
    const text = generateLorem({amount: amt, unit});
    // show preview
    loremPreview.style.display = 'block';
    loremPreview.value = text;
    try{
        await navigator.clipboard.writeText(text);
        alert('Copied to clipboard');
    }catch(e){
        alert('Could not copy to clipboard: ' + (e && e.message ? e.message : e));
    }
});
