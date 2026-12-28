import express from 'express';
import {
  getContacts,
  createContact,
  updateContact,
  deleteContact,
  bulkDeleteContacts,
  importCSVContacts,
  extractEmailsController,
  batchClassifyContacts,
} from '../controllers/contactController.js';
import { protect, authorize } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.route('/').get(getContacts).post(createContact);
router.route('/bulk-delete').post(bulkDeleteContacts);
router.route('/import-csv').post(importCSVContacts);
router.route('/extract-emails').post(authorize('Admin'), extractEmailsController);
router.route('/batch-classify').post(batchClassifyContacts);

router.route('/:id').put(updateContact).delete(deleteContact);

export default router;
