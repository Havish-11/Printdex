const { PDFDocument } = require("pdf-lib");

// TUrns "all", "1-3,5" etc. into the number of pages and a tidy range
// for the printer. Returns null if the input is not valid for this PDf.

function parsePageRange(input, total) {
  const text = String(input || "")
    .replace(/\s/g, "")
    .toLowerCase();
  if (!text || !total) return null;
  if (text == "all") return { count: total, range: "all" };

  const pages = new Set();
  for (const part of text.split(",")) {
    const match = part.match(/^(\d+)(?:-(\d+))?$/);
    if (!match) return null;
    const start = Number(match[1]);
    const end = Number(match[2] || match[1]);
    if (start < 1 || start > end || end > total) return null;
    for (let page = start; page <= end; page++) pages.add(page);
  }

  // Repeated or overlapping pages are counted and printed once
  const sorted = [...pages].sort((a, b) => a - b);
  const ranges = [];
  for (let i = 0; i < sorted.length; i++) {
    const start = sorted[i];
    while (sorted[i + 1] === sorted[i] + 1) i++;
    ranges.push(start === sorted[i] ? `${start}` : `${start} - ${sorted[i]}`);
  }

  return { count: sorted.length, range: ranges.join(",") };
}

async function countPdfPages(url) {
  // Only fetch files from our own Cloudinary acc
  const prefix = `https://res.cloudinary.com/${process.env.CLOUDINARY_CLOUD_NAME}/`;
  if (!String(url).startsWith(prefix)) throw new Error("unexpected file URL");
  const response = await fetch(url, { redirect: "error" });
  if (!response.ok) throw new Error(`download failed: ${response.status}`);
  const pdf = await PDFDocument.load(await response.arrayBuffer(), {
    ignoreEncryption: true,
  });
  return pdf.getPageCount();
}

module.exports = { parsePageRange, countPdfPages };
