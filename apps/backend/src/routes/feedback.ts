import { Router } from 'express';
import { db } from '@veteran/db/client';
import * as schema from '@veteran/db/schema';
import { z } from 'zod';

const router = Router();

const feedbackSchema = z.object({
  benefitId: z.string().uuid().optional(),
  isHelpful: z.boolean(),
  comment: z.string().optional(),
});

router.post('/feedback', async (req, res) => {
  try {
    const body = feedbackSchema.parse(req.body);

    const [newFeedback] = await db.insert(schema.feedback).values({
      benefitId: body.benefitId,
      isHelpful: body.isHelpful,
      comment: body.comment || null,
    }).returning();

    res.status(201).json({
      success: true,
      data: newFeedback,
    });
  } catch (error: any) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Validation failed.',
          details: error.errors,
        },
      });
    }
    res.status(500).json({ success: false, error: { message: error.message } });
  }
});

export default router;
