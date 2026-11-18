import yt_dlp
import os
import qrcode
from datetime import datetime
from PIL import Image, ImageOps, ImageDraw
from datetime import datetime as _dt
from pypdf import PdfReader, PdfWriter
import fitz
import base64
import io
import json as _json
import shutil
import subprocess
import tempfile as _tempfile

# a GIF of a long clip gets enormous fast, so refuse rather than fill the disk
MAX_GIF_SECONDS = 120


def _ffmpeg_tool(name):
    """Locate ffmpeg/ffprobe, with a clear error if they aren't installed."""
    path = shutil.which(name)
    if not path:
        raise Exception(f'{name} was not found on PATH. Install ffmpeg and reopen the app.')
    return path


def _run_quietly(args, timeout=600):
    """Run a command with no console window, returning its stderr on failure."""
    kwargs = {}
    if os.name == 'nt':
        # stop a console window flashing up on Windows
        kwargs['creationflags'] = getattr(subprocess, 'CREATE_NO_WINDOW', 0)
    proc = subprocess.run(
        args,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        timeout=timeout,
        **kwargs,
    )
    return proc

def descargar_audio_con_metadatos(url):
    download_path = './downloads/mp3'
    
    if not os.path.exists(download_path):
        os.makedirs(download_path)

    ydl_opts = {
        'format': 'bestaudio/best',
        'outtmpl': f'{download_path}/%(title)s.%(ext)s',
        'writemetadata': True,
        'postprocessors': [
            {
                'key': 'FFmpegExtractAudio',
                'preferredcodec': 'mp3',
                'preferredquality': '192',
            },
            {
                'key': 'FFmpegMetadata',
                'add_metadata': True,
            },
            {
                'key': 'EmbedThumbnail',
            }
        ],
        'writethumbnail': True, 
    }

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            ydl.download([url])
            return True
    except Exception as e:
        raise Exception(str(e))

def descargar_video(url):
    download_path = './downloads/mp4'
    
    if not os.path.exists(download_path):
        os.makedirs(download_path)

    ydl_opts = {
        'format': 'bestvideo[ext=mp4]+bestaudio[ext=m4a]/best[ext=mp4]/best',
        'outtmpl': f'{download_path}/%(title)s.%(ext)s',
    }

    try:
        with yt_dlp.YoutubeDL(ydl_opts) as ydl:
            ydl.download([url])
            return True
    except Exception as e:
        raise Exception(str(e))

def video_info(input_video_path):
    """
    Probe a video with ffprobe and return {'duration', 'width', 'height', 'fps'}.
    Raises if the file has no video stream (e.g. an audio-only file).
    """
    ffprobe = _ffmpeg_tool('ffprobe')
    args = [
        ffprobe, '-v', 'error',
        '-select_streams', 'v:0',
        '-show_entries', 'stream=width,height,avg_frame_rate:format=duration',
        '-of', 'json',
        input_video_path,
    ]
    try:
        proc = _run_quietly(args, timeout=60)
    except subprocess.TimeoutExpired:
        raise Exception('ffprobe timed out reading that file')

    if proc.returncode != 0:
        detail = (proc.stderr or b'').decode('utf-8', 'replace').strip().splitlines()
        reason = detail[-1] if detail else ''
        # ffprobe prefixes its message with the file path, which here is a temp
        # file -- strip it so the UI shows the reason, not our internals
        reason = reason.replace(input_video_path, '').lstrip(': ').strip()
        raise Exception(reason or 'Could not read that file as a video')

    try:
        data = _json.loads((proc.stdout or b'').decode('utf-8', 'replace'))
    except Exception:
        raise Exception('Could not parse the ffprobe output')

    streams = data.get('streams') or []
    if not streams:
        raise Exception('That file has no video stream')
    stream = streams[0]

    # avg_frame_rate comes back as a rational like "30000/1001"
    fps = 0.0
    raw_fps = stream.get('avg_frame_rate') or '0/0'
    try:
        num, _, den = raw_fps.partition('/')
        den = float(den) if den else 1.0
        if den:
            fps = float(num) / den
    except (TypeError, ValueError):
        fps = 0.0

    try:
        duration = float((data.get('format') or {}).get('duration') or 0.0)
    except (TypeError, ValueError):
        duration = 0.0

    return {
        'duration': round(duration, 3),
        'width': int(stream.get('width') or 0),
        'height': int(stream.get('height') or 0),
        'fps': round(fps, 3),
    }


def video_to_gif(input_video_path, start=0.0, duration=None, fps=12, width=480,
                 output_path=None) -> str:
    """
    Convert a slice of a video into an animated GIF.

    `start` and `duration` are in seconds, `fps` is the GIF's frame rate and `width`
    is the output width in pixels (height follows to keep the aspect ratio).

    Uses ffmpeg's two-pass palette approach: the first pass builds an optimal 256
    colour palette for the clip, the second applies it. That looks far better than
    letting the GIF encoder pick colours per frame.

    If output_path is None, saves to ./downloads/gif/gif_YYYY_MM_DD_HH_MM.gif and
    returns the filename.
    """
    ffmpeg = _ffmpeg_tool('ffmpeg')

    download_dir = './downloads/gif'
    if not os.path.exists(download_dir):
        os.makedirs(download_dir)

    if output_path is None:
        now = _dt.now()
        filename = now.strftime('gif_%Y_%m_%d_%H_%M.gif')
        output_path = os.path.join(download_dir, filename)
    else:
        filename = os.path.basename(output_path)

    # clamp the knobs to sane ranges so a stray value can't wedge ffmpeg
    try:
        start = max(0.0, float(start))
    except (TypeError, ValueError):
        start = 0.0
    try:
        fps = int(fps)
    except (TypeError, ValueError):
        fps = 12
    fps = max(1, min(50, fps))
    try:
        width = int(width)
    except (TypeError, ValueError):
        width = 480
    width = max(16, min(1920, width))

    if duration is None:
        raise Exception('A clip length is required')
    try:
        duration = float(duration)
    except (TypeError, ValueError):
        raise Exception('Clip length must be a number')
    if duration <= 0:
        raise Exception('Clip length must be greater than zero')
    if duration > MAX_GIF_SECONDS:
        raise Exception(
            f'Clip length is capped at {MAX_GIF_SECONDS} seconds '
            f'(a longer GIF would be enormous) - trim it first'
        )

    # probe up front so a bad file or start time says what is actually wrong
    # instead of surfacing ffmpeg's much vaguer complaint
    info = video_info(input_video_path)
    if info['duration'] and start >= info['duration']:
        raise Exception(
            f'Start time {start:g}s is at or past the end of the video '
            f'({info["duration"]:g}s long)'
        )

    # scale to an even width; -1 keeps the aspect ratio
    scale = f'scale={width}:-1:flags=lanczos'
    palette = None
    try:
        tmp_palette = _tempfile.NamedTemporaryFile(delete=False, suffix='.png')
        palette = tmp_palette.name
        tmp_palette.close()

        # pass 1: work out the best palette for this clip
        pass1 = _run_quietly([
            ffmpeg, '-hide_banner', '-loglevel', 'error', '-y',
            '-ss', str(start), '-t', str(duration), '-i', input_video_path,
            '-vf', f'fps={fps},{scale},palettegen=stats_mode=diff',
            palette,
        ])
        if pass1.returncode != 0:
            detail = (pass1.stderr or b'').decode('utf-8', 'replace').strip().splitlines()
            raise Exception(detail[-1] if detail else 'palette pass failed')

        # pass 2: render the GIF using that palette
        pass2 = _run_quietly([
            ffmpeg, '-hide_banner', '-loglevel', 'error', '-y',
            '-ss', str(start), '-t', str(duration), '-i', input_video_path,
            '-i', palette,
            '-lavfi', f'fps={fps},{scale}[x];[x][1:v]paletteuse='
                      'dither=bayer:bayer_scale=5:diff_mode=rectangle',
            '-loop', '0',
            output_path,
        ])
        if pass2.returncode != 0:
            detail = (pass2.stderr or b'').decode('utf-8', 'replace').strip().splitlines()
            raise Exception(detail[-1] if detail else 'GIF pass failed')

        if not os.path.exists(output_path) or os.path.getsize(output_path) == 0:
            raise Exception('ffmpeg produced an empty GIF - is the start time past the end?')

        return filename
    except subprocess.TimeoutExpired:
        raise Exception('ffmpeg timed out - try a shorter clip, lower fps or smaller width')
    except Exception as e:
        raise Exception(f'GIF conversion failed: {e}')
    finally:
        if palette:
            try:
                os.unlink(palette)
            except Exception:
                pass


def generar_qr(text: str) -> str:
    """
    Generate a QR code PNG from `text`, save it to ./downloads/qr and
    return the filename (not full path). Filename format: YYYY_MM_DD_HH_MM.png
    """
    download_dir = './downloads/qr'
    if not os.path.exists(download_dir):
        os.makedirs(download_dir)

    now = datetime.now()
    filename = now.strftime('%Y_%m_%d_%H_%M') + '.png'
    out_path = os.path.join(download_dir, filename)

    try:
        img = qrcode.make(text)
        img.save(out_path)
        return filename
    except Exception as e:
        raise Exception(f'QR generation failed: {e}')


def generar_qr_with_logo(text: str, logo_path: str) -> str:
    """
    Generate a QR code PNG with high error correction (approx 30%) and embed
    the provided logo centered inside a white circle. Save to ./downloads/qr
    with timestamp filename and return the filename.
    """
    download_dir = './downloads/qr'
    if not os.path.exists(download_dir):
        os.makedirs(download_dir)

    now = datetime.now()
    filename = now.strftime('%Y_%m_%d_%H_%M') + '.png'
    out_path = os.path.join(download_dir, filename)

    try:
        # create QR with high error correction
        qr = qrcode.QRCode(
            error_correction=qrcode.constants.ERROR_CORRECT_H,
            box_size=10,
            border=4,
        )
        qr.add_data(text)
        qr.make(fit=True)

        qr_img = qr.make_image(fill_color="black", back_color="white").convert('RGBA')

        # open logo and prepare circular white background
        logo = Image.open(logo_path).convert('RGBA')

        qr_w, qr_h = qr_img.size

        # logo size: about 25% of QR width
        factor = 0.25
        max_logo_w = int(qr_w * factor)
        max_logo_h = int(qr_h * factor)
        logo.thumbnail((max_logo_w, max_logo_h), Image.LANCZOS)

        # force logo onto a square canvas then crop to a perfect circle
        logo_w, logo_h = logo.size
        square_size = max(logo_w, logo_h)
        square = Image.new('RGBA', (square_size, square_size), (0, 0, 0, 0))
        paste_x = (square_size - logo_w) // 2
        paste_y = (square_size - logo_h) // 2
        square.paste(logo, (paste_x, paste_y), logo)

        # circular mask on the square canvas
        mask = Image.new('L', (square_size, square_size), 0)
        mask_draw = ImageDraw.Draw(mask)
        mask_draw.ellipse((0, 0, square_size, square_size), fill=255)

        logo_circular = Image.new('RGBA', (square_size, square_size), (0,0,0,0))
        logo_circular.paste(square, (0, 0), mask)

        # create white circle background slightly larger than logo
        circle_diameter = int(square_size * 1.2)
        circle = Image.new('RGBA', (circle_diameter, circle_diameter), (255, 255, 255, 0))
        draw = ImageDraw.Draw(circle)
        draw.ellipse((0, 0, circle_diameter, circle_diameter), fill=(255,255,255,255))

        # paste circular logo centered onto circle using its alpha as mask
        logo_x = (circle_diameter - logo_circular.size[0]) // 2
        logo_y = (circle_diameter - logo_circular.size[1]) // 2
        circle.paste(logo_circular, (logo_x, logo_y), logo_circular)

        # paste circle (with logo) onto center of QR
        pos_x = (qr_w - circle_diameter) // 2
        pos_y = (qr_h - circle_diameter) // 2
        qr_img.paste(circle, (pos_x, pos_y), circle)

        # save final image
        qr_img.convert('RGB').save(out_path, format='PNG')
        return filename
    except Exception as e:
        raise Exception(f'QR with logo generation failed: {e}')


def decode_qr_from_image(image_path):
    """
    Read every QR code (and other barcode) found in an image and return a list of
    {'text', 'format'} dicts, in the order they were found. Returns an empty list
    when the image simply has no code in it -- that is not an error.
    """
    try:
        import zxingcpp
    except ImportError:
        raise Exception('QR decoding needs the zxing-cpp package (pip install zxing-cpp)')

    try:
        im = Image.open(image_path)
        # normalise odd modes (palette, CMYK, 16-bit, alpha) to plain RGB so the
        # decoder always gets something it can work with
        if im.mode != 'RGB':
            if im.mode in ('RGBA', 'LA', 'P'):
                im = im.convert('RGBA')
                bg = Image.new('RGB', im.size, (255, 255, 255))
                bg.paste(im, mask=im.split()[-1])
                im = bg
            else:
                im = im.convert('RGB')

        results = zxingcpp.read_barcodes(im)

        # a very small code can defeat the detector; retry once upscaled
        if not results and max(im.size) < 900:
            factor = max(2, int(900 / max(im.size)))
            bigger = im.resize((im.width * factor, im.height * factor), Image.LANCZOS)
            results = zxingcpp.read_barcodes(bigger)

        out = []
        for r in results:
            fmt = getattr(r, 'format', None)
            out.append({
                'text': r.text,
                'format': getattr(fmt, 'name', str(fmt) if fmt is not None else 'unknown'),
            })
        return out
    except Exception as e:
        raise Exception(f'QR decoding failed: {e}')


def merge_pdfs(input_paths, output_path=None) -> str:
    """
    Merge a list of PDF file paths in `input_paths` order and save to `output_path`.
    If `output_path` is None, saves to ./downloads/pdf/merge_YYYY_MM_DD_HH_MM.pdf and
    returns the filename.
    """
    download_dir = './downloads/pdf'
    if not os.path.exists(download_dir):
        os.makedirs(download_dir)

    if output_path is None:
        now = _dt.now()
        filename = now.strftime('merge_%Y_%m_%d_%H_%M.pdf')
        output_path = os.path.join(download_dir, filename)
    else:
        filename = os.path.basename(output_path)

    try:
        writer = PdfWriter()
        for p in input_paths:
            reader = PdfReader(p)
            for page in reader.pages:
                writer.add_page(page)

        with open(output_path, 'wb') as f:
            writer.write(f)

        return filename
    except Exception as e:
        raise Exception(f'Merge failed: {e}')


def merge_images_to_pdf(image_paths, output_path=None, page_size='A4') -> str:
    """
    Create a PDF from a list of image file paths. Each image is placed centered
    on a page with the given `page_size` ('A4' or 'Letter'). If `output_path`
    is None, saves to ./downloads/pdf/merged_images_YYYY_MM_DD_HH_MM.pdf and
    returns the filename.
    """
    sizes = {
        'A4': (595, 842),    # points at 72 DPI
        'Letter': (612, 792),
    }
    if page_size not in sizes:
        page_size = 'A4'
    page_w, page_h = sizes[page_size]

    download_dir = './downloads/pdf'
    if not os.path.exists(download_dir):
        os.makedirs(download_dir)

    if output_path is None:
        now = _dt.now()
        filename = now.strftime('merged_images_%Y_%m_%d_%H_%M.pdf')
        output_path = os.path.join(download_dir, filename)
    else:
        filename = os.path.basename(output_path)

    try:
        canvases = []
        for p in image_paths:
            im = Image.open(p)
            # convert to RGB (PDF doesn't support alpha)
            if im.mode in ('RGBA', 'LA'):
                bg = Image.new('RGB', im.size, (255,255,255))
                bg.paste(im, mask=im.split()[-1])
                im = bg
            else:
                im = im.convert('RGB')

            # scale to fit within page with small margin
            margin = 20
            max_w = page_w - margin * 2
            max_h = page_h - margin * 2
            scale = min(max_w / im.width, max_h / im.height, 1.0)
            new_w = int(im.width * scale)
            new_h = int(im.height * scale)
            im_resized = im.resize((new_w, new_h), Image.LANCZOS)

            # create page canvas and paste centered
            canvas = Image.new('RGB', (page_w, page_h), (255,255,255))
            paste_x = (page_w - new_w) // 2
            paste_y = (page_h - new_h) // 2
            canvas.paste(im_resized, (paste_x, paste_y))
            canvases.append(canvas)

        if not canvases:
            raise Exception('No images provided')

        first, rest = canvases[0], canvases[1:]
        first.save(output_path, save_all=True, append_images=rest)
        return filename
    except Exception as e:
        raise Exception(f'Image->PDF merge failed: {e}')


def grid_pdf(input_pdf_path, output_path=None) -> str:
    """
    Create a 2x2 grid PDF where all 4 cells contain a scaled copy of the input PDF's first page.
    Output is an A4 page. If output_path is None, saves to ./downloads/pdf/grid4_YYYY_MM_DD_HH_MM.pdf
    and returns the filename.
    """
    download_dir = './downloads/pdf'
    if not os.path.exists(download_dir):
        os.makedirs(download_dir)

    if output_path is None:
        now = _dt.now()
        filename = now.strftime('grid4_%Y_%m_%d_%H_%M.pdf')
        output_path = os.path.join(download_dir, filename)
    else:
        filename = os.path.basename(output_path)

    try:
        from pypdf import Transformation
        
        # read input PDF
        reader = PdfReader(input_pdf_path)
        if len(reader.pages) == 0:
            raise Exception('Input PDF has no pages')

        first_page = reader.pages[0]
        
        # A4 landscape dimensions in points
        a4_w, a4_h = 842, 595
        cell_w, cell_h = a4_w / 2, a4_h / 2
        
        # get input page dimensions
        input_w = float(first_page.mediabox.width)
        input_h = float(first_page.mediabox.height)
        
        # scale to fit in each cell with a small margin
        margin = 10
        max_w = cell_w - margin * 2
        max_h = cell_h - margin * 2
        scale = min(max_w / input_w, max_h / input_h, 1.0)
        
        # create output page and add 4 scaled copies
        writer = PdfWriter()
        output_page = writer.add_blank_page(width=a4_w, height=a4_h)
        
        # place in each of the 4 cells (2x2 grid)
        positions = [
            (margin, a4_h - cell_h + (cell_h - input_h * scale) / 2),  # top-left
            (cell_w + margin, a4_h - cell_h + (cell_h - input_h * scale) / 2),  # top-right
            (margin, (cell_h - input_h * scale) / 2),  # bottom-left
            (cell_w + margin, (cell_h - input_h * scale) / 2),  # bottom-right
        ]
        
        for x, y in positions:
            transform = Transformation().scale(scale).translate(x, y)
            output_page.merge_transformed_page(first_page, transform)
        
        with open(output_path, 'wb') as f:
            writer.write(f)
        
        return filename
    except Exception as e:
        raise Exception(f'Grid PDF generation failed: {e}')


def grid2_pdf(input_pdf_path, output_path=None) -> str:
    """
    Create a 1x2 horizontal grid PDF where both cells contain a scaled copy of the input PDF's first page.
    Output is an A4 page. If output_path is None, saves to ./downloads/pdf/grid2_YYYY_MM_DD_HH_MM.pdf
    and returns the filename.
    """
    download_dir = './downloads/pdf'
    if not os.path.exists(download_dir):
        os.makedirs(download_dir)

    if output_path is None:
        now = _dt.now()
        filename = now.strftime('grid2_%Y_%m_%d_%H_%M.pdf')
        output_path = os.path.join(download_dir, filename)
    else:
        filename = os.path.basename(output_path)

    try:
        from pypdf import Transformation
        
        # read input PDF
        reader = PdfReader(input_pdf_path)
        if len(reader.pages) == 0:
            raise Exception('Input PDF has no pages')

        first_page = reader.pages[0]
        
        # A4 landscape dimensions in points
        a4_w, a4_h = 842, 595
        cell_w = a4_w / 2  # 2 cells horizontally
        cell_h = a4_h      # 1 cell vertically
        
        # get input page dimensions
        input_w = float(first_page.mediabox.width)
        input_h = float(first_page.mediabox.height)
        
        # scale to fit in each cell with a small margin
        margin = 10
        max_w = cell_w - margin * 2
        max_h = cell_h - margin * 2
        scale = min(max_w / input_w, max_h / input_h, 1.0)
        
        # create output page and add 2 scaled copies side by side
        writer = PdfWriter()
        output_page = writer.add_blank_page(width=a4_w, height=a4_h)
        
        # place in each of the 2 cells (1x2 horizontal grid)
        positions = [
            (margin, (a4_h - input_h * scale) / 2),  # left
            (cell_w + margin, (a4_h - input_h * scale) / 2),  # right
        ]
        
        for x, y in positions:
            transform = Transformation().scale(scale).translate(x, y)
            output_page.merge_transformed_page(first_page, transform)
        
        with open(output_path, 'wb') as f:
            writer.write(f)
        
        return filename
    except Exception as e:
        raise Exception(f'Grid2 PDF generation failed: {e}')


# Letter, in points at 72 DPI
LETTER_LANDSCAPE = (792, 612)
LETTER_PORTRAIT = (612, 792)


def _matches_sheet(page, sheet_w, sheet_h, tol=1.0):
    """True if `page` is already exactly the sheet size, unrotated, origin at (0,0)."""
    box = page.mediabox
    try:
        rotation = int(page.get('/Rotate') or 0) % 360
    except Exception:
        rotation = 0
    return (
        rotation == 0
        and abs(float(box.left)) <= tol
        and abs(float(box.bottom)) <= tol
        and abs(float(box.width) - sheet_w) <= tol
        and abs(float(box.height) - sheet_h) <= tol
    )


def pdf_page_orientations(input_pdf_path):
    """
    Per-page effective dimensions and orientation for a PDF, without rasterizing
    anything. Any /Rotate is folded in, so 'landscape' is what a reader sees.
    Returns a list of {'width', 'height', 'landscape'}.
    """
    try:
        reader = PdfReader(input_pdf_path)
        out = []
        for page in reader.pages:
            box = page.mediabox
            w = float(box.width)
            h = float(box.height)
            try:
                rotation = int(page.get('/Rotate') or 0) % 360
            except Exception:
                rotation = 0
            if rotation in (90, 270):
                w, h = h, w
            out.append({'width': w, 'height': h, 'landscape': w > h})
        return out
    except Exception as e:
        raise Exception(f'Could not read page sizes: {e}')


def _place_page(sheet, page, box_x, box_y, box_w, box_h, margin=0, rotate_landscape=False):
    """
    Scale `page` down/up to fit the given rect on `sheet` and center it there.

    With `rotate_landscape`, a landscape page going into a portrait-shaped rect is
    turned 90 degrees first, which lets it fill the rect far better than shrinking
    it to fit the narrow width would (roughly 1.3-1.4x larger).
    Returns True if the page was placed.
    """
    from pypdf import Transformation

    # bake any /Rotate into the content so the visual orientation is kept
    page.transfer_rotation_to_content()

    box = page.mediabox
    src_w = float(box.width)
    src_h = float(box.height)
    avail_w = box_w - margin * 2
    avail_h = box_h - margin * 2
    if src_w <= 0 or src_h <= 0 or avail_w <= 0 or avail_h <= 0:
        return False

    # only worth turning a wide page when the target cell is taller than it is wide
    turn = rotate_landscape and src_w > src_h and box_h > box_w

    transform = Transformation().translate(-float(box.left), -float(box.bottom))
    if turn:
        # rotate 90 degrees counter-clockwise about the origin, then push the
        # result back into the positive quadrant; width and height swap over
        transform = transform.rotate(90).translate(src_h, 0)
        eff_w, eff_h = src_h, src_w
    else:
        eff_w, eff_h = src_w, src_h

    scale = min(avail_w / eff_w, avail_h / eff_h)
    x = box_x + (box_w - eff_w * scale) / 2
    y = box_y + (box_h - eff_h * scale) / 2

    transform = transform.scale(scale).translate(x, y)
    sheet.merge_transformed_page(page, transform)
    return True


def _nup_pages_pdf(entries, sheet_size, cols, rows, prefix, label, output_path=None) -> str:
    """
    Shared engine behind the N-up tools: lay the pages of `entries` into a
    `cols` x `rows` grid on `sheet_size` sheets, concatenated in entry order.

    `entries` is a list of dicts
    {'path': <pdf path>, 'already_2up': <bool>, 'skip_pages': [<0-based indices>],
     'rotate_landscape': <bool>}
    (a bare path string is also accepted, taking the defaults):
      - already_2up False: pages fill the grid cells in reading order, left to
        right then top to bottom, each scaled to fit its cell.
      - already_2up True: the file is assumed to be laid out in this grid already,
        so its pages are passed through one per sheet and only scaled/centered onto
        the sheet size when they aren't that size already.
      - skip_pages: pages dropped before anything else happens, so the pages that
        remain re-flow into the grid.
      - rotate_landscape (default True): landscape pages are turned 90 degrees when
        placed into a taller-than-wide cell, so they fill it instead of being shrunk
        to its narrow width. Portrait pages are never touched. Ignored for
        already_2up files, whose pages already occupy a whole sheet.

    Pages flow continuously across files: if one reading ends part-way through a
    sheet, the next reading carries on filling the remaining cells, so no blank
    cells appear between readings. The only exceptions are an already_2up page (it
    needs a whole sheet, so any part-filled sheet is closed out first) and the very
    last sheet of the document.

    If output_path is None, saves to ./downloads/pdf/<prefix>_YYYY_MM_DD_HH_MM.pdf
    and returns the filename.
    """
    download_dir = './downloads/pdf'
    if not os.path.exists(download_dir):
        os.makedirs(download_dir)

    if output_path is None:
        now = _dt.now()
        filename = now.strftime(prefix + '_%Y_%m_%d_%H_%M.pdf')
        output_path = os.path.join(download_dir, filename)
    else:
        filename = os.path.basename(output_path)

    if not entries:
        raise Exception('No files provided')

    try:
        sheet_w, sheet_h = sheet_size
        cell_w, cell_h = sheet_w / cols, sheet_h / rows
        per_sheet = cols * rows
        margin = 10

        writer = PdfWriter()
        # cells waiting to be written out, as (page, rotate_landscape) so a page
        # carried over into the next file keeps its own file's rotation setting
        pending = []

        def flush_pending():
            """Write out the part-filled sheet held in `pending`, if any."""
            if not pending:
                return
            sheet = writer.add_blank_page(width=sheet_w, height=sheet_h)
            for slot, (page, turn) in enumerate(pending):
                col = slot % cols
                row = slot // cols
                # PDF origin is bottom-left, so row 0 sits at the top of the sheet
                x = col * cell_w
                y = sheet_h - (row + 1) * cell_h
                _place_page(sheet, page, x, y, cell_w, cell_h, margin, turn)
            pending.clear()

        for entry in entries:
            if isinstance(entry, dict):
                path = entry.get('path')
                already_2up = bool(entry.get('already_2up'))
                skip_raw = entry.get('skip_pages') or []
                turn = entry.get('rotate_landscape')
                turn = True if turn is None else bool(turn)
            else:
                path, already_2up, skip_raw, turn = entry, False, [], True

            skip = set()
            for s in skip_raw:
                try:
                    skip.add(int(s))
                except (TypeError, ValueError):
                    continue

            reader = PdfReader(path)
            # drop ignored pages up front so the rest re-flow into the grid
            pages = [p for i, p in enumerate(reader.pages) if i not in skip]
            if not pages:
                continue

            if already_2up:
                # these pages each need a whole sheet, so they can't share one with
                # pending cells -- close that sheet out first
                flush_pending()
                # keep the existing layout, only normalize the sheet size
                for page in pages:
                    if _matches_sheet(page, sheet_w, sheet_h):
                        writer.add_page(page)
                        continue
                    sheet = writer.add_blank_page(width=sheet_w, height=sheet_h)
                    _place_page(sheet, page, 0, 0, sheet_w, sheet_h)
            else:
                for page in pages:
                    pending.append((page, turn))
                    if len(pending) == per_sheet:
                        flush_pending()

        # whatever is left over lands on a final part-filled sheet
        flush_pending()

        if len(writer.pages) == 0:
            raise Exception('No pages left to place (every page was ignored, or the inputs are empty)')

        with open(output_path, 'wb') as f:
            writer.write(f)

        return filename
    except Exception as e:
        raise Exception(f'{label} PDF generation failed: {e}')


def grid2_pages_pdf(entries, output_path=None) -> str:
    """
    2-up: two pages side by side on each Letter-landscape (792x612) sheet.
    See _nup_pages_pdf for the `entries` format and the flow rules.
    """
    return _nup_pages_pdf(entries, LETTER_LANDSCAPE, 2, 1, 'grid2pages', '2-up', output_path)


def grid4_pages_pdf(entries, output_path=None) -> str:
    """
    4-up: a 2x2 grid of pages on each Letter-portrait (612x792) sheet, filled left
    to right then top to bottom. A portrait Letter source page lands at almost
    exactly half scale, so this wastes very little of the sheet.
    See _nup_pages_pdf for the `entries` format and the flow rules.
    """
    return _nup_pages_pdf(entries, LETTER_PORTRAIT, 2, 2, 'grid4pages', '4-up', output_path)


def extract_pdf_pages(input_pdf_path, keep_pages, output_path=None) -> str:
    """
    Write a new PDF holding only `keep_pages` (0-based indices), in ascending page
    order. Pages are copied as they are -- original size, rotation and content are
    untouched -- so this is lossless page selection, not a re-layout.
    Duplicate and out-of-range indices are ignored.
    If output_path is None, saves to ./downloads/pdf/pages_YYYY_MM_DD_HH_MM.pdf
    and returns the filename.
    """
    download_dir = './downloads/pdf'
    if not os.path.exists(download_dir):
        os.makedirs(download_dir)

    if output_path is None:
        now = _dt.now()
        filename = now.strftime('pages_%Y_%m_%d_%H_%M.pdf')
        output_path = os.path.join(download_dir, filename)
    else:
        filename = os.path.basename(output_path)

    try:
        reader = PdfReader(input_pdf_path)
        total = len(reader.pages)
        if total == 0:
            raise Exception('Input PDF has no pages')

        wanted = set()
        for p in keep_pages or []:
            try:
                idx = int(p)
            except (TypeError, ValueError):
                continue
            if 0 <= idx < total:
                wanted.add(idx)

        if not wanted:
            raise Exception('No pages selected')

        writer = PdfWriter()
        for i in sorted(wanted):
            writer.add_page(reader.pages[i])

        with open(output_path, 'wb') as f:
            writer.write(f)

        return filename
    except Exception as e:
        raise Exception(f'Page selection failed: {e}')


def generate_pdf_thumbnails(input_pdf_path, zoom=0.25):
    """
    Return a list of thumbnail PNGs (base64 data URIs) and page sizes (width,height in points).
    """
    try:
        doc = fitz.open(input_pdf_path)
        thumbs = []
        sizes = []
        for page in doc:
            mat = fitz.Matrix(zoom, zoom)
            pix = page.get_pixmap(matrix=mat, alpha=False)
            img_bytes = pix.tobytes('png')
            b64 = base64.b64encode(img_bytes).decode('ascii')
            data_uri = f"data:image/png;base64,{b64}"
            thumbs.append(data_uri)
            # page.rect gives points (72 DPI)
            sizes.append({'width': page.rect.width, 'height': page.rect.height})
        doc.close()
        return thumbs, sizes
    except Exception as e:
        raise Exception(f'Thumbnail generation failed: {e}')


def generate_pdf_page_image(input_pdf_path, page_index, zoom=2.0):
    """
    Generate a single page PNG data URI at specified zoom (higher = crisper text).
    Returns (data_uri, width, height)
    """
    try:
        doc = fitz.open(input_pdf_path)
        if page_index < 0 or page_index >= doc.page_count:
            doc.close()
            raise Exception('Invalid page index')
        page = doc[page_index]
        mat = fitz.Matrix(zoom, zoom)
        pix = page.get_pixmap(matrix=mat, alpha=False)
        img_bytes = pix.tobytes('png')
        b64 = base64.b64encode(img_bytes).decode('ascii')
        data_uri = f"data:image/png;base64,{b64}"
        w = int(page.rect.width * zoom)
        h = int(page.rect.height * zoom)
        doc.close()
        return data_uri, w, h
    except Exception as e:
        raise Exception(f'Page image generation failed: {e}')


def apply_pdf_redactions(input_pdf_path, redactions, output_path=None) -> str:
    """
    Apply redactions to `input_pdf_path`.
    `redactions` should be a dict mapping page_index (0-based) to list of boxes
    where each box is {x:0..1, y:0..1, w:0..1, h:0..1} normalized to page dimensions.
    Saves to downloads/pdf/redacted_YYYY_MM_DD_HH_MM.pdf by default and returns filename.
    """
    download_dir = './downloads/pdf'
    if not os.path.exists(download_dir):
        os.makedirs(download_dir)

    if output_path is None:
        now = _dt.now()
        filename = now.strftime('redacted_%Y_%m_%d_%H_%M.pdf')
        output_path = os.path.join(download_dir, filename)
    else:
        filename = os.path.basename(output_path)

    try:
        doc = fitz.open(input_pdf_path)
        for p_idx_raw, boxes in redactions.items():
            try:
                p_idx = int(p_idx_raw)
            except Exception:
                # skip non-integer page keys
                continue
            if p_idx < 0 or p_idx >= doc.page_count:
                continue
            page = doc[p_idx]
            pw = page.rect.width
            ph = page.rect.height
            # ensure boxes is a list
            if not isinstance(boxes, (list, tuple)):
                continue
            for b in boxes:
                # normalized coords -> PDF points
                try:
                    x = float(b.get('x', 0)) * pw
                    y = float(b.get('y', 0)) * ph
                    w = float(b.get('w', 0)) * pw
                    h = float(b.get('h', 0)) * ph
                except Exception:
                    continue
                # ensure positive sizes
                if w <= 0 or h <= 0:
                    continue
                # fitz.Rect expects (x0,y0,x1,y1) with origin top-left
                r = fitz.Rect(x, y, x + w, y + h)
                page.add_redact_annot(r, fill=(0, 0, 0))
            # apply redactions for this page
            page.apply_redactions()

        doc.save(output_path)
        doc.close()
        return filename
    except Exception as e:
        raise Exception(f'Redaction failed: {e}')
