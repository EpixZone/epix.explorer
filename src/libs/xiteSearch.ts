import { bech32, bech32m } from '@scure/base';

// Legacy Xites share the 20-byte account format. A 32-byte Bech32 account
// and a native Xite can have the same length but use different checksums.
export function epixAddressKind(value: string) {
  if (!value.startsWith('epix1')) return 'other';
  if (value !== value.toLowerCase() || (value.length !== 43 && value.length !== 63)) {
    return 'invalid';
  }
  const classic = bech32.decodeUnsafe(value);
  if (classic && classic.prefix === 'epix') {
    const bytes = bech32.fromWordsUnsafe(classic.words);
    if (bytes && bytes.length === 20) return 'legacy';
    if (bytes && bytes.length === 32) return 'account';
  }
  const native = bech32m.decodeUnsafe(value);
  if (native && native.prefix === 'epix') {
    const bytes = bech32m.fromWordsUnsafe(native.words);
    if (bytes && bytes.length === 32) return 'hybrid';
  }
  return 'invalid';
}
