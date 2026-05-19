import express from 'express';
import { getLeads, createLead, updateLead, deleteLead, getLeadById, exportLeads, getLeadActivities } from '../controllers/leadController.ts';
import { protect } from '../middleware/authMiddleware.ts';

const router = express.Router();

router.use(protect);

router.get('/', getLeads);
router.get('/export', exportLeads);
router.get('/:id', getLeadById);
router.get('/:id/activities', getLeadActivities);
router.post('/', createLead);
router.put('/:id', updateLead);
router.delete('/:id', deleteLead);

export default router;
