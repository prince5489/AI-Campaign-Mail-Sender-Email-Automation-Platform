import { rateLimit } from 'express-rate-limit';
import express from 'express';
import multer from 'multer';
import { discoverLeads } from '../controllers/leadDiscoveryController.js';
import {
  getLeads,
  getLeadById,
  createLead,
  updateLead,
  deleteLead,
  bulkDeleteLeads,
  importLeads,
  exportLeads,
} from '../controllers/leadController.js';
import { protect } from '../middleware/authMiddleware.js';

const upload = multer({ limits: { fileSize: 5 * 1024 * 1024 } });
const router = express.Router();

router.use(protect);

router.post('/discover', rateLimit({
  windowMs:60000, limit:10, keyGenerator:req=>String(req.user._id),
  skip:req=>req.body?.mode !== 'directory', message:{message:'Please wait a minute before searching again.'}
}), discoverLeads);
router.route('/bulk-delete').post(bulkDeleteLeads);
router.route('/import').post(upload.single('file'), importLeads);
router.route('/export').get(exportLeads);

router.route('/')
  .get(getLeads)
  .post(createLead);

router.route('/:id')
  .get(getLeadById)
  .put(updateLead)
  .delete(deleteLead);

export default router;
