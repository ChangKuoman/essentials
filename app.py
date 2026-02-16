from flask import Flask, render_template, request, jsonify
from tools import descargar_audio_con_metadatos, descargar_video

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

if __name__ == '__main__':
    app.run(debug=True)
