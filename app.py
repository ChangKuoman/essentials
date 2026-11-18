from flask import Flask, render_template, request, jsonify
from tools import descargar_audio_con_metadatos, descargar_video, generar_qr, generar_qr_with_logo, decode_qr_from_image
from tools import video_info, video_to_gif, MAX_GIF_SECONDS
import os
import json
import tempfile
from tools import merge_pdfs
from flask import send_file, send_from_directory
from tools import merge_images_to_pdf, grid_pdf, grid2_pdf, grid2_pages_pdf, grid4_pages_pdf, generate_pdf_thumbnails, generate_pdf_page_image, apply_pdf_redactions, pdf_page_orientations, extract_pdf_pages

app = Flask(__name__)

@app.route('/')
def hello():
    return render_template('index.html')

@app.route('/download-mp3', methods=['POST'])
def download_mp3():
    try:
        data = request.get_json()
        url = data.get('url')
        
        if not url:
            return jsonify({'error': 'No URL provided'}), 400
        
        descargar_audio_con_metadatos(url)
        return jsonify({'success': True, 'message': 'Download completed'}), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/download-mp4', methods=['POST'])
def download_mp4():
    try:
        data = request.get_json()
        url = data.get('url')
        
        if not url:
            return jsonify({'error': 'No URL provided'}), 400
        
        descargar_video(url)
        return jsonify({'success': True, 'message': 'Download completed'}), 200
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/generate-qr', methods=['POST'])
def generate_qr_route():
    try:
        data = request.get_json()
        text = data.get('text') if data else None
        if not text:
            return jsonify({'error': 'No text provided'}), 400

        filename = generar_qr(text)
        return jsonify({'success': True, 'filename': filename, 'path': os.path.join('downloads','qr', filename)}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/generate-qr-logo', methods=['POST'])
def generate_qr_logo_route():
    try:
        if 'logo' not in request.files:
            return jsonify({'error': 'No logo image uploaded'}), 400
        logo_file = request.files['logo']
        text = request.form.get('text')
        if not text:
            return jsonify({'error': 'No text provided'}), 400

        # save uploaded logo to temp file
        tmp_logo = tempfile.NamedTemporaryFile(delete=False, suffix=os.path.splitext(logo_file.filename)[1] or '.png')
        logo_file.save(tmp_logo.name)
        tmp_logo.close()

        filename = generar_qr_with_logo(text, tmp_logo.name)

        # cleanup logo temp
        try:
            os.unlink(tmp_logo.name)
        except Exception:
            pass

        return jsonify({'success': True, 'filename': filename, 'path': os.path.join('downloads','qr', filename)}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/video-info', methods=['POST'])
def video_info_route():
    """Duration and dimensions of an uploaded video, used to prefill the GIF form."""
    try:
        if 'video' not in request.files:
            return jsonify({'error': 'No video uploaded'}), 400

        video_file = request.files['video']
        suffix = os.path.splitext(video_file.filename or '')[1] or '.mp4'
        tmp = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
        video_file.save(tmp.name)
        tmp.close()

        try:
            info = video_info(tmp.name)
        finally:
            try:
                os.unlink(tmp.name)
            except Exception:
                pass

        return jsonify({'success': True, 'info': info, 'max_seconds': MAX_GIF_SECONDS}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/video-to-gif', methods=['POST'])
def video_to_gif_route():
    """Convert a slice of an uploaded video into an animated GIF."""
    try:
        if 'video' not in request.files:
            return jsonify({'error': 'No video uploaded'}), 400

        video_file = request.files['video']
        suffix = os.path.splitext(video_file.filename or '')[1] or '.mp4'
        tmp = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
        video_file.save(tmp.name)
        tmp.close()

        try:
            filename = video_to_gif(
                tmp.name,
                start=request.form.get('start', 0),
                duration=request.form.get('duration'),
                fps=request.form.get('fps', 12),
                width=request.form.get('width', 480),
            )
        finally:
            try:
                os.unlink(tmp.name)
            except Exception:
                pass

        out_path = os.path.join('downloads', 'gif', filename)
        return jsonify({
            'success': True,
            'filename': filename,
            'path': out_path,
            'size_bytes': os.path.getsize(out_path),
            'preview_url': '/preview-gif/' + filename,
        }), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/preview-gif/<filename>')
def preview_gif_route(filename):
    """Serve a generated GIF back so the modal can show it."""
    # only ever serve our own generated names out of the one folder
    if os.path.basename(filename) != filename or not filename.lower().endswith('.gif'):
        return jsonify({'error': 'Not found'}), 404
    gif_dir = os.path.abspath(os.path.join('downloads', 'gif'))
    return send_from_directory(gif_dir, filename)


@app.route('/read-qr', methods=['POST'])
def read_qr_route():
    """Decode QR codes from an uploaded or pasted image."""
    try:
        if 'image' not in request.files:
            return jsonify({'error': 'No image uploaded'}), 400

        image_file = request.files['image']
        suffix = os.path.splitext(image_file.filename or '')[1] or '.png'
        tmp = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
        image_file.save(tmp.name)
        tmp.close()

        try:
            results = decode_qr_from_image(tmp.name)
        finally:
            try:
                os.unlink(tmp.name)
            except Exception:
                pass

        return jsonify({'success': True, 'results': results, 'count': len(results)}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/merge-pdf', methods=['POST'])
def merge_pdf_route():
    try:
        files = request.files.getlist('files')
        if not files:
            return jsonify({'error': 'No files uploaded'}), 400

        # save uploaded files to temporary paths in provided order
        tmp_paths = []
        for f in files:
            tmp = tempfile.NamedTemporaryFile(delete=False, suffix='.pdf')
            f.save(tmp.name)
            tmp.close()
            tmp_paths.append(tmp.name)

        # prepare output path in downloads/pdf
        now = tempfile._get_candidate_names().__iter__()
        # use tools.merge_pdfs default output inside function
        filename = merge_pdfs(tmp_paths)
        out_path = os.path.join('downloads', 'pdf', filename)

        # cleanup temp input files
        for p in tmp_paths:
            try:
                os.unlink(p)
            except Exception:
                pass

        # Return JSON with saved filename/path (frontend should not auto-download)
        return jsonify({'success': True, 'filename': filename, 'path': os.path.join('downloads','pdf', filename)}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/images-to-pdf', methods=['POST'])
def images_to_pdf_route():
    try:
        files = request.files.getlist('images')
        if not files:
            return jsonify({'error': 'No images uploaded'}), 400

        tmp_paths = []
        for f in files:
            suffix = os.path.splitext(f.filename)[1] or '.png'
            tmp = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
            f.save(tmp.name)
            tmp.close()
            tmp_paths.append(tmp.name)

        page_size = request.form.get('pagesize', 'A4')
        filename = merge_images_to_pdf(tmp_paths, page_size=page_size)
        out_path = os.path.join('downloads', 'pdf', filename)

        # cleanup temp input files
        for p in tmp_paths:
            try:
                os.unlink(p)
            except Exception:
                pass

        return jsonify({'success': True, 'filename': filename, 'path': os.path.join('downloads','pdf', filename)}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/redact-upload', methods=['POST'])
def redact_upload_route():
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file uploaded'}), 400
        pdf_file = request.files['file']
        if not pdf_file.filename.lower().endswith('.pdf'):
            return jsonify({'error': 'File must be a PDF'}), 400

        tmp = tempfile.NamedTemporaryFile(delete=False, suffix='.pdf')
        pdf_file.save(tmp.name)
        tmp.close()

        thumbs, sizes = generate_pdf_thumbnails(tmp.name, zoom=0.25)

        # Return thumbnails, sizes and temp path for later redaction
        return jsonify({'success': True, 'tmp_path': tmp.name, 'thumbnails': thumbs, 'sizes': sizes}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/redact-page-image', methods=['POST'])
def redact_page_image_route():
    try:
        data = request.get_json()
        tmp_path = data.get('tmp_path')
        page = int(data.get('page', 0))
        zoom = float(data.get('zoom', 2.0))
        if not tmp_path:
            return jsonify({'error': 'Missing tmp_path'}), 400

        data_uri, w, h = generate_pdf_page_image(tmp_path, page, zoom=zoom)
        return jsonify({'success': True, 'data_uri': data_uri, 'width': w, 'height': h}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/apply-redactions', methods=['POST'])
def apply_redactions_route():
    try:
        data = request.get_json()
        tmp_path = data.get('tmp_path')
        redactions = data.get('redactions')
        if not tmp_path or not redactions:
            return jsonify({'error': 'Missing data'}), 400

        filename = apply_pdf_redactions(tmp_path, redactions)

        # cleanup temp input
        try:
            os.unlink(tmp_path)
        except Exception:
            pass

        return jsonify({'success': True, 'filename': filename, 'path': os.path.join('downloads','pdf', filename)}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/grid-pdf', methods=['POST'])
def grid_pdf_route():
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file uploaded'}), 400

        pdf_file = request.files['file']
        if not pdf_file.filename.lower().endswith('.pdf'):
            return jsonify({'error': 'File must be a PDF'}), 400

        # save uploaded PDF to temp
        tmp = tempfile.NamedTemporaryFile(delete=False, suffix='.pdf')
        pdf_file.save(tmp.name)
        tmp.close()

        filename = grid_pdf(tmp.name)

        # cleanup temp file
        try:
            os.unlink(tmp.name)
        except Exception:
            pass

        return jsonify({'success': True, 'filename': filename, 'path': os.path.join('downloads','pdf', filename)}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/grid2-pdf', methods=['POST'])
def grid2_pdf_route():
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file uploaded'}), 400

        pdf_file = request.files['file']
        if not pdf_file.filename.lower().endswith('.pdf'):
            return jsonify({'error': 'File must be a PDF'}), 400

        # save uploaded PDF to temp
        tmp = tempfile.NamedTemporaryFile(delete=False, suffix='.pdf')
        pdf_file.save(tmp.name)
        tmp.close()

        filename = grid2_pdf(tmp.name)

        # cleanup temp file
        try:
            os.unlink(tmp.name)
        except Exception:
            pass

        return jsonify({'success': True, 'filename': filename, 'path': os.path.join('downloads','pdf', filename)}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/pdf-page-info', methods=['POST'])
def pdf_page_info_route():
    """
    Page counts and orientations for one or more PDFs, in upload order. Cheap
    (no rasterizing) so it can run as soon as files are chosen, to flag which
    readings are landscape.
    """
    try:
        files = request.files.getlist('files')
        if not files:
            return jsonify({'error': 'No files uploaded'}), 400

        info = []
        for f in files:
            if not f.filename.lower().endswith('.pdf'):
                info.append({'error': 'Not a PDF', 'pages': 0, 'landscape_count': 0})
                continue

            tmp = tempfile.NamedTemporaryFile(delete=False, suffix='.pdf')
            f.save(tmp.name)
            tmp.close()
            try:
                orientations = pdf_page_orientations(tmp.name)
                info.append({
                    'pages': len(orientations),
                    'landscape': [o['landscape'] for o in orientations],
                    'landscape_count': sum(1 for o in orientations if o['landscape']),
                })
            except Exception as e:
                info.append({'error': str(e), 'pages': 0, 'landscape_count': 0})
            finally:
                try:
                    os.unlink(tmp.name)
                except Exception:
                    pass

        return jsonify({'success': True, 'info': info}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/pdf-thumbnails', methods=['POST'])
def pdf_thumbnails_route():
    """Page thumbnails for a single PDF, used to pick pages to ignore."""
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file uploaded'}), 400

        pdf_file = request.files['file']
        if not pdf_file.filename.lower().endswith('.pdf'):
            return jsonify({'error': 'File must be a PDF'}), 400

        tmp = tempfile.NamedTemporaryFile(delete=False, suffix='.pdf')
        pdf_file.save(tmp.name)
        tmp.close()

        try:
            thumbs, sizes = generate_pdf_thumbnails(tmp.name, zoom=0.25)
        finally:
            try:
                os.unlink(tmp.name)
            except Exception:
                pass

        return jsonify({'success': True, 'thumbnails': thumbs, 'sizes': sizes}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


def _json_list_field(name):
    """Read a JSON array out of a form field, tolerating missing/malformed values."""
    try:
        value = json.loads(request.form.get(name) or '[]')
        return value if isinstance(value, list) else []
    except Exception:
        return []


def _run_nup_route(generator):
    """
    Shared request handling for the N-up tools: multiple PDFs plus per-file
    "already laid out", "ignore these pages" and "turn landscape pages" settings,
    all aligned to the uploaded file order.
    """
    files = request.files.getlist('files')
    if not files:
        return jsonify({'error': 'No files uploaded'}), 400

    for f in files:
        if not f.filename.lower().endswith('.pdf'):
            return jsonify({'error': f'File must be a PDF: {f.filename}'}), 400

    flags = _json_list_field('already_2up')
    skips = _json_list_field('skip_pages')
    turns = _json_list_field('rotate_landscape')

    # save uploaded PDFs to temporary paths in provided order
    tmp_paths = []
    entries = []
    for i, f in enumerate(files):
        tmp = tempfile.NamedTemporaryFile(delete=False, suffix='.pdf')
        f.save(tmp.name)
        tmp.close()
        tmp_paths.append(tmp.name)
        skip = skips[i] if i < len(skips) and isinstance(skips[i], list) else []
        entries.append({
            'path': tmp.name,
            'already_2up': bool(flags[i]) if i < len(flags) else False,
            'skip_pages': skip,
            'rotate_landscape': bool(turns[i]) if i < len(turns) else True,
        })

    try:
        filename = generator(entries)
    finally:
        # cleanup temp input files
        for p in tmp_paths:
            try:
                os.unlink(p)
            except Exception:
                pass

    return jsonify({'success': True, 'filename': filename, 'path': os.path.join('downloads','pdf', filename)}), 200


@app.route('/grid2-pages-pdf', methods=['POST'])
def grid2_pages_pdf_route():
    try:
        return _run_nup_route(grid2_pages_pdf)
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/grid4-pages-pdf', methods=['POST'])
def grid4_pages_pdf_route():
    try:
        return _run_nup_route(grid4_pages_pdf)
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/select-pages-pdf', methods=['POST'])
def select_pages_pdf_route():
    """Write out a PDF containing only the pages the user chose to keep."""
    try:
        if 'file' not in request.files:
            return jsonify({'error': 'No file uploaded'}), 400

        pdf_file = request.files['file']
        if not pdf_file.filename.lower().endswith('.pdf'):
            return jsonify({'error': 'File must be a PDF'}), 400

        try:
            keep = json.loads(request.form.get('keep_pages') or '[]')
            if not isinstance(keep, list):
                keep = []
        except Exception:
            keep = []

        if not keep:
            return jsonify({'error': 'No pages selected to keep'}), 400

        tmp = tempfile.NamedTemporaryFile(delete=False, suffix='.pdf')
        pdf_file.save(tmp.name)
        tmp.close()

        try:
            filename = extract_pdf_pages(tmp.name, keep)
        finally:
            try:
                os.unlink(tmp.name)
            except Exception:
                pass

        return jsonify({'success': True, 'filename': filename, 'path': os.path.join('downloads','pdf', filename)}), 200
    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True)
