import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../../middleware/auth.middleware";
import { AppError } from "../../middleware/error.middleware";
import { success } from "../../utils/apiResponse";
import { prisma } from "../../database/prismaClient";
import { unlinkSafely } from "../../utils/unlinkSafely";

export const documentActions = {
  /**
   * Get single document metadata.
   */
  async getDocument(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        throw new AppError("Invalid document ID", 400);
      }

      const doc = await prisma.document.findUnique({
        where: { id },
        select: {
          id: true,
          title: true,
          originalName: true,
          mimeType: true,
          fileSize: true,
          fileType: true,
          summary: true,
          keyPoints: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          metadata: true,
          _count: {
            select: { chunks: true, questions: true },
          },
        },
      });

      if (!doc) {
        throw new AppError("Document not found", 404);
      }

      return success(res, {
        ...doc,
        chunkCount: doc._count.chunks,
        questionCount: doc._count.questions,
      });
    } catch (error) {
      next(error);
    }
  },

  /**
   * Delete a document and all related chunks/questions.
   */
  async deleteDocument(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const id = Number(req.params.id);
      if (!Number.isInteger(id) || id <= 0) {
        throw new AppError("Invalid document ID", 400);
      }

      const doc = await prisma.document.findUnique({
        where: { id },
        select: { id: true, filePath: true, userId: true },
      });

      if (!doc) {
        throw new AppError("Document not found", 404);
      }

      // Check ownership if user is logged in
      if (req.user?.userId && doc.userId && doc.userId !== req.user.userId) {
        throw new AppError("You do not have permission to delete this document", 403);
      }

      // Remove physical file
      await unlinkSafely(doc.filePath);

      // Cascade delete in database
      await prisma.document.delete({
        where: { id },
      });

      return success(res, { deleted: true, documentId: id });
    } catch (error) {
      next(error);
    }
  },

  /**
   * List uploaded documents for the user.
   */
  async listDocuments(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const docs = await prisma.document.findMany({
        where: req.user?.userId ? { userId: req.user.userId } : undefined,
        orderBy: { createdAt: "desc" },
        take: 30,
        select: {
          id: true,
          title: true,
          originalName: true,
          fileType: true,
          fileSize: true,
          status: true,
          summary: true,
          keyPoints: true,
          createdAt: true,
          metadata: true,
          _count: {
            select: { chunks: true, questions: true },
          },
        },
      });

      return success(
        res,
        docs.map((d) => ({
          ...d,
          chunkCount: d._count.chunks,
          questionCount: d._count.questions,
        }))
      );
    } catch (error) {
      next(error);
    }
  },
};
