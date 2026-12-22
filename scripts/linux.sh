#!/usr/bin/env bash
set -euo pipefail
dir=dist/BatchName.AppDir
mkdir -p "$dir"
cp dist/BatchName/BatchName-linux_x64 "$dir/BatchName"
chmod 755 "$dir/BatchName"
cp src/icon.png "$dir/BatchName.png"
ln -sfn BatchName "$dir/AppRun"
cat > "$dir/BatchName.desktop" <<'DESKTOP'
[Desktop Entry]
Name=BatchName
Comment=Rename files in batches with a preview, numbering and collision checks.
Exec=BatchName
Icon=BatchName
Terminal=false
Type=Application
Categories=Office;Utility;
DESKTOP
if [[ -z "${APPIMAGETOOL:-}" ]]; then
  curl -fsSL --retry 3 https://github.com/AppImage/appimagetool/releases/download/continuous/appimagetool-x86_64.AppImage -o dist/tool.AppImage
  chmod +x dist/tool.AppImage
  (cd dist && ./tool.AppImage --appimage-extract >/dev/null)
  APPIMAGETOOL=dist/squashfs-root/AppRun
fi
if [[ -z "${APPIMAGE_RUNTIME:-}" ]]; then
  APPIMAGE_RUNTIME=dist/runtime-x86_64
  curl -fsSL --retry 3 https://github.com/AppImage/type2-runtime/releases/download/continuous/runtime-x86_64 -o "$APPIMAGE_RUNTIME"
fi
chmod -R a+rX "$dir"
ARCH=x86_64 "$APPIMAGETOOL" -n --runtime-file "$APPIMAGE_RUNTIME" --mksquashfs-opt -processors --mksquashfs-opt 2 "$dir" release/BatchName-Linux-x86_64.AppImage
