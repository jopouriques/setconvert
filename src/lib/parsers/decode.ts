const hasPrefix = (bytes: Uint8Array, prefix: number[]) =>
  prefix.every((value, index) => bytes[index] === value);

// UTF-16 files exported without a BOM still have a zero byte in every other position for ASCII text.
const looksLikeUtf16 = (bytes: Uint8Array, zeroOffset: 0 | 1) => {
  const sampleSize = Math.min(bytes.length, 512);
  if (sampleSize < 4) return false;

  let zeroCount = 0;
  for (let index = zeroOffset; index < sampleSize; index += 2) {
    if (bytes[index] === 0) zeroCount += 1;
  }
  return zeroCount / (sampleSize / 2) > 0.6;
};

const decodeUtf8OrLatin1 = (bytes: Uint8Array) => {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1252").decode(bytes);
  }
};

export const decodeText = (bytes: Uint8Array): string => {
  if (hasPrefix(bytes, [0xff, 0xfe])) return new TextDecoder("utf-16le").decode(bytes.subarray(2));
  if (hasPrefix(bytes, [0xfe, 0xff])) return new TextDecoder("utf-16be").decode(bytes.subarray(2));
  if (hasPrefix(bytes, [0xef, 0xbb, 0xbf])) return new TextDecoder("utf-8").decode(bytes.subarray(3));
  if (looksLikeUtf16(bytes, 1)) return new TextDecoder("utf-16le").decode(bytes);
  if (looksLikeUtf16(bytes, 0)) return new TextDecoder("utf-16be").decode(bytes);
  return decodeUtf8OrLatin1(bytes);
};
