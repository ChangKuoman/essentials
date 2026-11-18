# What each tool does

A guide to the fifteen tools in **essentials**. For installing and running it, see
[SETUP.md](SETUP.md).

Nothing is uploaded anywhere — everything happens on your own machine, and the files it
makes land in the `downloads` folder inside the project.

---

## Video and audio

**🎵 Download MP3** — Paste a YouTube link and get the audio as an MP3, with the title,
artist and cover art already filled in. *Needs ffmpeg.*

**🎬 Download MP4** — The same, but you get the video file instead.

**🎞️ Video to GIF** — Turn part of a video into an animated GIF. Pick your file and it
tells you how long the video is and how big it is, then you choose where to start, how
many seconds to take, how smooth it should be (frames per second) and how wide. The
finished GIF appears right there in the window so you can see it before you go looking
for the file. *Needs ffmpeg.*

> GIFs get very large very quickly, so clips are limited to **2 minutes**. If the
> warning under the settings says "that is a lot of frames", expect a chunky file — drop
> the frames-per-second or the width to bring it back down.

---

## QR codes

**📱 Generate QR** — Type any text or link, get a QR code image.

**📲 QR with Logo** — The same, with your own logo in the middle. It deliberately builds
the code with extra error-correction so it still scans fine with the logo covering part
of it.

**🔍 Read QR Code** — The opposite: give it a picture *containing* a QR code and it
tells you what the code says, with a **Copy** button. You can pick a file, paste a
screenshot with **Ctrl+V**, or drag an image onto the window. It copes well with small,
blurry, rotated or photographed codes, and if there's more than one code in the picture
it reads them all.

---

## PDFs — combining and rearranging

**🖇 Merge PDFs** — Pick several PDFs, drag them into the order you want, get one file.

> Heads up: this keeps every page at its original size. If you merge an A4 document with
> a Letter one, the result has mixed page sizes — it still works, but pages jump around
> when you scroll and print at slightly different scales. If that bothers you, use
> **PDF 2-up** or **PDF 4-up**, which put everything on one consistent sheet size.

**🖼️ Images to PDF** — Turn a pile of photos or screenshots into a PDF, one image per
page, at A4 or Letter size.

**✂️ Keep / Remove Pages** — Upload one PDF, see every page as a thumbnail, and click to
choose what stays. There's a switch for the two ways people think about this:

- *clicking removes it* — starts with everything kept, you click the few you don't want
- *clicking keeps it* — starts with nothing kept, you click the few you do want

The second one is the time-saver when you want five pages out of a sixty-page scan. A
running count tells you how many pages you'll end up with. Pages you keep come out
completely untouched — same size, same orientation, same quality.

---

## PDFs — making printable packets

These two are the reading-packet tools: they take several PDFs and fit multiple pages
onto each printed sheet, so a 200-page stack of readings becomes 50 sheets of paper.

**📖 PDF 2-up** — Two pages side by side on each landscape sheet.

**📑 PDF 4-up** — Four pages in a 2×2 grid on each portrait sheet.

They work identically apart from the layout, and both are smarter than they first
appear:

- **Drag to reorder** your readings before combining them.
- **No wasted space between readings.** If one reading ends halfway down a sheet, the
  next one carries straight on in the empty spot instead of starting a fresh page.
- **Click a file name** to see its pages and click any you'd rather skip. The rest close
  up the gap automatically.
- **Sideways readings are spotted for you.** Each file shows something like
  "12 pages · 4 landscape", and those wide pages get turned 90° so they fill the space
  properly instead of shrinking into a thin strip — roughly a third bigger on the page.
  You turn the printed sheet clockwise to read them. There's a **rotate** tick-box to
  switch that off for any file.
- **Already done?** If a reading is *already* laid out two-up (or four-up), tick
  **already 2x1** / **already 2x2** and it'll be left alone rather than squashed again.

---

## PDFs — other

**4️⃣ Repeat Page ×4** and **2️⃣ Repeat Page ×2** — These take the **first page only** and
repeat it four (or two) times on a single sheet. They're for printing multiple copies of
a flyer or a ticket on one piece of paper, not for laying out a document. (If you want
a whole document laid out several pages per sheet, you want **PDF 2-up** or
**PDF 4-up** above.)

**⬛ Redact PDF** — Black out parts of a PDF. Upload it, click a page, drag rectangles
over anything that should disappear, and save. This genuinely deletes the text
underneath rather than just drawing a black box on top of it, so it can't be copied back
out.

> This is the least-tested tool here. Please check the result before sending anything
> sensitive anywhere.

---

## Odds and ends

**✍️ Lorem Ipsum** — Placeholder text by the word, sentence or paragraph, copied
straight to your clipboard.

---

## Where your files end up

Everything lands in the `downloads` folder inside the project:

| Folder | What's in it |
|---|---|
| `downloads/mp3/` | audio, named after the video |
| `downloads/mp4/` | video, named after the video |
| `downloads/qr/` | QR code images |
| `downloads/gif/` | GIFs |
| `downloads/pdf/` | everything from the PDF tools |

Files are named with the date and time they were made, like
`grid2pages_2026_09_12_08_24.pdf`.

> ⚠️ **One thing to watch:** names only go down to the *minute*. If you make two files
> with the same tool inside the same minute, the second one quietly replaces the first.
> If you've just made something you want to keep, rename it before running that tool
> again.

---

## Under the hood

*You can skip this section — it's reference for working on the code.*

### Files

```
app.py                  web routes: receives uploads, calls tools.py, returns JSON
tools.py                all the actual work (downloads, QR, PDF layout, GIF)
templates/index.html    the button list plus one pop-up per tool
static/js/script.js     pop-up wiring, previews, page pickers
static/css/style.css    layout and styling
README.md               overview and quick start
SETUP.md                install, run, troubleshooting
content.md              this file
```

The pattern is consistent: a route in `app.py` saves uploads to temp files, calls a
function in `tools.py`, deletes the temp files, and returns JSON with the saved
filename. The browser shows the output path — it does *not* auto-download.

The app starts with `debug=True`, so changes to `app.py` or `tools.py` reload
automatically; changes to the JS or CSS just need a browser refresh.

### Routes and functions

| Tool | Route | Function in `tools.py` |
|---|---|---|
| Download MP3 | `POST /download-mp3` | `descargar_audio_con_metadatos()` |
| Download MP4 | `POST /download-mp4` | `descargar_video()` |
| Generate QR | `POST /generate-qr` | `generar_qr()` |
| QR with Logo | `POST /generate-qr-logo` | `generar_qr_with_logo()` |
| Read QR Code | `POST /read-qr` | `decode_qr_from_image()` |
| Merge PDFs | `POST /merge-pdf` | `merge_pdfs()` |
| Images to PDF | `POST /images-to-pdf` | `merge_images_to_pdf()` |
| Repeat Page ×4 | `POST /grid-pdf` | `grid_pdf()` |
| Repeat Page ×2 | `POST /grid2-pdf` | `grid2_pdf()` |
| PDF 2-up | `POST /grid2-pages-pdf` | `grid2_pages_pdf()` |
| PDF 4-up | `POST /grid4-pages-pdf` | `grid4_pages_pdf()` |
| Keep / Remove Pages | `POST /select-pages-pdf` | `extract_pdf_pages()` |
| Redact PDF | `POST /redact-upload`, `/redact-page-image`, `/apply-redactions` | `apply_pdf_redactions()` |
| Video to GIF | `POST /video-info`, `/video-to-gif`, `GET /preview-gif/<name>` | `video_info()`, `video_to_gif()` |
| Lorem Ipsum | none — all in `script.js` | — |

Two routes exist only to support the page pickers:

- **`POST /pdf-page-info`** → `pdf_page_orientations()`. Page counts and per-page
  orientation for several PDFs at once. Reads geometry only, no rasterising, so it's
  fast on big files and runs the moment you pick files. Folds `/Rotate` in, so
  "landscape" means what a reader actually sees.
- **`POST /pdf-thumbnails`** → `generate_pdf_thumbnails()`. Page thumbnails for one PDF
  as base64 data URIs (PyMuPDF at 0.25 zoom). Stateless — writes a temp file,
  rasterises, deletes it.

### Implementation notes

**N-up engine.** 📖 and 📑 are thin wrappers over `_nup_pages_pdf(entries, sheet_size,
cols, rows, ...)`. They share one route handler (`_run_nup_route`) and one frontend
factory (`createNupPagesTool`), so adding another layout is a few lines. 2-up is Letter
landscape (792×612) with `cols=2, rows=1`; 4-up is Letter portrait (612×792) with
`cols=2, rows=2`, where a portrait Letter source page lands at 0.467 scale.

Two shared helpers do the placement work:

- `_place_page(sheet, page, x, y, w, h, margin, rotate_landscape)` — scales a page into
  a rectangle and centres it, optionally turning landscape pages 90°. Handles non-zero
  mediabox origins (cropped pages) and bakes `/Rotate` into the content so orientation
  survives.
- `_matches_sheet(page, w, h)` — true when a page is already exactly sheet-sized and
  unrotated, so passthrough pages get copied losslessly instead of re-wrapped.

**Page extraction** (✂️) uses `pypdf.add_page()`, which copies pages verbatim — unlike
the grid tools, which necessarily re-lay-out.

**QR reading** normalises odd colour modes (RGBA, palette, greyscale, CMYK) to RGB on
white before decoding, and retries once upscaled if a small image doesn't decode.

**GIF conversion** uses ffmpeg's two-pass palette method: `palettegen=stats_mode=diff`
builds an optimal 256-colour palette for that clip, then `paletteuse` applies it with
Bayer dithering. Much better than per-frame colour choice. Guardrails: length capped at
`MAX_GIF_SECONDS` (120), fps clamped 1–50, width 16–1920, start ≥ 0, and the file is
probed first so bad input gives a plain message instead of raw ffmpeg output.
`GET /preview-gif/<name>` only serves `.gif` names with no path separators.

### Known issues

- **Same-minute overwrites.** Output filenames only go down to the minute, so generating
  twice within a minute replaces the first file. Affects every tool that writes to
  `downloads/`.
- **No input sanitising on the PDF endpoints.** Fine on your own machine; don't expose
  this server to a network.
- **Redaction is under-tested.**
- **`/redact-upload` leaves its temp file on disk on purpose**, because the later
  `/apply-redactions` call needs it. Abandoning that pop-up leaves the temp file behind.
- **Debug mode is on** in `app.py`. Turn it off if this ever runs anywhere but locally.
