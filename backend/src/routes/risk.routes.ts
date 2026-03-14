import { Router } from 'express';
import { RiskController } from '../controllers/risk.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = Router();
router.use(authMiddleware);

router.post('/analyze', RiskController.runAnalysis);
router.get('/score', RiskController.getRiskScore);
router.get('/alerts', RiskController.getAlerts);
router.patch('/alerts/:id/read', RiskController.markRead);
router.patch('/alerts/:id/dismiss', RiskController.dismissAlert);
router.get('/kpis', RiskController.getKPIs);
router.get('/trend', RiskController.getMonthlyTrend);

export default router;
