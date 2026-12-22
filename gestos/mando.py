import http.client
from threading import Lock, Thread, Condition
from time import monotonic
import re
from http.server import BaseHTTPRequestHandler
from pathlib import Path
from urllib.parse import urlencode, urlsplit
from ipaddress import IPv4Address, IPv4Network

ROOT = Path(__file__).resolve().parent
HOST = '127.0.0.1:8767'

def camera(address):
    url=urlsplit(address if '://' in address else 'http://'+address)
    ip=IPv4Address(url.hostname or '')
    if url.scheme!='http' or not any(ip in IPv4Network(net) for net in
        ('192.168.0.0/16','10.0.0.0/8','172.16.0.0/12')):
        raise ValueError()
    return http.client.HTTPConnection(str(ip),url.port or 8080,timeout=1)

class Stream:
    def __init__(self):
        self.cv=Condition()
        self.address=None
        self.version=0
        self.data=None
        self.count=0

    def pump(self,address,version):
        conn=camera(address)
        try:
            conn.request('GET','/video')
            response=conn.getresponse()
            if response.status!=200: return
            buf=bytearray()
            while version==self.version and monotonic()-self.used<3:
                chunk=response.read1(65536)
                if not chunk: break
                buf.extend(chunk)
                if len(buf)>3000000: break
                end=buf.rfind(b'\xff\xd9')
                if end<0: continue
                start=buf.rfind(b'\xff\xd8',0,end)
                if start>=0:
                    with self.cv:
                        if version!=self.version: return
                        self.data=bytes(buf[start:end+2])
                        self.at=monotonic()
                        self.count+=1
                        self.cv.notify_all()
                del buf[:end+2]
        except (OSError,http.client.HTTPException):
            pass
        finally:
            conn.close()
            with self.cv:
                if version==self.version:
                    self.address=None
                    self.cv.notify_all()

    def get(self,address,previous):
        with self.cv:
            self.used=monotonic()
            if self.address!=address:
                camera(address).close()
                self.version+=1
                self.data=None
                self.address=address
                Thread(target=self.pump,args=(address,self.version),daemon=True).start()
            self.cv.wait_for(lambda: self.address!=address or
                (self.data and self.count!=previous and monotonic()-self.at<.14),.65)
            if self.address==address and self.data and previous!=self.count and monotonic()-self.at<.14:
                return self.data,self.count
        raise ValueError()

stream=Stream()
def snapshot(address):
    conn=camera(address)
    try:
        conn.request('GET','/shot.jpg',headers={'Cache-Control':'no-cache'})
        response=conn.getresponse()
        data=response.read(3_000_001)
        if response.status!=200 or not data.startswith(b'\xff\xd8') or len(data)>3_000_000:
            raise ValueError()
        return data
    finally:
        conn.close()
class Rover:
    token = None
    seq = 0

    def send(self, key):
        conn = http.client.HTTPConnection('192.168.4.1', timeout=.22)
        try:
            if key == 'arm':
                conn.request('GET', '/')
                page = conn.getresponse().read().decode()
                self.token = re.search(r"""['"]X-Rover['"]\s*:\s*['"]([0-9a-f]+)['"]""", page)[1]
                self.seq = 0
                return
            if not self.token:
                raise ValueError()
            self.seq += 1
            conn.request('POST','/orden',urlencode(dict(k=key,n=self.seq,p=50)),
                         {'Content-Type':'application/x-www-form-urlencoded','X-Rover':self.token})
            if conn.getresponse().status != 200:
                raise ValueError()
        finally:
            conn.close()

robot = Rover()
lock=Lock()
latest=0
class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def reply(self,status,data=b'',mime='text/plain',frame=None):
        self.send_response(status)
        self.send_header('Content-Type',mime)
        self.send_header('Content-Length',str(len(data)))
        self.send_header('Cache-Control','no-store')
        if frame is not None: self.send_header('X-Frame',str(frame))
        self.end_headers()
        self.wfile.write(data)
    def do_GET(self):
        if self.path=='/estado':
            conn=http.client.HTTPConnection('192.168.4.1', timeout=.4)
            try:
                conn.request('GET','/distancia')
                return self.reply(200,str(conn.getresponse().status).encode())
            except (OSError,http.client.HTTPException):
                return self.reply(503)
            finally: conn.close()
        name = 'index.html' if self.path=='/' else self.path[1:]
        types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript',
               '.wasm':'application/wasm','.task':'application/octet-stream'}
        path=ROOT/name
        if path.parent!=ROOT or path.suffix not in types or not path.is_file():
            return self.reply(404)
        self.reply(200,path.read_bytes(),types[path.suffix])
    def do_POST(self):
        global latest
        key=self.path[1:]
        if (self.headers.get('Host')!=HOST or self.headers.get('Origin')!='http://'+HOST or
            key not in ('video','foto','arm','x','w','s','q','e','l','r')):
            return self.reply(403)
        try:
            if key=='video':
                data,num=stream.get(self.headers.get('X-Camera',''),int(self.headers.get('X-Frame','0')))
                return self.reply(200,data,'image/jpeg',num)
            if key=='foto':
                return self.reply(200,snapshot(self.headers.get('X-Camera','')),'image/jpeg')
            with lock:
                order=int(self.headers.get('X-Sequence','0'))
                if key!='arm' and order<=latest:
                    return self.reply(409)
                latest=order
                robot.send(key)
                if key=='x' and self.headers.get('X-End')=='1':
                    robot.token=None
        except (OSError,ValueError,TypeError,http.client.HTTPException):
            if key not in ('foto','video'): robot.token=None
            return self.reply(503)
        self.reply(200)

if __name__=='__main__':
    from http.server import ThreadingHTTPServer
    print('Abre http://'+HOST,flush=True)
    ThreadingHTTPServer(('127.0.0.1',8767),Handler).serve_forever()
