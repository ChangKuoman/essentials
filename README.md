<h1 align="center">essentials</h1>

<p align="center">
  A little toolbox that runs on your own computer.<br>
  Fifteen small utilities behind one page of buttons.
</p>

<p align="center">
  <img alt="Python 3.11" src="https://img.shields.io/badge/python-3.11-3776AB?logo=python&logoColor=white">
  <img alt="Flask" src="https://img.shields.io/badge/flask-3.1-000000?logo=flask&logoColor=white">
  <img alt="runs locally" src="https://img.shields.io/badge/runs-100%25%20locally-4CAF50">
</p>

---

Download a song from YouTube, make a QR code, read one back out of a screenshot, squash
a stack of PDF readings into a tidy printable packet, turn a video clip into a GIF.

Nothing is uploaded anywhere. It all happens on your machine, and everything it makes
lands in the `downloads` folder.

## Quick start

```bash
python -m venv venv
```

```bash
.\venv\Scripts\activate
```

```bash
pip install -r requirements.txt
```

```bash
python app.py
```

Then open <http://localhost:5000>.

You'll also want **ffmpeg** on your PATH — the MP3 and GIF tools need it. Full
instructions, including what to do when something goes wrong, are in
**[SETUP.md](SETUP.md)**.

## What's in the box

|  | Tool | What it does |
|---|---|---|
| 🎵 | Download MP3 | YouTube link → audio file, with cover art |
| 🎬 | Download MP4 | YouTube link → video file |
| 🎞️ | Video to GIF | Trim a clip and turn it into an animated GIF |
| 📱 | Generate QR | Text or a link → QR code image |
| 📲 | QR with Logo | The same, with your logo in the middle |
| 🔍 | Read QR Code | Upload, paste or drop an image and read the code inside it |
| 🖇 | Merge PDFs | Several PDFs into one, in whatever order you like |
| 🖼️ | Images to PDF | A pile of photos → one PDF, a page each |
| ✂️ | Keep / Remove Pages | Pick exactly which pages survive |
| 📖 | PDF 2-up | Two pages side by side per sheet, across several PDFs |
| 📑 | PDF 4-up | Four pages in a 2×2 grid per sheet |
| 4️⃣ | Repeat Page ×4 | One page, printed four times on a sheet |
| 2️⃣ | Repeat Page ×2 | One page, printed twice on a sheet |
| ⬛ | Redact PDF | Black out parts of a page, properly |
| ✍️ | Lorem Ipsum | Placeholder text, straight to your clipboard |

**[content.md](content.md)** explains each one in detail.

## The reading-packet tools

📖 **PDF 2-up** and 📑 **PDF 4-up** are the ones worth knowing about. Feed them a term's
worth of readings and they'll:

- combine them in whatever order you drag them into
- run pages straight from one reading into the next, with no blank half-sheets between
- let you click through each file's pages and skip the ones you don't want
- spot sideways pages and turn them so they fill the space instead of shrinking
- leave readings alone that are already laid out two-up

A 200-page stack of readings comes out as 50 sheets of paper.

## Documentation

| File | What's in it |
|---|---|
| **[SETUP.md](SETUP.md)** | Installing, running, and fixing it when it breaks |
| **[content.md](content.md)** | What every tool does, plus notes on how it's built |

## Good to know

- Output files are named by date and time **down to the minute** — make two files with
  the same tool inside a minute and the second replaces the first. Rename anything
  you want to keep.
- The PDF endpoints don't sanitise their input. That's fine on your own machine, but
  don't put this server on a network.
- **Redaction is the least-tested tool here.** Check the result before relying on it.
