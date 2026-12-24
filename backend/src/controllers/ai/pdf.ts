import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../../middleware/auth.middleware";
import { AppError } from "../../middleware/error.middleware";
import { success } from "../../utils/apiResponse";
import { prisma } from "../../database/prismaClient";
import { pdfParserService } from "../../services/pdf/pdfParser.service";
import { chunkingService } from "../../services/rag/chunking.service";
import { embeddingService } from "../../services/ollama/embedding.service";
import { pdfSummaryService } from "../../services/pdf/pdfSummary.service";
import { pdfQAService } from "../../services/pdf/pdfQA.service";
import { pdfSummarizeSchema, pdfAskSchema } from "../../validators/ai.validator";
import { unlinkSafely } from "../../utils/unlinkSafely";
import { requireOwnDocument } from "../../services/ownDocument";

export const pdfActions = {
  /**
   * Upload, parse, chunk, and embed a PDF document.
   */
  async uploadPdf(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    const file = req.file;
    if (!file) {
      return next(new AppError("A PDF file is required", 400));
    }

    try {
      // 1. Extract text and page layout
      const parsed = await pdfParserService.parsePdf(file.path);

      // 2. Create document record in database
      const document = await prisma.document.create({
        data: {
          userId: req.user?.userId || null,
          title: (req.body.title || file.originalname.replace(/\.[^/.]+$/, "")).trim(),
          originalName: file.originalname,
          filePath: file.path,
          mimeType: file.mimetype,
          fileSize: file.size,
          fileType: "PDF",
          extractedText: parsed.fullText,
          status: "PROCESSING",
          metadata: {
            pageCount: parsed.pageCount,
            info: parsed.info,
          },
        },
      });

      // 3. Chunk text (page-aware)
      const chunks = chunkingService.chunkPages(parsed.pages);

      // 4. Generate embeddings and store chunks
      for (const chunk of chunks) {
        let embeddingBuffer: Buffer | null = null;
        try {
          const vector = await embeddingService.embedDocument(chunk.content);
          embeddingBuffer = embeddingService.vectorToBuffer(vector);
        } catch {
          // If embedding fails for a single chunk, chunk is still saved for keyword retrieval
        }

        await prisma.documentChunk.create({
          data: {
            documentId: document.id,
            chunkIndex: chunk.chunkIndex,
            content: chunk.content,
            pageNumber: chunk.pageNumber,
            section: chunk.section,
            tokenCount: chunk.tokenCount,
            embedding: embeddingBuffer,
          },
        });
      }

      // 5. Update document status to PROCESSED
      const updated = await prisma.document.update({
        where: { id: document.id },
        data: { status: "PROCESSED" },
        select: {
          id: true,
          title: true,
          originalName: true,
          fileSize: true,
          status: true,
          createdAt: true,
          metadata: true,
        },
      });

      return success(
        res,
        {
          documentId: updated.id,
          title: updated.title,
          originalName: updated.originalName,
          fileSize: updated.fileSize,
          pageCount: parsed.pageCount,
          chunkCount: chunks.length,
          status: updated.status,
          createdAt: updated.createdAt,
        },
        201
      );
    } catch (error) {
      await unlinkSafely(file.path);
      next(error);
    }
  },

  /**
   * Summarize an existing PDF document.
   */
  async summarizePdf(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const input = pdfSummarizeSchema.parse(req.body);
      await requireOwnDocument(input.documentId, req.user?.userId);
      const result = await pdfSummaryService.summarizeDocument(input.documentId, input.type);
      return success(res, result);
    } catch (error) {
      next(error);
    }
  },

  /**
   * Ask question about an uploaded PDF with RAG retrieval.
   */
  async askPdf(req: AuthenticatedRequest, res: Response, next: NextFunction) {
    try {
      const input = pdfAskSchema.parse(req.body);
      await requireOwnDocument(input.documentId, req.user?.userId);
      const result = await pdfQAService.askQuestion(input.documentId, input.question);
      return success(res, result);
    } catch (error) {
      next(error);
    }
  },
};
