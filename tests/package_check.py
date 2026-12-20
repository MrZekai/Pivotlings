"""Verify the shipped game files, playable tracks and streaming layout with Python 3."""
import hashlib
from pathlib import Path
import sys
import zipfile
import struct
project=Path(__file__).resolve().parents[1]
apk=Path(sys.argv[1]) if len(sys.argv)>1 else project/'app/build/outputs/apk/debug/app-debug.apk'
base=project/'app/src/main'
with zipfile.ZipFile(apk) as z:
    assert z.testzip() is None
    local=[p for p in (base/'assets').rglob('*') if p.is_file()]
    for p in local:
        assert z.read(p.relative_to(base).as_posix())==p.read_bytes(),p.name
    assert z.getinfo("assets/encore.m4a").compress_type==zipfile.ZIP_STORED
    assert len(local)==37 and apk.stat().st_size>25*1024**2
    tracks=[z.getinfo(f'assets/radio/{i:02}.ogg') for i in range(1,13)]
    assert len(set(t.CRC for t in tracks))==12
    duration=0
    for t in tracks:
        assert t.compress_type==zipfile.ZIP_STORED
        data=z.read(t)
        assert data[28:35]==b'\x01vorbis'
        channels,rate=struct.unpack_from('<BI',data,39)
        assert channels==2 and rate==44100
        last=data.rfind(b'OggS')
        seconds=struct.unpack_from('<q',data,last+6)[0]/rate
        assert seconds>65
        duration+=seconds
    audio=sum(t.file_size for t in tracks)
    art=z.getinfo('assets/islands.webp').compress_size
    print('Tracks',len(tracks),'seconds',round(duration,2),'audio bytes',audio)
    print('Illustrations',art,'other',apk.stat().st_size-audio-art,'APK',apk.stat().st_size)
    print(hashlib.sha256(apk.read_bytes()).hexdigest())
