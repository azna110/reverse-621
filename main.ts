// Reverse the lines of a file, byte for byte.
// Only LF (0x0A) ends a line; every other byte, CR included, stays in its line.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const inputDir = process.env.MAKEFUN_INPUT_DIR || "/input";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

const name = readdirSync(inputDir).find((n) => n.endsWith(".in"));
if (!name) throw new Error("no input file");
const id = name.slice(0, -3);
const data = readFileSync(join(inputDir, name));

if (data.length === 0) {
  writeFileSync(join(outputDir, id + ".out"), data);
} else {
  const starts: number[] = [0];
  for (let i = 0; i < data.length; i++) {
    if (data[i] === 10 && i + 1 < data.length) starts.push(i + 1);
  }
  // The answer is the same length as the input, plus one byte when the
  // input's last line has no newline: that line gains one, like every line.
  // Copying each line's bytes straight into one pre-sized buffer keeps the
  // work linear even at 1,000,000 lines, and never decodes the text, so a
  // byte-order mark and every other byte survive exactly where they were.
  const out = Buffer.alloc(data.length + (data[data.length - 1] === 10 ? 0 : 1));
  let pos = 0;
  for (let k = starts.length - 1; k >= 0; k--) {
    const start = starts[k];
    // A line runs to just before its LF; the last line runs to the end of
    // the file, minus its LF when the file ends with one.
    const end =
      k + 1 < starts.length
        ? starts[k + 1] - 1
        : data.length - (data[data.length - 1] === 10 ? 1 : 0);
    data.copy(out, pos, start, end);
    pos += end - start;
    out[pos++] = 10;
  }
  writeFileSync(join(outputDir, id + ".out"), out.subarray(0, pos));
}
