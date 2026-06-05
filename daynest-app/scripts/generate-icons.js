// scripts/generate-icons.js
// Run once: node scripts/generate-icons.js
// Requires: npm install canvas --save-dev
// This script is optional; remove the dependency from main install if you don't need icon generation.

const { createCanvas } = require("canvas");
const fs = require("fs");
const path = require("path");

const SIZES = [72, 96, 128, 144, 152, 192, 384, 512];
const OUT_DIR = path.join(__dirname, "../public/icons");

if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });

function drawIcon(size) {
  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext("2d");
  const s = size / 512; // scale factor

  // Background
  const grad = ctx.createLinearGradient(0, 0, size, size);
  grad.addColorStop(0, "#F0C98A");
  grad.addColorStop(1, "#E8A84A");
  ctx.fillStyle = grad;
  roundRect(ctx, 0, 0, size, size, size * 0.22);
  ctx.fill();

  // Cat face (simplified)
  ctx.save();
  ctx.translate(size / 2, size * 0.48);

  // Head
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.28, 0, Math.PI * 2);
  ctx.fillStyle = "#D4933A";
  ctx.fill();

  // Ears
  ctx.fillStyle = "#D4933A";
  triangle(ctx, -size * 0.2, -size * 0.22, -size * 0.32, -size * 0.42, -size * 0.06, -size * 0.28);
  triangle(ctx, size * 0.2, -size * 0.22, size * 0.32, -size * 0.42, size * 0.06, -size * 0.28);

  // Inner ears
  ctx.fillStyle = "#C47A85";
  ctx.globalAlpha = 0.7;
  triangle(ctx, -size * 0.19, -size * 0.24, -size * 0.28, -size * 0.38, -size * 0.09, -size * 0.28);
  triangle(ctx, size * 0.19, -size * 0.24, size * 0.28, -size * 0.38, size * 0.09, -size * 0.28);
  ctx.globalAlpha = 1;

  // Eyes
  ctx.fillStyle = "#5C3D1E";
  circle(ctx, -size * 0.1, -size * 0.04, size * 0.055);
  circle(ctx, size * 0.1, -size * 0.04, size * 0.055);
  ctx.fillStyle = "white";
  circle(ctx, -size * 0.085, -size * 0.055, size * 0.022);
  circle(ctx, size * 0.115, -size * 0.055, size * 0.022);

  // Nose
  ctx.fillStyle = "#C47A85";
  ctx.beginPath();
  ctx.ellipse(0, size * 0.05, size * 0.04, size * 0.028, 0, 0, Math.PI * 2);
  ctx.fill();

  // Mouth
  ctx.strokeStyle = "#5C3D1E";
  ctx.lineWidth = size * 0.018;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-size * 0.04, size * 0.09);
  ctx.quadraticCurveTo(0, size * 0.13, size * 0.04, size * 0.09);
  ctx.stroke();

  // Whiskers
  ctx.strokeStyle = "#5C3D1E";
  ctx.lineWidth = size * 0.01;
  ctx.globalAlpha = 0.5;
  whisker(ctx, -size * 0.28, size * 0.02, -size * 0.1, size * 0.05);
  whisker(ctx, -size * 0.28, size * 0.08, -size * 0.1, size * 0.07);
  whisker(ctx, size * 0.28, size * 0.02, size * 0.1, size * 0.05);
  whisker(ctx, size * 0.28, size * 0.08, size * 0.1, size * 0.07);
  ctx.globalAlpha = 1;

  ctx.restore();

  // "D" letter mark at bottom
  ctx.fillStyle = "rgba(90,50,20,0.25)";
  ctx.font = `bold ${size * 0.14}px 'Arial'`;
  ctx.textAlign = "center";
  ctx.fillText("daynest", size / 2, size * 0.94);

  return canvas.toBuffer("image/png");
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

function triangle(ctx, x1, y1, x2, y2, x3, y3) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fill();
}

function whisker(ctx, x1, y1, x2, y2) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

SIZES.forEach((size) => {
  const buf = drawIcon(size);
  const file = path.join(OUT_DIR, `icon-${size}.png`);
  fs.writeFileSync(file, buf);
  console.log(`✅ Generated ${file}`);
});

console.log("\n🐾 All icons generated in public/icons/");
