import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../middleware/auth.middleware";
import { AppError } from "../middleware/error.middleware";
import { success } from "../utils/apiResponse";
import { prisma } from "../database/prismaClient";
import { imageAnalysisService } from "../services/vision/imageAnalysis.service";
import { ollamaService } from "../services/ollama/ollama.service";
import { getModelCatalog } from "../ai/providers";
import { imageAnalyzeSchema } from "../validators/ai.validator";
import { unlinkSafely } from "../utils/unlinkSafely";
import { pdfActions } from "./ai/pdf";
import { documentActions } from "./ai/documents";
import { questionActions } from "./ai/questions";

export const aiController = {
  /**
   * Allowlisted chat model catalogue for the model picker. Credentials and
   * endpoints stay server-side; only provider/model identifiers are returned.
   */
  async listModels(_req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      return success(res, getModelCatalog());
    } catch (error) {
      next(error);
    }
  },

  /**
   * Check Ollama status and model readiness.
   */
  async getStatus(_req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const status = await ollamaService.getStatus();
      return success(res, status);
    } catch (error) {
      next(error);
    }
  },

  ...pdfActions,

  /**
   * Analyze an image with Qwen2.5-VL vision AI.
   */
  async analyzeImage(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    const file = req.file;
    try {
      const input = imageAnalyzeSchema.parse(req.body);

      if (!file && !req.body.base64) {
        throw new AppError("An image file (or base64 image data) is required", 400);
      }

      const result = await imageAnalysisService.analyzeImage({
        filePath: file?.path,
        base64: req.body.base64,
        mimeType: file?.mimetype,
        question: input.question,
      });

      // Clean up temporary uploaded image file after analysis
      if (file?.path) {
        await unlinkSafely(file.path);
      }

      return success(res, result);
    } catch (error) {
      if (file?.path) {
        await unlinkSafely(file.path);
      }
      next(error);
    }
  },

  ...questionActions,
  ...documentActions,

  /**
   * Aggregated AI history and overview stats for the user.
   */
  async getAiHistoryOverview(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const userFilter = req.user?.userId ? { userId: req.user.userId } : undefined;

      const [totalDocuments, totalQuestions, documentsWithSummary] = await Promise.all([
        prisma.document.count({ where: userFilter }),
        prisma.generatedQuestion.count({
          where: req.user?.userId
            ? {
                OR: [
                  { userId: req.user.userId },
                  { document: { userId: req.user.userId } },
                ],
              }
            : undefined,
        }),
        prisma.document.findMany({
          where: {
            ...(userFilter || {}),
            summary: { not: null },
          },
          select: {
            id: true,
            title: true,
            originalName: true,
            summary: true,
            keyPoints: true,
            createdAt: true,
          },
          orderBy: { updatedAt: "desc" },
          take: 10,
        }),
      ]);

      const recentQuestions = await prisma.generatedQuestion.findMany({
        where: req.user?.userId
          ? {
              OR: [
                { userId: req.user.userId },
                { document: { userId: req.user.userId } },
              ],
            }
          : undefined,
        orderBy: { createdAt: "desc" },
        take: 10,
        include: {
          document: {
            select: { id: true, title: true },
          },
        },
      });

      return success(res, {
        totalDocuments,
        totalQuestions,
        readySummariesCount: documentsWithSummary.length,
        documentsWithSummary,
        recentQuestions,
      });
    } catch (error) {
      next(error);
    }
  },
};
