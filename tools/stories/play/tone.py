import numpy as np, cv2
enc = lambda y: np.where(y < .0031308, 12.92 * y, 1.055 * np.clip(y, 1e-6, 1) ** (1 / 2.4) - .055).astype(np.float32)
def tone(m, w, bloom=1.):
    k = w / 1080; b = 0; s = cv2.resize(np.minimum(m, 6), (w // 4, w * 16 // 36), interpolation=cv2.INTER_AREA)
    for g, z in ((.10, 5), (.07, 20), (.045, 70)): b = b + g * bloom * cv2.GaussianBlur(s, (0, 0), max(.5, z * k / 4))
    return enc(1 - np.exp(-1.25 * np.maximum(0, m + cv2.resize(b, (w, w * 16 // 9), interpolation=cv2.INTER_LINEAR))))
