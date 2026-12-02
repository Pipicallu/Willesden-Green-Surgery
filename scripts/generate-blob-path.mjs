// Run manually: node scripts/generate-blob-path.mjs
// Copy the printed constant into your step data and pass it to SvgBlobMask.
// The generated coordinates use viewBox="0 0 100 100".

function createBlobPath() {
  const random = (min, max) =>
    Math.round(min + Math.random() * (max - min));

  // Offset the anchors from the centre lines to make the blob less oval.
  const top = { x: random(28, 65), y: random(4, 18) };
  const right = { x: random(82, 96), y: random(28, 68) };
  const bottom = { x: random(32, 72), y: random(82, 96) };
  const left = { x: random(4, 18), y: random(32, 68) };
  const handle = 24;

  return `
  M ${top.x} ${top.y}
  C ${top.x + handle} ${top.y}, ${right.x} ${right.y - handle}, ${right.x} ${right.y}
  C ${right.x} ${right.y + handle}, ${bottom.x + handle} ${bottom.y}, ${bottom.x} ${bottom.y}
  C ${bottom.x - handle} ${bottom.y}, ${left.x} ${left.y + handle}, ${left.x} ${left.y}
  C ${left.x} ${left.y - handle}, ${top.x - handle} ${top.y}, ${top.x} ${top.y}
  Z`;
}

console.log(`const blobPath = \`${createBlobPath()}
\`;`);
