import { prisma } from "../database/prismaClient";
import { AppError } from "../middleware/error.middleware";

/** Stops with "not found" unless the document belongs to the user, so its existence is not given away either. */
export async function requireOwnDocument(documentId: number, userId?: number): Promise<void> {
  const doc = await prisma.document.findUnique({ where: { id: documentId }, select: { userId: true } });
  if (!doc || !userId || doc.userId !== userId) throw new AppError("Document not found", 404);
}
