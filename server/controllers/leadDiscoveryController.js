import { searchBuyerLeads } from '../services/leadDiscoveryService.js';

export const discoverLeads = async (req, res) => {
  try {
    const { keyword, source, country } = req.body;

    if (typeof keyword !== 'string' || !keyword.trim()) {
      return res.status(400).json({ message: 'Keyword search query is required' });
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
