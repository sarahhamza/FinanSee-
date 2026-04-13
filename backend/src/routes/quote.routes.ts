import { Router } from 'express';
import QuoteController from '../controllers/quote.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

/**
 * GET /api/quotes
 * Get all quotes with optional filters
 * Query params: customerId, status, search, startDate, endDate
 */
router.get('/', QuoteController.getQuotes.bind(QuoteController));

/**
 * POST /api/quotes
 * Create new quote
 */
router.post('/', QuoteController.createQuote.bind(QuoteController));

/**
 * GET /api/quotes/:quoteId
 * Get quote by ID
 */
router.get('/:quoteId', QuoteController.getQuote.bind(QuoteController));

/**
 * PUT /api/quotes/:quoteId
 * Update quote (only draft quotes)
 */
router.put('/:quoteId', QuoteController.updateQuote.bind(QuoteController));

/**
 * POST /api/quotes/:quoteId/confirm
 * Confirm quote (change status to confirmed)
 */
router.post('/:quoteId/confirm', QuoteController.confirmQuote.bind(QuoteController));

/**
 * POST /api/quotes/:quoteId/send
 * Send quote by email
 */
router.post('/:quoteId/send', QuoteController.sendQuoteEmail.bind(QuoteController));

/**
 * POST /api/quotes/:quoteId/convert-to-invoice
 * Convert quote to invoice
 */
router.post('/:quoteId/convert-to-invoice', QuoteController.convertToInvoice.bind(QuoteController));

/**
 * PATCH /api/quotes/:quoteId/archive
 * Archive quote (mark as cancelled - only confirmed quotes)
 */
router.patch('/:quoteId/archive', QuoteController.archiveQuote.bind(QuoteController));

/**
 * DELETE /api/quotes/:quoteId
 * Delete quote (only draft quotes)
 */
router.delete('/:quoteId', QuoteController.deleteQuote.bind(QuoteController));

/**
 * PUT /api/quotes/backfill/link-items-to-products
 * Backfill: Link quote items to products by matching names
 */
router.put('/backfill/link-items-to-products', QuoteController.linkQuoteItemsToProducts.bind(QuoteController));

export default router;
