from __future__ import annotations

import sys
from collections import deque
from pathlib import Path
from PIL import Image


def close_to_background(pixel: tuple[int, int, int], background: tuple[int, int, int], tolerance: int) -> bool:
	return max(abs(pixel[index] - background[index]) for index in range(3)) <= tolerance


def remove_background(source: Path, destination: Path, tolerance: int = 35) -> None:
	image = Image.open(source).convert("RGB")
	width, height = image.size
	pixels = image.load()
	background = pixels[0, 0]
	transparent = bytearray(width * height)
	queue: deque[tuple[int, int]] = deque()

	for x in range(width):
		queue.extend(((x, 0), (x, height - 1)))
	for y in range(height):
		queue.extend(((0, y), (width - 1, y)))

	while queue:
		x, y = queue.popleft()
		index = y * width + x
		if transparent[index] or not close_to_background(pixels[x, y], background, tolerance):
			continue
		transparent[index] = 1
		if x > 0:
			queue.append((x - 1, y))
		if x + 1 < width:
			queue.append((x + 1, y))
		if y > 0:
			queue.append((x, y - 1))
		if y + 1 < height:
			queue.append((x, y + 1))

	output = Image.open(source).convert("RGBA")
	alpha = Image.new("L", output.size, 255)
	alpha.putdata([0 if value else 255 for value in transparent])
	output.putalpha(alpha)
	destination.parent.mkdir(parents=True, exist_ok=True)
	output.save(destination, "PNG")


if __name__ == "__main__":
	if len(sys.argv) != 3:
		raise SystemExit("usage: pillow-background-remover.py INPUT OUTPUT")
	remove_background(Path(sys.argv[1]), Path(sys.argv[2]))
