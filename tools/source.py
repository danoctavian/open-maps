from pathlib import Path
from hashlib import sha256
from urllib.request import urlretrieve
from zipfile import ZipFile

def source(file, url, digest):
    path = Path('.cache') / file
    path.parent.mkdir(exist_ok=True)
    if not path.exists():
        urlretrieve(url, path)
    if sha256(path.read_bytes()).hexdigest() != digest:
        raise ValueError(f'Unexpected checksum for {path}. Remove cached file or review upstream changes.')
    return ZipFile(path)
