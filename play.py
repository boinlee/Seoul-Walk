"""Seoul Wander. Python 3.9+ local static server, optional Wi-Fi mode."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from pathlib import Path
import argparse, socket, webbrowser

# This endpoint is local to play.py. Rooms have no history or user accounts.
import json
import math
import re
import threading
import time
import subprocess
import tempfile

rendering = threading.Lock()

players = {}
lock = threading.Lock()


class WanderServer(SimpleHTTPRequestHandler):
    def end_headers(self):
        # Revalidate edited modules on local reload, as on the public host.
        # Keep the browser cache for the large unchanged textures and meshes.
        if self.path.split('?',1)[0].endswith(('.js','.css','.html','.json')):
            self.send_header('Cache-Control','no-cache')
        super().end_headers()

    def do_GET(self):
        if self.path != '/walk/features':
            return super().do_GET()
        self.send_response(200)
        self.send_header('Content-Type','application/json')
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        self.wfile.write(json.dumps({'photos': bool(self.server.nui)}).encode())

    def make_scene(self):
        # Optional local-only SHARP integration. No arbitrary filenames, URLs
        # or command-line flags are taken from the browser.
        host = self.headers.get('Host','')
        if not self.server.nui or host not in {f'127.0.0.1:{self.server.server_port}',
                                               f'localhost:{self.server.server_port}'}:
            return self.send_error(404)
        if self.headers.get('Origin') != 'http://'+host or self.client_address[0]!='127.0.0.1':
            return self.send_error(403)
        if self.headers.get_content_type() not in ('image/jpeg','image/png','image/webp'):
            return self.send_error(415)
        try:
            size=int(self.headers.get('Content-Length','0'))
        except ValueError:
            return self.send_error(400)
        if not 0 < size <= 16*1024*1024:
            return self.send_error(413)
        if not rendering.acquire(blocking=False):
            return self.send_error(409)
        try:
            with tempfile.TemporaryDirectory(prefix='seoul-photo-') as directory:
                root=Path(directory)
                photo=root/'photo'
                photo.write_bytes(self.rfile.read(size))
                model=root/'project'
                cmd=[str(self.server.interpreter),str(Path(__file__).parent/'tools/photo_world.py'),
                     str(photo),str(model),'--nui',str(self.server.nui)]
                subprocess.run(cmd,check=True,timeout=300,stdout=subprocess.DEVNULL)
                data=model/'scene.ply'
                camera=json.loads((model/'camera.json').read_text())
                self.send_response(200)
                self.send_header('Content-Type','application/octet-stream')
                self.send_header('X-Scene-Camera',json.dumps(camera,ensure_ascii=True))
                self.send_header('Content-Length',str(data.stat().st_size))
                self.send_header('Cache-Control','no-store')
                self.end_headers()
                with data.open('rb') as binary:
                    self.copyfile(binary,self.wfile)
        except (subprocess.SubprocessError,ValueError,FileNotFoundError):
            self.send_error(422)
        finally:
            rendering.release()

    def do_POST(self):
        if self.path == '/walk/reconstruct':
            return self.make_scene()
        if self.path != '/walk/positions':
            return self.send_error(404)
        if self.headers.get_content_type() != 'application/json':
            return self.send_error(415)
        if self.headers.get('Origin') != 'http://' + self.headers.get('Host', ''):
            return self.send_error(403)
        try:
            n = int(self.headers.get('Content-Length', '0'))
            if not 0 < n <= 1024:
                raise ValueError()
            data = json.loads(self.rfile.read(n))
            room, uid, pose = data['room'], data['uid'], data['pose']
            if not (re.fullmatch('[0-9A-Z]{6,12}',room) and re.fullmatch('[0-9a-f]{24}',uid)):
                raise ValueError()
            if pose is not None and not (isinstance(pose,list) and len(pose)==5
                and all(type(v) in (float,int) and abs(v)<=1000 and math.isfinite(v) for v in pose)):
                raise ValueError()
        except (KeyError, ValueError, TypeError, OverflowError, RecursionError):
            return self.send_error(400)
        now = time.monotonic()
        with lock:
            for key in [k for k,(_,t) in players.items() if t < now-4]:
                del players[key]
            room_peers = [p for (r,u),(p,t) in players.items() if r==room and u!=uid]
            if pose is None:
                players.pop((room,uid),None)
            elif len(room_peers)>=7 or (len(players)>=128 and (room,uid) not in players):
                return self.send_error(429)
            else:
                players[(room,uid)] = (pose,now)
            reply = json.dumps({u:p for (r,u),(p,t) in players.items() if r==room and u!=uid}).encode()
        self.send_response(200)
        self.send_header('Content-Type','application/json')
        self.send_header('Cache-Control','no-store')
        self.send_header('Content-Length',str(len(reply)))
        self.end_headers()
        self.wfile.write(reply)

    def log_request(self, code='-', size='-'):
        if self.command != 'POST':
            super().log_request(code, size)


def main():
    ap=argparse.ArgumentParser(description="Seoul Wander")
    ap.add_argument('--lan',action='store_true',help='같은 네트워크에서도 접속할 수 있도록 허용')
    ap.add_argument('--port',type=int,default=8917)
    ap.add_argument('--no-browser',action='store_true')
    ap.add_argument('--nui',type=Path,help='사진 변환에 사용할 로컬 NUI Spatial Studio 폴더')
    args=ap.parse_args()
    interpreter=None
    if args.nui:
        if args.lan:
            ap.error('사진 변환은 로컬 모드에서만 지원합니다. --lan을 빼고 실행하세요.')
        args.nui=args.nui.expanduser().resolve()
        interpreter=next((p for p in (args.nui/'.venv/bin/python',args.nui/'.venv/Scripts/python.exe') if p.is_file()),None)
        if not interpreter or not (args.nui/'backend/pipeline.py').is_file():
            ap.error('NUI Spatial Studio 경로와 .venv를 확인하세요.')
    directory=Path(__file__).resolve().parent/'site'/'dist'
    if not (directory/'index.html').exists():
        raise SystemExit('게임 폴더를 찾을 수 없습니다. 압축을 모두 풀어 주세요.')
    handler=partial(WanderServer,directory=str(directory))
    with ThreadingHTTPServer(('0.0.0.0' if args.lan else '127.0.0.1',args.port),handler) as server:
        server.nui,server.interpreter=args.nui,interpreter
        url=f'http://127.0.0.1:{server.server_port}/'
        print('PC',url,flush=True)
        if args.lan:
            with socket.socket(socket.AF_INET,socket.SOCK_DGRAM) as s:
                try:
                    s.connect(('192.0.2.1',9))
                    print(f'Wi-Fi  http://{s.getsockname()[0]}:{server.server_port}/',flush=True)
                except OSError: print('PC의 내부 IP 주소로 접속하세요.')
        if not args.no_browser:webbrowser.open(url)
        print('Ctrl+C로 종료합니다.',flush=True)
        try:server.serve_forever()
        except KeyboardInterrupt:pass
if __name__=='__main__':main()
