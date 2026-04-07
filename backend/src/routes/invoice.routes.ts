
import { Router } from 'express';
import InvoiceController from '../controllers/invoice.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

/**
 * POST /api/invoices
 * Create a new invoice with automatic duplicate verification
 */
router.post('/', InvoiceController.createInvoice.bind(InvoiceController));

/**
 * GET /api/invoices/alerts
 * Get duplicate detection alerts for accountant review
 * Query params: status (pending|reviewed|confirmed_duplicate|false_positive), alertLevel
 */
router.get('/alerts', InvoiceController.getDuplicateAlerts.bind(InvoiceController));

/**
 * PATCH /api/invoices/alerts/:alertId
 * Review/resolve a duplicate alert
 * Body: { action: 'confirmed_duplicate' | 'false_positive', reviewNote?: string }
 */
router.patch('/alerts/:alertId', InvoiceController.reviewDuplicateAlert.bind(InvoiceController));

/**
 * POST /api/invoices/alerts/:alertId/accept
 * Accept duplicate invoice and create it
 */
router.post('/alerts/:alertId/accept', InvoiceController.acceptDuplicateInvoice.bind(InvoiceController));

/**
 * POST /api/invoices/alerts/:alertId/refuse
 * Refuse duplicate invoice (mark as false positive)
 */
router.post('/alerts/:alertId/refuse', InvoiceController.refuseDuplicateInvoice.bind(InvoiceController));

/**
 * GET /api/invoices
 * Get all invoices with optional filters
 * Query params: customerId, status, search, startDate, endDate
 */
router.get('/', InvoiceController.getInvoices.bind(InvoiceController));

/**
 * GET /api/invoices/:invoiceId
 * Get invoice by ID
 */
router.get('/:invoiceId', InvoiceController.getInvoice.bind(InvoiceController));

/**
 * POST /api/invoices/:invoiceId/confirm
 * Confirm invoice (change status from draft to confirmed)
 */
router.post('/:invoiceId/confirm', InvoiceController.confirmInvoice.bind(InvoiceController));

/**
 * POST /api/invoices/:invoiceId/send
 * Send invoice by email
 */
router.post('/:invoiceId/send', InvoiceController.sendInvoiceEmail.bind(InvoiceController));

/**
 * PATCH /api/invoices/:invoiceId/payment
 * Update payment status
 */
router.patch('/:invoiceId/payment', InvoiceController.updatePaymentStatus.bind(InvoiceController));

/**
 * DELETE /api/invoices/:invoiceId
 * Delete invoice (only draft invoices)
 */
router.delete('/:invoiceId', InvoiceController.deleteInvoice.bind(InvoiceController));

export default router;
