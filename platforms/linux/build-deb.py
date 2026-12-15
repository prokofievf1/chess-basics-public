import gzip
import io
from pathlib import Path, PurePosixPath
import sys
import tarfile

ROOT = Path(__file__).resolve().parents[2]
VERSION = sys.argv[1] if len(sys.argv) > 1 else "1.22.4"


def tar_member(files):
    target=io.BytesIO()
    with gzip.GzipFile(fileobj=target,mode="wb",mtime=0) as compressed:
        # dpkg accepts GNU long names, but rejects PAX extended headers.
        with tarfile.open(fileobj=compressed,mode="w",format=tarfile.GNU_FORMAT) as archive:
            written_dirs=set()
            for name,data,mode in files:
                # dpkg creates parents from the directory entries in the data tar.
                for parent in reversed(PurePosixPath(name).parents):
                    directory=parent.as_posix()
                    if directory=='.' or directory in written_dirs:
                        continue
                    entry=tarfile.TarInfo(directory)
                    entry.type=tarfile.DIRTYPE
                    entry.mode=0o755
                    archive.addfile(entry)
                    written_dirs.add(directory)
                member=tarfile.TarInfo(name)
                member.size=len(data)
                member.mode=mode
                archive.addfile(member,io.BytesIO(data))
    return target.getvalue()


def ar_member(name,data):
    header=f"{name+'/':16}{0:<12}{0:<6}{0:<6}{'100644':<8}{len(data):<10}`\n"
    return header.encode()+data+(b"\n" if len(data)%2 else b"")


desktop="""[Desktop Entry]
Type=Application
Name=Chess Basics
Name[zh_CN]=西洋棋入门
Name[zh_TW]=西洋棋入門
Exec=/usr/bin/chess-basics
Icon=chess-basics
Terminal=false
Categories=Game;BoardGame;Education;
"""
control=f"""Package: chess-basics
Version: {VERSION}
Section: games
Priority: optional
Architecture: all
Depends: python3, python3-gi, gir1.2-gtk-3.0, gir1.2-webkit2-4.1
Maintainer: Chess Basics
Description: Offline chess lessons and tactical exercises for beginners
 Chess rules, tactics and basic endgames with a bundled WebAssembly engine.
"""
files=[
    ("usr/share/chess-basics/chess-basics", (ROOT/"platforms/linux/chess-basics").read_bytes(),0o755),
    ("usr/bin/chess-basics",b'#!/bin/sh\nexec /usr/share/chess-basics/chess-basics "$@"\n',0o755),
    ("usr/share/applications/chess-basics.desktop",desktop.encode(),0o644),
    ("usr/share/icons/hicolor/256x256/apps/chess-basics.png",(ROOT/"branding/linux.png").read_bytes(),0o644),
]
for path in sorted((ROOT/"ui").rglob("*")):
    if path.is_file():
        files.append(("usr/share/chess-basics/"+path.relative_to(ROOT).as_posix(),path.read_bytes(),0o644))

output=ROOT/"releases"/f"chess-basics_{VERSION}_all.deb"
output.parent.mkdir(exist_ok=True)
output.write_bytes(b"!<arch>\n"+ar_member("debian-binary",b"2.0\n")+
                   ar_member("control.tar.gz",tar_member([("control",control.encode(),0o644)]))+
                   ar_member("data.tar.gz",tar_member(files)))
print(output)
