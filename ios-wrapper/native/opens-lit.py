# Is there anything on the screen? A bmp of it, read below the clock: exit 0 if there is, 1 if it is black. For opens-check.sh.
import struct, sys
b = open(sys.argv[1], 'rb').read()
off, = struct.unpack_from('<I', b, 10); w, h = struct.unpack_from('<ii', b, 18); bpp, = struct.unpack_from('<H', b, 28)
n = bpp // 8; row = (w * bpp + 31) // 32 * 4; up = h > 0; h = abs(h); lit = 0
for y in range(h):
    top = h - 1 - y if up else y            # how far down the screen this row is
    if top < h * .12 or top > h * .96: continue
    r = b[off + y * row: off + y * row + w * n]
    lit += sum(1 for x in range(0, len(r) - n + 1, n) if max(r[x:x + 3]) > 60)
print('lit', lit); sys.exit(0 if lit > 150 else 1)
