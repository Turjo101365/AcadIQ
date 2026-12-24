import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../../middleware/auth.middleware";
import { AppError } from "../../middleware/error.middleware";
import { success } from "../../utils/apiResponse";
import { prisma } from "../../database/prismaClient";
import { courseParserService } from "../../services/question/courseParser.service";
import { questionGeneratorService } from "../../services/question/questionGenerator.service";
import { courseGenerateQuestionsSchema } from "../../validators/ai.validator";
import { unlinkSafely } from "../../utils/unlinkSafely";
import { requireOwnDocument } from "../../services/ownDocument";

export const questionActions = {
  /**
   * Generate questions from course outline / syllabus.
   */
  async generateCourseQuestions(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    const file = req.file;
    try {
      const input = courseGenerateQuestionsSchema.parse(req.body);

      let courseText = input.courseText;
      let documentId = input.documentId;
      if (documentId) await requireOwnDocument(documentId, req.user?.userId);

      if (file) {
        const parsed = await courseParserService.parseCourseFile(file.path, file.mimetype);
        courseText = parsed.rawText;

        // Persist course outline document record
        const doc = await prisma.document.create({
          data: {
            userId: req.user?.userId || null,
            title: file.originalname.replace(/\.[^/.]+$/, ""),
            originalName: file.originalname,
            filePath: file.path,
            mimeType: file.mimetype,
            fileSize: file.size,
            fileType: "COURSE_OUTLINE",
            extractedText: parsed.rawText,
            status: "PROCESSED",
            metadata: {
              detectedTopics: parsed.topics,
            },
          },
        });
        documentId = doc.id;
      } else if (documentId && !courseText) {
        const existing = await prisma.document.findUnique({
          where: { id: documentId },
          select: { extractedText: true },
        });
        if (!existing || !existing.extractedText) {
          throw new AppError("Document not found or contains no course outline text", 404);
        }
        courseText = existing.extractedText;
      }

      if (!courseText) {
        throw new AppError("Course outline file or text content is required", 400);
      }

      const result = await questionGeneratorService.generateQuestions({
        courseText,
        documentId,
        userId: req.user?.userId,
        questionCount: input.questionCount,
        questionType: input.questionType,
        difficulty: input.difficulty,
        topic: input.topic,
        includeAnswers: input.includeAnswers,
        includeExplanations: input.includeExplanations,
      });

      return success(res, result);
    } catch (error) {
      if (file?.path) {
        await unlinkSafely(file.path);
      }
      next(error);
    }
  },

  /**
   * List generated questions history for the user.
   */
  async getQuestionsHistory(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const documentId = req.query.documentId ? Number(req.query.documentId) : undefined;
      const type = typeof req.query.type === "string" && req.query.type ? req.query.type : undefined;
      const difficulty = typeof req.query.difficulty === "string" && req.query.difficulty ? req.query.difficulty : undefined;
      const search = typeof req.query.search === "string" && req.query.search.trim() ? req.query.search.trim() : undefined;
      const limit = req.query.limit ? Math.min(Number(req.query.limit), 100) : 50;

      const where: any = {};
      if (req.user?.userId) {
        where.OR = [
          { userId: req.user.userId },
          { document: { userId: req.user.userId } },
        ];
      }
      if (documentId) where.documentId = documentId;
      if (type) where.type = type;
      if (difficulty) where.difficulty = difficulty;
      if (search) {
        where.AND = [
          ...(where.AND || []),
          {
            OR: [
              { question: { contains: search } },
              { topic: { contains: search } },
            ],
          },
        ];
      }

      const questions = await prisma.generatedQuestion.findMany({
        where,
        orderBy: { createdAt: "desc" },
        take: limit,
        include: {
          document: {
            select: { id: true, title: true, originalName: true },
          },
        },
      });

      return success(res, questions);
    } catch (error) {
      next(error);
    }
  },

  /**
   * Delete a generated question.
   */
  async deleteQuestion(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const id = Number(req.params.id);
      if (!id || Number.isNaN(id)) {
        throw new AppError("Invalid question ID", 400);
      }

      const q = await prisma.generatedQuestion.findUnique({
        where: { id },
        include: { document: { select: { userId: true } } },
      });

      if (!q) {
        throw new AppError("Question not found", 404);
      }

      if (q.userId !== req.user?.userId && q.document?.userId !== req.user?.userId) {
        throw new AppError("You do not have permission to delete this question", 403);
      }

      await prisma.generatedQuestion.delete({ where: { id } });
      return success(res, { deleted: true, questionId: id });
    } catch (error) {
      next(error);
    }
  },
};
