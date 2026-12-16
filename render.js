"use strict";

// The preview is the actual export canvas, scaled down only by CSS.
const themes = {
  Midnight: ["#101522", "#e0e6f6", "#c5a1ff", "#72d6ff", "#ffb582", "#a7e6b2", "#8191ab", "#fb91bd", "#76e0d9"],
  Dracula: ["#282a36", "#f8f8f2", "#ff79c6", "#50fa7b", "#bd93f9", "#f1fa8c", "#9aa6cd", "#ff79c6", "#8be9fd"],
  Forest: ["#10231f", "#deefe8", "#8ce3ac", "#ffcc83", "#fb99a0", "#dcf08b", "#87a99c", "#b4b7ff", "#87e1df"],
  Paper: ["#fffefa", "#25293b", "#7728bf", "#1557a5", "#b24600", "#08733d", "#65768d", "#b3265e", "#046562"]
};
const backgrounds = {
  Aurora: ["#65f7dd", "#277bdd", "#5246d6", "#b675ff", "#f8b0ee"],
  Sunset: ["#fff3a4", "#ff9b56", "#ef4969", "#a53493", "#5733b6"],
  Lagoon: ["#b6ff9d", "#35e2b9", "#009da6", "#1460a0", "#11255e"],
  Blossom: ["#fff2cd", "#ffc8d3", "#f397b3", "#c179dd", "#9462e8"],
  Dusk: ["#c6c8ff", "#9291e4", "#655daf", "#342e73", "#17162d"],
  Slate: ["#cbd5e1", "#8595a9", "#526074", "#2e394c", "#141c28"],
  Transparent: null
};

function backdrop(ctx, name, width, height) {
  if (name === "Transparent") return;
  const colors = backgrounds[name];
  if (!colors) {
    ctx.fillStyle = name;
    ctx.fillRect(0, 0, width, height);
    return;
  }
  ctx.save();
  ctx.scale(width, height);
  const base = ctx.createLinearGradient(0, 0, 1, .86);
  colors.forEach((color, i) => base.addColorStop(i / 4, color));
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, 1, 1);
  // Layer curved bands with soft highlights along their leading edges.
  for (let i = 0; i < 7; i++) {
    const y = .28 + i * .15;
    const wave = ctx.createLinearGradient(.38, y - .35, .49, y);
    wave.addColorStop(0, "#ffffff47");
    wave.addColorStop(.38, "#ffffff08");
    wave.addColorStop(1, "#14034834");
    ctx.fillStyle = wave;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(.34, y - .65, .56, y + .29, 1, y - .84);
    ctx.lineTo(1, 2);
    ctx.lineTo(0, 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFrame(canvas, code, options) {
  const { language, theme, background, size, padding, scale, filename, numbers, dots } = options;
  if (!code.trim()) return "Paste some code to create your image.";
  if (code.length > 30000 || code.split("\n").length > 250) return "Use a shorter snippet (up to 250 lines and 30,000 characters).";
  const lines = highlight(code, language);
  const ctx = canvas.getContext("2d");
  const [surface, text, keyword, call, number, string, comment, operator, type] = themes[theme];
  const ink = { text, keyword, call, number, string, comment, operator, type };
  const light = theme === "Paper";
  const font = size + 'px Consolas, "SFMono-Regular", "Liberation Mono", monospace';
  const label = '500 14px "Segoe UI", Arial, sans-serif';
  const head = dots || filename ? 52 : 0;
  const lineHeight = Math.round(size * 1.65);
  const inset = Math.ceil(size * 1.4);

  // Measure the same runs that will be painted, including fallback fonts for Unicode.
  ctx.font = font;
  const gutter = numbers ? Math.ceil(ctx.measureText(String(lines.length)).width + size * 1.3) : 0;
  const widths = lines.map(line => line.reduce((total, run) => {
    run.width = ctx.measureText(run.text).width;
    return total + run.width;
  }, 0));
  ctx.font = label;
  const titleWidth = ctx.measureText(filename).width + (dots ? 172 : 48);
  const w = Math.ceil(Math.max(320, titleWidth, Math.max(...widths) + gutter + 2 * inset));
  const h = head + lines.length * lineHeight + 2 * inset - (head ? 10 : 0);
  const width = w + padding * 2, height = h + padding * 2;
  if (Math.max(width, height) * scale > 8192 || width * height * scale ** 2 > 20000000) {
    return "Image too large. Reduce the resolution, font size or snippet length.";
  }

  canvas.width = width * scale;
  canvas.height = height * scale;
  ctx.scale(scale, scale);
  backdrop(ctx, background, width, height);
  ctx.translate(padding, padding);
  ctx.beginPath();
  ctx.roundRect(0, 0, w, h, 15);
  if (padding && background !== "Transparent") {
    ctx.shadowColor = "#07072164";
    ctx.shadowBlur = Math.min(32, padding * .52) * scale;
    ctx.shadowOffsetY = Math.min(16, padding / 4) * scale;
  }
  ctx.fillStyle = surface;
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.clip();
  ctx.strokeStyle = light ? "#00000022" : "#ffffff24";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textBaseline = "middle";
  if (head) {
    ctx.fillStyle = light ? "#00000013" : "#ffffff13";
    ctx.fillRect(0, head - 1, w, 1);
    if (dots) {
      ["#ff625b", "#ffbf44", "#2bcd60"].forEach((color, i) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(25 + 19 * i, 26, 6, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.font = label;
    ctx.fillStyle = light ? "#495069" : "#bec6dc";
    ctx.textAlign = "center";
    ctx.fillText(filename, w / 2, 26);
  }
  ctx.font = font;
  lines.forEach((line, i) => {
    const y = head + inset - (head ? 10 : 0) + (i + .5) * lineHeight;
    if (numbers) {
      ctx.fillStyle = comment;
      ctx.textAlign = "right";
      ctx.fillText(String(i + 1), inset + gutter - size * 1.3, y);
    }
    ctx.textAlign = "left";
    let x = inset + gutter;
    for (const run of line) {
      ctx.fillStyle = ink[run.kind];
      ctx.fillText(run.text, x, y);
      x += run.width;
    }
  });
  return "";
}
