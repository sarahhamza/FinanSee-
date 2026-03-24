import express from 'express';
import customerController from '../controllers/customer.controller';
import { authMiddleware } from '../middlewares/auth.middleware';
import multer from 'multer';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });

// All routes require authentication
router.use(authMiddleware);

// Get all customers with filters
router.get('/', customerController.getCustomers.bind(customerController));

// Get customers by segment
router.get('/segment/filter', customerController.getCustomersBySegment.bind(customerController));

// Get a specific customer
router.get('/:id', customerController.getCustomer.bind(customerController));

// Create a new customer
router.post('/', customerController.createCustomer.bind(customerController));

// Update a customer
router.put('/:id', customerController.updateCustomer.bind(customerController));

// Delete a customer
router.delete('/:id', customerController.deleteCustomer.bind(customerController));

// Import customers from file
router.post('/import', upload.single('file'), customerController.importCustomers.bind(customerController));

export default router;
