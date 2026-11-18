# Setup

How to install and run **essentials**. You only do the install once; after that, skip
straight to [Using it](#using-it).

---

## What you need

Two things, both installed once and then forgotten about.

### 1. Python 3.11

The language the app is written in. Check whether you already have it:

```bash
python --version
```

If that prints something starting with `3.11`, you're set. If it says the command isn't
found, install it from [python.org](https://www.python.org/downloads/) — and on Windows,
tick **"Add Python to PATH"** on the first screen of the installer.

### 2. ffmpeg

A free program that handles audio and video. Check for it:

```bash
ffmpeg -version
```

If that prints a wall of version info, you're set. If not, download it from
[ffmpeg.org](https://ffmpeg.org/download.html) and make sure it's on your PATH (on
Windows that means adding its `bin` folder to the system Path variable).

Only two tools need ffmpeg: **Download MP3** and **Video to GIF**. If it's missing,
those two will tell you so and everything else carries on working fine.

---

## Installing

Open a terminal in the project folder and run these in order.

**1. Make a private space for the app's add-ons.** This is called a "virtual
environment" — it keeps this project's packages separate from everything else on your
computer, so nothing clashes:

```bash
python -m venv venv
```

**2. Switch into it:**

```bash
.\venv\Scripts\activate
```

You'll know it worked because your prompt now starts with `(venv)`.

**3. Install the add-ons it needs:**

```bash
pip install -r requirements.txt
```

That's it — setup is done.

---

## Using it

Every time you want to use the toolbox:

**1. Switch into the environment** (the `(venv)` step again):

```bash
.\venv\Scripts\activate
```

**2. Start it:**

```bash
python app.py
```

**3. Open your browser** to <http://localhost:5000>

When you're finished, press **Ctrl+C** in the terminal to stop it. Closing the browser
tab on its own doesn't stop the app.

---

## If something goes wrong

**"python is not recognised" / "command not found"**
Python isn't installed, or wasn't added to your PATH. Reinstall it and tick
"Add Python to PATH".

**"No module named flask"**
You forgot the `.\venv\Scripts\activate` step, or haven't run
`pip install -r requirements.txt` yet.

**The MP3 or GIF tool says ffmpeg wasn't found**
ffmpeg isn't installed or isn't on your PATH. See [What you need](#what-you-need)
above. Everything else still works.

**"Port 5000 is in use"**
The app is already running in another terminal window. Either use that one, or press
Ctrl+C there first.

**A YouTube download fails**
YouTube changes things often and `yt-dlp` has to keep up. Updating it usually fixes it:

```bash
pip install -U yt-dlp
```

**The page looks broken after an update**
Your browser is holding an old copy of the styling. Force-refresh with
**Ctrl+Shift+R**.

---

## The packages it installs

Pinned in `requirements.txt`:

| Package | Used for |
|---|---|
| `Flask` | the web server and routing |
| `Werkzeug`, `Jinja2`, `MarkupSafe`, `itsdangerous`, `click`, `blinker`, `colorama` | Flask's own dependencies |
| `yt-dlp` | downloading audio and video from YouTube |
| `qrcode` | generating QR code images |
| `zxing-cpp` | reading QR codes out of an image |
| `pillow` | image loading, resizing, mode conversion, image→PDF |
| `pypdf` | reading/writing PDF pages, transforms for the grid layouts |
| `PyMuPDF` (`fitz`) | page thumbnails and redaction |

The GIF tool adds no package — it calls ffmpeg directly.

> `requirements.txt` is saved as **UTF-16**. If you edit it, keep that encoding or `pip`
> can't parse it.

---

Next: [content.md](content.md) explains what each tool does.
