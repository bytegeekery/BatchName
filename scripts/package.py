from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import sys
def archive(label,items,guide):
    destination=Path('release')/('BatchName-'+label+'.zip')
    with ZipFile(destination,'w',ZIP_DEFLATED,compresslevel=7) as z:
        for file,name in items:
            z.write(file,name)
        z.writestr('Start here.txt','BatchName 1.0.0 by byteGeekery\n\n'+guide+'\n\n'+Path('docs/guide.txt').read_text())
        z.write('licenses/Neutralino.txt','Licenses/Neutralino.txt')
if 'windows' in sys.argv:
    archive('Windows-x64',[('dist/BatchName/BatchName-win_x64.exe','BatchName.exe')],'Extract the ZIP and open BatchName.exe. Requires Windows x64 and Microsoft Edge WebView2. This preview has no Windows publisher signature.')
if 'linux' in sys.argv:
    archive('Linux-x86_64',[('release/BatchName-Linux-x86_64.AppImage','BatchName.AppImage')],'Extract this ZIP on 64-bit x86 Linux. In Properties, allow BatchName.AppImage to run as a program. Open it to start. Requires GTK 3 and WebKitGTK 4.1 or 4.0. If FUSE is unavailable, use ./BatchName.AppImage --appimage-extract-and-run from the extracted directory.')
if 'mac' in sys.argv:
    root=Path('dist/Mac')
    archive('macOS-universal',[(f,f.relative_to(root)) for f in sorted(root.rglob('*')) if f.is_file()],'Extract the ZIP and open BatchName.app on macOS 12 or later. Contains both Intel and Apple silicon builds. This preview is ad hoc signed and has no Apple notarization.')
