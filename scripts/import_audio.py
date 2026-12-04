import json, pathlib, urllib.request, urllib.parse, subprocess, re, html, time
ROOT=pathlib.Path("audio")
ROOT.mkdir(exist_ok=True)
TRACKS=json.loads("[[\"Morning birds\",\"Birdsong morning 01.ogg\"],[\"Forest brook\",\"Brook.ogg\"],[\"Rain and birds\",\"Rain thunder and birds.ogg\"],[\"Night forest\",\"2013-07-24 00-19-04hrs Chiang Mai Chang Khien rain animal sounds night time.ogg\"],[\"Tropical forest\",\"Walk in the rainforest.ogg\"],[\"Mozart — Rondo in A minor, K. 511\",\"Wolfgang Amadeus Mozart - rondo no. 3 in a minor, k. 511.ogg\"],[\"Bach — Goldberg Variations: Aria\",\"Bach, Goldberg Variations, Aria (Musopen version).ogg\"],[\"Beethoven — Pathétique: Adagio cantabile\",\"Beethoven, Sonata No. 8 in C Minor Pathetique, Op. 13 - II. Adagio cantabile.ogg\"],[\"Vivaldi — Mandolin Concerto, RV 425\",\"Antonio Vivaldi, Mandolin Concerto in C major, RV 425.ogg\"],[\"Chopin — Barcarolle, Op. 60\",\"Barcarolle-op-60.ogg\"],[\"Dvořák — New World Symphony: Largo\",\"Antonin Dvorak - symphony no. 9 in e minor 'from the new world', op. 95 - ii. largo.ogg\"],[\"Albinoni — Oboe Concerto: Adagio\",\"Albinoni, Concerto for Oboe and Strings No. 2 in D minor, Op. 9, II. Adagio.ogg\"],[\"Mendelssohn — A Midsummer Night's Dream: Nocturne\",\"A Midsummer Night's Dream, Op. 61 - Nocturne.ogg\"],[\"Brahms — Symphony No. 1: Andante sostenuto\",\"Brahms, Symphony No. 1 in C Minor, Op. 68 - II. Andante sostenuto.ogg\"],[\"Beethoven — Symphony No. 5: Andante con moto\",\"Ludwig van Beethoven - symphony no. 5 in c minor, op. 67 - ii. andante con moto.ogg\"]]")
def get(url):
    return urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"LightOfTheSunAudioLibrary/1.0 (https://github.com/OleksandrYurevych/charity-for-animals)"}),timeout=120)
def plain(s): return html.unescape(re.sub(r"<[^>]*>"," ",s or "")).strip()
credits=[]
for i,(title,file) in enumerate(TRACKS,1):
    path=ROOT/f"{i:02d}.mp3"
    query=urllib.parse.urlencode({"action":"query","format":"json","prop":"imageinfo","iiprop":"url|extmetadata","titles":"File:"+file,"redirects":1})
    with get("https://commons.wikimedia.org/w/api.php?"+query) as res: j=json.load(res)
    info=next(iter(j["query"]["pages"].values()))["imageinfo"][0]
    m=info["extmetadata"]
    license=plain(m.get("LicenseShortName",{}).get("value",""))
    licenseurl=plain(m.get("LicenseUrl",{}).get("value",""))
    if not re.match(r"^(Public domain|PD|CC0|CC BY(?:-SA)? [0-9])",license,re.I): raise RuntimeError(f"Unapproved license {file}: {license}")
    artist=plain(m.get("Artist",{}).get("value",""))
    tmp=ROOT/"source.tmp"
    with get(info["url"]) as res, tmp.open("wb") as out:
        import shutil
        shutil.copyfileobj(res,out)
    subprocess.run(["ffmpeg","-nostdin","-hide_banner","-loglevel","error","-y","-i",str(tmp),"-vn","-af","loudnorm=I=-20:TP=-2:LRA=11","-codec:a","libmp3lame","-b:a","128k",str(path)],check=True)
    tmp.unlink()
    credits.append({"title":title,"file":str(path),"source":info["descriptionurl"],"artist":artist,"license":license,"licenseUrl":licenseurl,"changes":"Converted to MP3 and normalized volume; full recording retained."})
    print(i,title,license,flush=True)
    time.sleep(1)
(ROOT/"credits.json").write_text(json.dumps(credits,ensure_ascii=False,indent=2))
(ROOT/"CREDITS.md").write_text("# Audio credits\n\n"+"\n\n".join(f"{c['title']} — {c['artist']} — {c['license']} — {c['licenseUrl']} — {c['source']} — {c['changes']}" for c in credits))
