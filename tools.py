import yt_dlp
import os
import qrcode
from datetime import datetime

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
