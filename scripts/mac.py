from pathlib import Path
from PIL import Image
import plistlib,shutil,subprocess,sys,os
app=Path('dist/Mac/BatchName.app')
contents=app/'Contents'
exe=contents/'MacOS/BatchName'
exe.parent.mkdir(parents=True,exist_ok=True)
(contents/'Resources').mkdir(exist_ok=True)
shutil.copyfile('dist/BatchName/BatchName-mac_universal',exe)
exe.chmod(0o755)
Image.open('src/icon.png').save(contents/'Resources/BatchName.icns')
info=dict(CFBundleName='BatchName',CFBundleDisplayName='BatchName',CFBundleIdentifier='com.bytegeekery.batchname',CFBundleVersion='1',CFBundleShortVersionString='1.0.0',CFBundleExecutable='BatchName',CFBundleIconFile='BatchName.icns',CFBundlePackageType='APPL',CFBundleInfoDictionaryVersion='6.0',NSHighResolutionCapable=True,LSMinimumSystemVersion='12.0')
(contents/'Info.plist').write_bytes(plistlib.dumps(info))
if sys.platform=='darwin':
    subprocess.run(['codesign','--force','--sign','-',app],check=True)
    subprocess.run(['codesign','--verify','--strict',app],check=True)
    subprocess.run(['hdiutil','create','-ov','-volname','BatchName','-srcfolder',app.parent,'-format','UDZO','release/BatchName-macOS-universal.dmg'],check=True)
else:
    subprocess.run([os.environ['RCODESIGN'],'sign',app],check=True)
