import yt_dlp
import os
import qrcode
from datetime import datetime
from PIL import Image, ImageOps, ImageDraw
from datetime import datetime as _dt
from pypdf import PdfReader, PdfWriter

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
