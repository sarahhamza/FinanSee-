import { Router } from 'express';
import { InvoiceController } from '../controllers/invoice.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();
router.use(authMiddleware);

router.get('/stats', InvoiceController.getStats);
router.get('/anomalies', InvoiceController.getAnomalies);
router.post('/anomalies/run', InvoiceController.runAnomalyAnalysis);
router.get('/:id/pdf', InvoiceController.downloadPdf);
router.post('/:id/send-email', InvoiceController.sendEmail);
router.get('/', InvoiceController.getAll);
router.get('/:id', InvoiceController.getById);
router.post('/', InvoiceController.create);
router.patch('/:id/status', InvoiceController.updateStatus);
router.delete('/:id', InvoiceController.delete);

export default router;
