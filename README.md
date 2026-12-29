# Backdrop Studio

Backdrop Studio is a private, in-browser photo tool for batch background removal and replacement. Add several photos, choose one replacement backdrop, preview every result, and download the finished images in a ZIP file.

## Features

- Drag-and-drop or browse for multiple JPG, PNG, and WebP photos
- On-device AI background removal
- Shared replacement background for the whole batch
- **Fill frame** cropping or **Fit image** placement
- Full-quality ISNet segmentation plus source-key green/cyan cleanup that automatically samples the backdrop or lets you click the exact backdrop color, with Off, Light, Strong, and Maximum levels; Maximum is the default
- Individual photo previews and thumbnail selection
- One-image-per-page slideshow PDFs and printable three-image-per-page Letter PDFs
- Wide PowerPoint (.pptx) export with one processed image per slide
- Dedicated slideshow review with next/previous navigation, Redo this photo, and Redo all controls
- Slideshow reviewer always displays the same replacement-background composite used by PDF, PowerPoint, and ZIP exports
- Select multiple thumbnails in slideshow review, then use Redo selected for only those photos
- Redone photos automatically update the image used by ZIP and PDF exports
- PDF exports resize images to print-safe dimensions and use JPEG encoding to avoid browser memory limits
- One ZIP download containing named PNG outputs
- No account, API key, upload service, or server-side storage

## Quick start

### Windows

Double-click [Start Backdrop Studio.cmd](Start%20Backdrop%20Studio.cmd). It installs dependencies on first use, starts the app, and opens it in your browser.

Keep the command window open while using Backdrop Studio.

### All platforms

Requires Node.js 18 or newer.

```bash
npm install
npm start
```

Open `http://127.0.0.1:5173` if the browser does not open automatically.

After adding a photo, use **Pick backdrop color** to click the exact green/cyan backdrop area in the original image when automatic cleanup does not remove it completely.

## Development

```bash
npm install
npm run dev
npm run build
npm run preview
```

Run `npm run check` to verify the production build.

## How it works

Processing happens on the user's device. Uploaded photos are never sent to an application server. The background-removal runtime and AI model are downloaded by the browser on first use, then cached. Large batches and high-resolution photos can require significant memory and processing time.

## Supported browsers

Use a current release of Chrome, Edge, or another Chromium-based browser for the best WebAssembly and ONNX runtime support. Safari and Firefox may also work, with performance varying by browser capabilities.

## Repository structure

```text
src/main.js       Application behavior and image processing
src/style.css     Interface and responsive styles
index.html        App entry page
Start Backdrop Studio.cmd
                  Windows convenience launcher
```

## Privacy

Photo and background data remain in browser memory and are not uploaded to this app's server. The background-removal package downloads model assets from IMG.LY during processing.

## Security and licensing

Background removal uses [IMG.LY Background Removal](https://github.com/imgly/background-removal-js), which is licensed under AGPL-3.0. This repository is marked with the same license in [LICENSE](LICENSE).

The dependency chain currently reports a Zod advisory during `npm audit`. The affected package is part of the background-removal dependency stack and should be reassessed when an upstream compatible fix is released.

## Contributing

Contributions are welcome. Please open an issue for bugs or feature proposals, and keep changes focused. Run `npm run build` before submitting a pull request.
