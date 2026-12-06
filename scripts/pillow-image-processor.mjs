import { randomUUID } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export function createPillowImageProcessor(scriptPath, pythonCommand = 'python') {
  return {
    async removeBackground(bytes) {
      const directory = await mkdtemp(join(tmpdir(), 'plisse-background-'));
      const inputPath = join(directory, `${randomUUID()}.jpg`);
      const outputPath = join(directory, `${randomUUID()}.png`);
      try {
        await writeFile(inputPath, bytes);
        await execFileAsync(pythonCommand, [scriptPath, inputPath, outputPath]);
        return new Uint8Array(await readFile(outputPath));
      } finally {
        await rm(directory, { recursive: true, force: true });
      }
    },
  };
}
