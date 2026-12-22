"""Restore the Mandarin voice for Vercel and local installations."""
import hashlib
from pathlib import Path
import shutil
import tarfile
import tempfile
from urllib.request import urlopen

url="https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/vits-zh-hf-fanchen-C.tar.bz2"
sha="523aae3e6cf1bef3c05e2b0105d1ee15d53987a3bb559f78ba84fb7c4f990bd6"
target=Path(__file__).resolve().parents[1]/"study-data"/"voice"
names={"lexicon.txt","tokens.txt","date.fst","number.fst","new_heteronym.fst","vits-zh-hf-fanchen-C.onnx"}
if all((target/n).is_file() and (target/n).stat().st_size for n in names):
    print("Local voice is installed.")
else:
    target.mkdir(parents=True,exist_ok=True)
    with tempfile.TemporaryFile() as temp:
        with urlopen(url,timeout=180) as response:
            shutil.copyfileobj(response,temp)
        temp.seek(0)
        digest=hashlib.sha256()
        for chunk in iter(lambda: temp.read(1024*1024), b""):
            digest.update(chunk)
        if digest.hexdigest()!=sha:
            raise ValueError("Voice download did not match the verified model archive.")
        temp.seek(0)
        with tarfile.open(fileobj=temp,mode="r:bz2") as archive:
            for item in archive:
                name=Path(item.name).name
                if item.isfile() and name in names:
                    partial=target/(name+".part")
                    with partial.open("wb") as dest:
                        shutil.copyfileobj(archive.extractfile(item),dest)
                    partial.replace(target/name)
                    names.remove(name)
        if names:
            raise ValueError("Archive did not contain all speech files")
    print("Local voice installed.")
