import { searchBuyerLeads } from '../services/leadDiscoveryService.js';

export const discoverLeads = async (req, res) => {
  try {
    const { keyword, source, country } = req.body;

    if (!keyword) {
      return res.status(400).json({ message: 'Keyword search query is required' });
    }

    const leads = await searchBuyerLeads({
      keyword,
      source: source || 'Google',
      country: country || 'United States',
      userId: req.user?._id,
    });

    res.json({
      success: true,
      query: keyword,
      source: source || 'Google',
      count: leads.length,
      leads,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
