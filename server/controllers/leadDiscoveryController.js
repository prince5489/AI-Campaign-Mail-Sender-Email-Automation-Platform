import { directory } from '../services/directory.js';
import { searchBuyerLeads } from '../services/leadDiscoveryService.js';

export const discoverLeads = async (req, res) => {
  try {
    const { keyword, source, country } = req.body;

    if (typeof keyword !== 'string' || !keyword.trim()) {
      return res.status(400).json({ message: 'Keyword search query is required' });
    }

    if (req.body.mode === 'directory') {
      try {
        return res.json(await directory(keyword, req.body.city));
      } catch (err) {
        if (err.status === 400 && !err.isAxiosError) return res.status(400).json({message:err.message});
        return res.status(503).json({fallback:err.fallback,message:'Public directory unavailable. Retry in a minute or search saved contacts.'});
      }
    }
    const leads = await searchBuyerLeads({
      keyword,
      source: source || 'All',
      country: country || '',
      userId: req.user?._id,
    });

    res.json({
      success: true,
      query: keyword,
      source: source || 'All',
      count: leads.length,
      leads,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
