# AI Background Remover & HD Upscaler

A browser-based AI image editor that automatically removes image backgrounds, replaces them with solid colors or custom images, enhances visual sharpness, and exports results up to **4K resolution** in multiple formats—running **100% client-side** with zero backend server requirements.

## Features
* **Client-Side AI Background Removal:** Powered by WebAssembly/ONNX in the browser (`@imgly/background-removal`), ensuring user images never leave their device.
* **5 Background Replacement Options:** Instantly switch between **White**, **Black**, **Dark Blue**, **Pink**, or upload a **Custom Background Image** with automatic cover-fit scaling.
* **Resolution Upscaling & Auto-Sharpening:** Export in **Original**, **720p HD**, **1080p Full HD**, **2K QHD**, or **4K UHD** with high-quality bicubic smoothing and a convolution sharpening filter.
* **Multi-Format Export:** Download processed images in **PNG**, **JPG/JPEG**, or **WEBP**.
* **One-Click Reset:** Clear the workspace and start over with a new image anytime.

## Tech Stack
* **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6 Modules)
* **Graphics & Processing:** HTML5 Canvas API (`ImageData` convolution sharpening)
* **AI Inference:** `@imgly/background-removal` (Client-side WebAssembly)

## Project Structure
```text
Background-RemoverAI
├── index.html   # Semantic UI layout and controls
├── style.css    # Responsive dark-theme styling and checkerboard preview
├── script.js    # AI background removal, canvas compositing, upscaling, and export logic
└── README.md    # Project documentation
```

## Getting Started

Because the application uses ES Modules (`<script type="module">`), it must be served over HTTP/HTTPS rather than opened directly via `file://`.

1. **Clone the repository:**
   ```bash
   git clone https://github.com
   cd AI-Background-Remover
   ```

2. **Start a local HTTP server:**
   ```bash
   python -m http.server 8000
   ```

3. **Open in your browser:**
   Navigate to `http://localhost:8000`

## Author
**Edson Fernando Alage** — [Portfolio](https://github.io) • [GitHub](https://github.com)
