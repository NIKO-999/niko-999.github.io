"""EVERY MACHINE DRAWS THE SAME SAND. GitHub's machines are of two kinds, and the newer ones do their sums in a wider part of the chip: the last figure comes out one different, a few grains change places in the queue, and every grain after them does too.
Frames went to both in turn, so in the 44 second film the sand shimmered between two arrangements and nothing in a single frame showed it. Import this before anything that brings numpy in, and print same() to see in the log that they agree."""
import os,sys
assert 'numpy' not in sys.modules or os.environ.get('NPY_DISABLE_CPU_FEATURES'), 'alike has to come first'
os.environ['NPY_DISABLE_CPU_FEATURES']='AVX512F AVX512CD AVX512_SKX AVX512_CLX AVX512_CNL AVX512_ICL AVX512_SPR X86_V4'; os.environ['OPENBLAS_CORETYPE']='Haswell'
def same(*a):
    import hashlib,numpy as np; h=hashlib.sha1(); [h.update(np.ascontiguousarray(v).tobytes()) for v in a]; return h.hexdigest()[:12]
