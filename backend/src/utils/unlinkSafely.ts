import { promises as fs } from "fs";

export async function unlinkSafely(path?: string) {
  if (path) {
    await fs.unlink(path).catch(() => undefined);
  }
}
