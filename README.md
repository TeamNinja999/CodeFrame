<p align="center"><img src="logo.svg" width="68" alt=""></p>
<h1 align="center">CodeFrame</h1>
<p align="center">
  <strong>Turn a snippet into a screenshot worth sharing.</strong><br>
  Live preview · Local rendering · PNG export at 1×, 2× or 3×
</p>
<p align="center">
  <a href="https://teamninja999.github.io/CodeFrame/"><strong>Open CodeFrame ↗</strong></a>
  &nbsp; · &nbsp; <a href="https://github.com/TeamNinja999/CodeFrame/archive/refs/heads/main.zip">Download ZIP</a>
  &nbsp; · &nbsp; <a href="#how-it-works">Explore the code</a>
  &nbsp; · &nbsp; <a href="LICENSE">MIT license</a>
</p>

[![CodeFrame showing a JavaScript debounce function on the Aurora background](preview.png)](https://teamninja999.github.io/CodeFrame/)

## Make a screenshot

1. [Open the app](https://teamninja999.github.io/CodeFrame/), choose **Edit code**, and paste a snippet. Press **Ctrl + Enter** or **⌘ + Enter** to close the editor.
2. Enter a file name such as `hello.py` to select a language, or choose one manually.
3. Pick a theme and background. Adjust the font size, padding, line numbers and window controls.
4. Select the output resolution and choose **Export PNG**. **Copy image** lets you paste directly into a document or chat when your browser allows it.

For a borderless snippet on a slide, choose the checkerboard background, clear the file name, hide the window controls and set padding to zero.

## Customize the frame

| Option | Choices |
| --- | --- |
| Highlighting | JavaScript, TypeScript, Python, HTML, CSS, JSON, SQL, C++, Java, Shell or plain text |
| Code theme | Midnight, Dracula, Forest or Paper |
| Background | Six gradients, a custom solid color or transparency |
| Output | PNG at 1×, 2× or 3× with exact pixel dimensions shown before export |

## How it works

- [highlight.js](highlight.js) breaks each line into text runs for keywords, strings, comments and other tokens. Highlighting is approximate. Use plain text for unsupported syntax.
- [render.js](render.js) measures the runs, sizes the canvas and draws the background, window and text. The preview and exported file share the same canvas.
- [app.js](app.js) connects the editor and controls to the renderer, clipboard and download button.

CodeFrame treats your snippet as text. It never runs it, uploads it or saves it to local storage. Review the code for private information before sharing a screenshot. Reloading clears edits.

Long lines expand the frame. Tabs display as two spaces. Snippets are limited to 250 lines and 30,000 characters. Output is limited to 8,192 pixels per side and 20 megapixels overall. Try reducing the resolution if your image exceeds these limits.

## Run offline

Extract the ZIP and open `index.html`. No installation, API key or server is required. To run the optional [highlighting tests](highlight.test.js), use `node --test` with Node.js 20 or newer.

## More tools

[RepoTree](https://github.com/TeamNinja999/RepoTree) generates directory trees for documentation. [ImageDiet](https://github.com/TeamNinja999/ImageDiet) shrinks images. [PaletteLab](https://github.com/TeamNinja999/PaletteLab) extracts color palettes.

## License

[MIT](LICENSE)
