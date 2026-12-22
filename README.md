<div align="center">
<img src="src/icon.png" alt="" width="80">
<h1>Batch Name</h1>
<p>Rename files in batches with a preview, numbering and collision checks.</p>
<p>Version 1.0.0 · <a href="https://www.bytegeekery.com/">byteGeekery</a> · <a href="https://www.bytegeekery.com/tools.html">More tools</a></p>
<p><a href="https://github.com/bytegeekery/BatchName/releases/download/v1.0.0/BatchName-Windows-x64.zip">Windows</a> · <a href="https://github.com/bytegeekery/BatchName/releases/download/v1.0.0/BatchName-macOS-universal.zip">macOS</a> · <a href="https://github.com/bytegeekery/BatchName/releases/download/v1.0.0/BatchName-Linux-x86_64.zip">Linux</a> · <a href="https://github.com/bytegeekery/BatchName/releases/download/v1.0.0/BatchName.html">Offline HTML</a> · <a href="https://github.com/bytegeekery/BatchName/releases/download/v1.0.0/SHA256.txt">Checksums</a></p>
<img src="docs/working.png" width="900" alt="Batch Name in use">
</div>

## How to use Batch Name

Choose files and check each proposed name. Insert {name} for the original name without the extension and {n} for a sequence number. For example, Trip-{n}-{name} adds a prefix and numbering. Leading dots on hidden files are part of the name. Drag rows or use arrows to reorder.

Desktop: choose regular files with the file picker. Review the proposed changes and confirm to rename the originals. Keep a backup. Close other programs editing this folder during the rename. Undo reverses the last completed batch while the app is open. Names already present in the folder, including case-only changes, are blocked. If a move fails, the app attempts to reverse changes and reports any paths to check.

Browser: choose or drop files to download a ZIP of renamed copies. Up to 500 files and 250 MB total. Original files stay in place.

## Privacy

Processing happens on your device. No account is required. Preferences are stored locally where supported. Following a link to byteGeekery opens the website.

## Choose your edition

- Windows x64 ZIP requires WebView2. Extract the folder and open BatchName.exe. This desktop preview is unsigned.
- macOS 12+ universal ZIP includes Intel and Apple silicon. Extract it and open BatchName.app. It is ad hoc signed and has no Apple notarization.
- Linux x86-64 ZIP requires GTK 3 and WebKitGTK 4.1 or 4.0. Extract it, allow the AppImage to run in file properties and open it.
- Save BatchName.html and open it in a current browser for offline use without installing the desktop app. If your system blocks a desktop build, keep its security settings and use this edition.

Automated checks covered the browser edition in Chromium and Firefox and the Linux backend in browser mode with simulated file dialogs where applicable. Native Windows and macOS launches, desktop dialogs and system notifications need on-device verification.

## Build from source

Use Node.js 22 or newer and npm from the repository root.

```sh
npm ci
npm run build
```

The standalone edition is in `release/`. To embed the UI in Neutralinojs, run `bash scripts/desktop.sh` with curl, shasum and unzip installed. The script downloads and verifies the Neutralinojs runtime when needed.

- Windows ZIP — Run `python3 scripts/package.py windows` after the desktop build.
- Linux ZIP — On x86-64 Linux, run `bash scripts/linux.sh` followed by `python3 scripts/package.py linux`. To use local tools, set APPIMAGETOOL and APPIMAGE_RUNTIME to absolute paths.
- macOS ZIP — With Pillow installed, run `python3 scripts/mac.py` on macOS or set RCODESIGN to an apple-codesign executable on Linux. Then run `python3 scripts/package.py mac`.

Third-party notices are in `licenses/` and the Help dialog. For support, email [contact@bytegeekery.com](mailto:contact@bytegeekery.com).
