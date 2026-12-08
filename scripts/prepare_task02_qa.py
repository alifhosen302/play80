"""Generate and verify isolated Task 02 QA packages. Never deploy or modify the APK."""
import argparse
import hashlib
import io
import json
import pathlib
import struct
import subprocess
import tempfile
import zipfile
from remote_assets import validate_static_svg

MAGIC=0x50384231
LIMIT=4*1024*1024
EXPECTED={"play80_ui_layout.js","tournament_block_premium.svg"}

def digest(data):
    return hashlib.sha256(data).hexdigest()

def unpack_signed(path,cert):
    data=path.read_bytes()
    if not 32<=len(data)<=LIMIT:
        raise ValueError("Invalid envelope length")
    magic,n=struct.unpack(">II",data[:8])
    if magic!=MAGIC or not 32<=n<=8192 or 8+n>=len(data):
        raise ValueError("Invalid envelope")
    with tempfile.TemporaryDirectory() as tmp:
        tmp=pathlib.Path(tmp)
        (tmp/"signature").write_bytes(data[8:8+n])
        (tmp/"payload").write_bytes(data[8+n:])
        with (tmp/"public.pem").open("wb") as out:
            subprocess.run(["openssl","x509","-inform","DER","-in",str(cert),"-pubkey","-noout"],stdout=out,check=True)
        subprocess.run(["openssl","dgst","-sha256","-verify",str(tmp/"public.pem"),"-signature",str(tmp/"signature"),str(tmp/"payload")],check=True)
    with zipfile.ZipFile(io.BytesIO(data[8+n:])) as z:
        assert len(z.namelist())==len(set(z.namelist()))
        assert z.testzip() is None
        files={name:z.read(name) for name in z.namelist()}
    return files,data

def metadata(sequence,shell):
    return f"PLAY80-REMOTE-1\n{sequence}\n{shell}\n{shell}\n".encode("ascii")

def read_baseline(args):
    files,data=unpack_signed(args.bundle,args.certificate)
    assert files.pop("metadata.txt")==metadata(args.sequence,args.shell)
    with zipfile.ZipFile(args.apk) as z:
        names=z.read("assets/play80_remote_modules.txt").decode("ascii").splitlines()
        assert set(names)==set(files) and len(names)==len(files)
        for name in names:
            assert files[name]==z.read("assets/"+name), "APK/package mismatch: "+name
    assert b"const gameUploads = [];" in files["play80_presentation.js"],"Task 01 test fixture must be inactive"
    return files,data

def one(text,old,new):
    assert text.count(old)==1,old
    return text.replace(old,new)

def fixture(files):
    result=dict(files)
    name="play80_ui_layout.js"
    text=files[name].decode("utf-8")
    text=one(text,"language:'en'","language:'bn'")
    # Preserve every approved production rule translation. Add only isolated QA keys.
    qa_translations={"How to Play":"খেলার নিয়ম","Before You Start":"শুরুর আগে","BACK":"ফিরে যান","OK, PLAY":"খেলুন"}
    for key in qa_translations:
        assert json.dumps(key)+":" not in text, "QA translation collides with production key"
    if "translations:Object.freeze({})" in text:
        text=one(text,"translations:Object.freeze({})","translations:Object.freeze("+json.dumps(qa_translations,ensure_ascii=False)+")")
    else:
        text=one(text,"translations:Object.freeze({","translations:Object.freeze({"+json.dumps(qa_translations,ensure_ascii=False)[1:-1]+",")
    text=one(text,"gameOrder:Object.freeze([])","gameOrder:Object.freeze(['dice','wheel'])")
    text=one(text,"tabOrder:Object.freeze([])","tabOrder:Object.freeze(['tournament','home','bet'])")
    text=one(text,"gameLabels:Object.freeze({})","gameLabels:Object.freeze({'wheel':'Spin Time · QA'})")
    text=one(text,"menuLabels:Object.freeze({})","menuLabels:Object.freeze({'ডিপোজিট':'ডিপোজিট · QA'})")
    result[name]=text.encode("utf-8")
    name="tournament_block_premium.svg"
    svg=files[name].decode("utf-8")
    svg=one(svg,"</svg>",'<text x="256" y="480" font-size="36" font-weight="bold" text-anchor="middle" fill="#ffffff">QA</text></svg>')
    result[name]=validate_static_svg(svg.encode("utf-8"))
    assert {n for n in files if files[n]!=result[n]}==EXPECTED
    return result

def payload(path,files,sequence,shell):
    with zipfile.ZipFile(path,"x",compression=zipfile.ZIP_DEFLATED) as z:
        for name,data in [("metadata.txt",metadata(sequence,shell)),*sorted(files.items())]:
            info=zipfile.ZipInfo(name,(2020,1,1,0,0,0))
            info.compress_type=zipfile.ZIP_DEFLATED
            z.writestr(info,data)
    assert path.stat().st_size<=LIMIT-8200

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument("mode",choices=["prepare","verify"])
    p.add_argument("--apk",type=pathlib.Path,required=True)
    p.add_argument("--bundle",type=pathlib.Path,required=True)
    p.add_argument("--certificate",type=pathlib.Path,required=True)
    p.add_argument("--sequence",type=int,required=True)
    p.add_argument("--shell",type=int,required=True)
    p.add_argument("--temp",type=pathlib.Path,required=True)
    p.add_argument("--output",type=pathlib.Path,required=True)
    args=p.parse_args()
    base,base_data=read_baseline(args)
    qa=fixture(base)
    if args.mode=="prepare":
        args.temp.mkdir(parents=True,exist_ok=True)
        payload(args.temp/"test.zip",qa,args.sequence+1,args.shell)
        payload(args.temp/"rollback.zip",base,args.sequence+2,args.shell)
        print("Exact APK/baseline equality and isolated Task 02 fixture verified")
        return
    result={"shell_version":args.shell,"apk_sha256":digest(args.apk.read_bytes()),"resources":len(base),"baseline":{"sequence":args.sequence,"sha256":digest(base_data),"bytes":len(base_data)},"packages":{}}
    for name,expected,seq in [("test",qa,args.sequence+1),("rollback",base,args.sequence+2)]:
        files,data=unpack_signed(args.output/(name+".p8b"),args.certificate)
        assert files.pop("metadata.txt")==metadata(seq,args.shell)
        assert files==expected
        result["packages"][name]={"sequence":seq,"sha256":digest(data),"bytes":len(data),"storage_path":f"releases/task02-{name}-{args.shell}.p8b"}
    result["changed_resources"]=sorted(EXPECTED)
    (args.output/"manifest.json").write_text(json.dumps(result,indent=2,ensure_ascii=False)+"\n",encoding="utf-8")
    print(json.dumps(result,indent=2,ensure_ascii=False))

if __name__=="__main__":
    main()
