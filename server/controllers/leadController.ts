import { Response } from 'express';
import Lead from '../models/Lead.ts';
import { AuthRequest } from '../middleware/authMiddleware.ts';
import { createLeadSchema, updateLeadSchema } from '../validators/leadValidator.ts';
import { logActivity } from '../utils/logger.ts';
import { ActivityLog } from '../models/ActivityLog.ts';

export const getLeads = async (req: AuthRequest, res: Response) => {
  try {
    const { 
      status, 
      source, 
      search, 
      sortBy = 'createdAt', 
      order = 'desc',
      page = 1, 
      limit = 10 
    } = req.query;

    const pageNum = parseInt(page as string);
    const limitNum = parseInt(limit as string);

    // Initial authorization filter
    const query: Record<string, any> = req.user?.role === 'admin' ? {} : { createdBy: req.user?.id };

    // Apply filters
    if (status) query.status = status;
    if (source) query.source = source;

    // Apply search
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } }
      ];
    }

    // Sorting
    const sortOptions: Record<string, 1 | -1> = {};
    sortOptions[sortBy as string] = order === 'desc' ? -1 : 1;

    // Pagination
    const total = await Lead.countDocuments(query);
    const leads = await Lead.find(query)
      .sort(sortOptions)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum);

    res.json({
      data: leads,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum)
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch leads' });
  }
};

export const exportLeads = async (req: AuthRequest, res: Response) => {
  try {
    const { status, source, search, sortBy = 'createdAt', order = 'desc' } = req.query;

    const query: Record<string, any> = req.user?.role === 'admin' ? {} : { createdBy: req.user?.id };
    if (status) query.status = status;
    if (source) query.source = source;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { company: { $regex: search, $options: 'i' } }
      ];
    }

    const sortOptions: Record<string, 1 | -1> = {};
    sortOptions[sortBy as string] = order === 'desc' ? -1 : 1;

    const leads = await Lead.find(query).sort(sortOptions);

    const headers = ['Name', 'Email', 'Company', 'Status', 'Source', 'Value', 'Score', 'Created At'];
    const csvRows = leads.map(l => [
      `"${l.name.replace(/"/g, '""')}"`,
      `"${l.email.replace(/"/g, '""')}"`,
      `"${(l.company || '').replace(/"/g, '""')}"`,
      `"${l.status}"`,
      `"${l.source}"`,
      l.value,
      l.score,
      l.createdAt.toISOString()
    ].join(','));

    const csvContent = [headers.join(','), ...csvRows].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=leads-export.csv');
    res.status(200).send(csvContent);
  } catch (error) {
    res.status(500).json({ error: 'Failed to export leads' });
  }
};

export const getLeadById = async (req: AuthRequest, res: Response) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ error: 'Lead not found' });
    
    // Authorization check
    if (req.user?.role !== 'admin' && lead.createdBy.toString() !== req.user?.id) {
      return res.status(403).json({ error: 'Not authorized to view this lead' });
    }

    res.json(lead);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch lead' });
  }
};

export const createLead = async (req: AuthRequest, res: Response) => {
  try {
    const validatedData = createLeadSchema.parse(req.body);
    const newLead = new Lead({
      ...validatedData,
      createdBy: req.user?.id
    });
    const savedLead = await newLead.save();
    await logActivity(savedLead._id.toString(), req.user?.id!, req.user?.name!, 'CREATED', `Lead record initialized from ${savedLead.source}`);
    res.status(201).json(savedLead);
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'ZodError') {
      return res.status(400).json({ error: (error as any).errors[0].message });
    }
    res.status(400).json({ error: 'Failed to create lead' });
  }
};

export const updateLead = async (req: AuthRequest, res: Response) => {
  try {
    const validatedData = updateLeadSchema.parse(req.body);
    const lead = await Lead.findById(req.params.id);
    
    if (!lead) return res.status(404).json({ error: 'Lead not found' });
    
    // Authorization check
    if (req.user?.role !== 'admin' && lead.createdBy.toString() !== req.user?.id) {
      return res.status(403).json({ error: 'Not authorized to update this lead' });
    }

    Object.assign(lead, validatedData);
    const updatedLead = await lead.save();
    await logActivity(updatedLead._id.toString(), req.user?.id!, req.user?.name!, 'UPDATED', `Record modified by ${req.user?.name}`);
    res.json(updatedLead);
  } catch (error: unknown) {
    if (error instanceof Error && error.name === 'ZodError') {
      return res.status(400).json({ error: (error as any).errors[0].message });
    }
    res.status(400).json({ error: 'Failed to update lead' });
  }
};

export const deleteLead = async (req: AuthRequest, res: Response) => {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return res.status(404).json({ error: 'Lead not found' });

    // Authorization check
    if (req.user?.role !== 'admin' && lead.createdBy.toString() !== req.user?.id) {
      return res.status(403).json({ error: 'Not authorized to delete this lead' });
    }

    await lead.deleteOne();
    res.json({ message: 'Lead deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete lead' });
  }
};

export const getLeadActivities = async (req: AuthRequest, res: Response) => {
  try {
    const activities = await ActivityLog.find({ leadId: req.params.id }).sort({ createdAt: -1 });
    res.json(activities);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch lead activities' });
  }
};
