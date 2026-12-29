"""Seoul Wander. Python 3.9+ local static server, optional Wi-Fi mode."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from pathlib import Path
import argparse, socket, webbrowser

def main():
    ap=argparse.ArgumentParser(description="Seoul Wander")
    ap.add_argument('--lan',action='store_true',help='같은 네트워크에서도 접속할 수 있도록 허용')
    ap.add_argument('--port',type=int,default=8917)
    ap.add_argument('--no-browser',action='store_true')
    args=ap.parse_args()
    directory=Path(__file__).resolve().parent/'site'/'dist'
    if not (directory/'index.html').exists():
        raise SystemExit('게임 폴더를 찾을 수 없습니다. 압축을 모두 풀어 주세요.')
    handler=partial(SimpleHTTPRequestHandler,directory=str(directory))
    with ThreadingHTTPServer(('0.0.0.0' if args.lan else '127.0.0.1',args.port),handler) as server:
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
