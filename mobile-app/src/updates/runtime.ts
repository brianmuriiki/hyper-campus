export function isRuntimeAtLeast(runtimeVersion: string | null | undefined, minimumVersion: string) {
  if (!runtimeVersion) return false;
  const runtime = runtimeVersion.split('.').map(Number);
  const minimum = minimumVersion.split('.').map(Number);
  const length = Math.max(runtime.length, minimum.length);
  for (let index = 0; index < length; index += 1) {
    const currentPart = runtime[index] || 0;
    const minimumPart = minimum[index] || 0;
    if (!Number.isFinite(currentPart) || !Number.isFinite(minimumPart)) return false;
    if (currentPart > minimumPart) return true;
    if (currentPart < minimumPart) return false;
  }
  return true;
}
