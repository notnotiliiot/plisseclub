import { readFile, writeFile } from 'node:fs/promises';
import { createPillowImageProcessor } from './pillow-image-processor.mjs';

const inputPath = process.argv[2];
const outputPath = process.argv[3];
const scriptPath = process.argv[4];
if (!inputPath || !outputPath || !scriptPath) throw new Error('usage: node scripts/run-real-processor.mjs INPUT OUTPUT PYTHON_SCRIPT');
const processor = createPillowImageProcessor(scriptPath);
const result = await processor.removeBackground(new Uint8Array(await readFile(inputPath)));
await writeFile(outputPath, result);
console.log(JSON.stringify({ outputPath, bytes: result.byteLength }));
