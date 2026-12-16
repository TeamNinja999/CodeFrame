"use strict";

const $ = id => document.getElementById(id);
const paths = {
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  sun: "M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5",
  moon: "M21 14A9 9 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z",
  shield: "M12 2Q8 5 4 5v6q0 7 8 11 8-4 8-11V5q-4 0-8-3ZM8.5 12l2.5 2.5 5-5",
  reset: "M3 4v6h6M3 10a9 9 0 1 1 1 7",
  sliders: "M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M18 17a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0",
  code: "M7 7l-5 5 5 5M17 7l5 5-5 5M14 4l-4 16",
  image: "M3 3h18v18H3ZM3 18l6-6 4 4 3-3 5 5M16 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4",
  copy: "M9 9h12v12H9ZM5 15H3V3h12v2",
  edit: "M4 16L16 4q4-4 6 2L9 20l-6 1ZM14 6l4 4",
  x: "M6 6l12 12M6 18 18 6"
};

function icon(key) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const path = document.createElementNS(svg.namespaceURI, "path");
  svg.setAttribute("class", "icon");
  svg.setAttribute("aria-hidden", "true");
  svg.setAttribute("viewBox", "0 0 24 24");
  path.setAttribute("fill", "none");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "1.8");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  path.setAttribute("d", paths[key]);
  svg.append(path);
  return svg;
}
document.querySelectorAll("[data-icon]").forEach(el => el.replaceWith(icon(el.dataset.icon)));

const canvas = $("picture");
const snippet = $("snippet");
const editor = $("editor");
let background = "Aurora", timer, editing = false;

function notify(message) {
  clearTimeout(timer);
  $("toast").textContent = message;
  timer = setTimeout(() => $("toast").textContent = "", 3400);
}

function render() {
  const size = +$("size").value;
  const padding = +$("padding").value;
  $("fontSize").textContent = size + " px";
  $("space").textContent = padding + " px";
  $("counter").textContent = snippet.value.split("\n").length + " lines · " + snippet.value.length + " chars";
  const error = drawFrame(canvas, snippet.value, {
    size, padding, background,
    language: $("language").value,
    theme: $("colors").value,
    filename: $("filename").value.trim(),
    numbers: $("numbers").checked,
    dots: $("dots").checked,
    scale: +$("scale").value
  });
  $("dimensions").textContent = error ? "No image" : canvas.width + " × " + canvas.height + " px";
  $("error").textContent = error;
  $("error").hidden = !error;
  canvas.hidden = $("download").disabled = $("copy").disabled = Boolean(error);
}

function chooseBackground(value) {
  background = value;
  $("bgName").textContent = value;
  document.querySelectorAll("#swatches button").forEach(button => {
    const active = button.title === value;
    button.classList.toggle("chosen", active);
    button.setAttribute("aria-pressed", active);
  });
  const custom = $("custom").parentElement;
  custom.classList.toggle("chosen", value.startsWith("#"));
  custom.style.background = value.startsWith("#") ? value : "";
  render();
}

for (const [name, stops] of Object.entries(backgrounds)) {
  const button = document.createElement("button");
  button.title = name;
  button.setAttribute("aria-label", name);
  button.style.background = stops ? "linear-gradient(135deg," + stops.join(",") + ")"
    : "repeating-conic-gradient(#778294 0 25%,#e5edf7 0 50%) 0/12px 12px";
  button.onclick = () => chooseBackground(name);
  $("custom").parentElement.before(button);
}
$("custom").oninput = () => chooseBackground($("custom").value);
for (const id of ["size", "padding", "scale", "colors", "filename", "numbers", "dots", "snippet"]) {
  $(id).oninput = render;
}

// Infer the language for common file extensions. Manual selection always works.
const extensions = {
  js: "JavaScript", mjs: "JavaScript", jsx: "JavaScript", ts: "TypeScript", tsx: "TypeScript",
  py: "Python", html: "HTML", css: "CSS", json: "JSON", sql: "SQL", cpp: "C++",
  java: "Java", sh: "Shell", txt: "Plain text"
};
$("filename").oninput = () => {
  const ext = $("filename").value.split(".").pop().toLowerCase();
  if (Object.hasOwn(extensions, ext)) $("language").value = extensions[ext];
  render();
};
$("language").onchange = () => {
  const ext = Object.keys(extensions).find(key => extensions[key] === $("language").value);
  const name = $("filename").value;
  if (name && Object.hasOwn(extensions, name.split(".").pop().toLowerCase())) {
    $("filename").value = name.replace(/\.[^.]+$/, "." + ext);
  }
  render();
};
$("reset").onclick = () => {
  for (const id of ["size", "padding", "custom"]) $(id).value = $(id).defaultValue;
  $("numbers").checked = $("dots").checked = true;
  $("colors").selectedIndex = 0;
  $("scale").value = "2";
  chooseBackground("Aurora");
};

function setEditing(open) {
  editing = open;
  editor.hidden = !open;
  $("edit").setAttribute("aria-expanded", open);
  $("edit").querySelector("span").textContent = open ? "Done" : "Edit code";
  if (open) {
    snippet.focus();
    if (snippet.value === snippet.defaultValue) snippet.select();
  } else $("edit").focus();
}
$("edit").onclick = () => setEditing(!editing);
canvas.onclick = () => setEditing(true);
snippet.onkeydown = event => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    event.preventDefault();
    setEditing(false);
  }
};
function png() {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Export failed")), "image/png");
  });
}
$("download").onclick = async () => {
  const name = $("filename").value.trim().replace(/\.[^.]+$/, "").replace(/[^\w.-]+/g, "-");
  try {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(await png());
    link.download = (name || "codeframe") + ".png";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 10000);
  } catch {
    notify("Could not export. Try a lower resolution.");
  }
};
$("copy").onclick = async () => {
  try {
    if (!navigator.clipboard?.write || !window.ClipboardItem) throw new Error();
    await navigator.clipboard.write([new ClipboardItem({ "image/png": png() })]);
    notify("Image copied");
  } catch {
    notify("Image clipboard unavailable. Use Export PNG instead.");
  }
};
$("help").onclick = () => $("guide").showModal();
$("theme").onclick = () => {
  const light = document.documentElement.classList.toggle("light");
  $("theme").replaceChildren(icon(light ? "moon" : "sun"));
  $("theme").setAttribute("aria-label", light ? "Switch to dark mode" : "Switch to light mode");
};
chooseBackground("Aurora");
