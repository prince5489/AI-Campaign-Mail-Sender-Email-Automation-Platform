import { GoogleGenerativeAI } from '@google/generative-ai';

/**
 * Generates cold email, subject line, follow-up, intro, or CTA using Gemini AI
 */
export const generateAIEmailContent = async ({ promptType, companyName, contactName, industry, productDescription, tone = 'Professional', userApiKey }) => {
  const apiKey = userApiKey || process.env.GEMINI_API_KEY;

  let notice = 'Add a Gemini API key in Settings.';
  if (apiKey) {
    notice = 'Gemini returned an incomplete draft. Try again.';
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite' });

      const prompt = `You are EmailPro AI, an elite cold email copywriter.
Task: Write a high-converting ${promptType} cold email component.
Target Contact Name: ${contactName || 'Prospect'}
Target Company Name: ${companyName || 'Target Company'}
Target Industry: ${industry || 'General Industry'}
My Offer / Product: ${productDescription || 'B2B Sales Automation & Lead Generation SaaS'}
Tone of Voice: ${tone}

Output JSON format ONLY:
{
  "subject": "Compelling subject line under 8 words",
  "personalizedIntro": "1-2 sentence hyper-personalized opening hook",
  "body": "Clear value proposition and solution breakdown (max 3 short paragraphs)",
  "callToAction": "Low friction, single question CTA",
  "followUp": "Short value-add follow up email draft"
}`;

      const result = await model.generateContent({
        contents:[{role:'user',parts:[{text:prompt}]}],
        generationConfig:{responseMimeType:'application/json'}
      }, {timeout:25000});
      const responseText = result.response.text();
      
      const jsonMatch = responseText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const draft = JSON.parse(jsonMatch[0]);
        const fields = ['subject','body','personalizedIntro','callToAction','followUp'];
        if (fields.every(key=>typeof draft[key] === 'string') && draft.subject.trim() && draft.body.trim())
          return Object.fromEntries(fields.map(key=>[key,draft[key]]));
      }
    } catch (err) {
      notice = [400,401,403].includes(err.status) ? 'Check your Gemini API key and model access in Settings.'
        : err.status === 429 ? 'Gemini quota reached. Try again later.'
        : err.status === 404 ? 'Gemini model unavailable. Check GEMINI_MODEL.'
        : 'Gemini did not return a usable draft. Try again.';
    }
  }

  // Fallback intelligent copy synthesizer
  const safeName = contactName || 'Partner';
  const safeComp = companyName || 'your team';
  
  return {
    fallback: true, notice,
    subject: `A question for ${safeComp}`,
    personalizedIntro: `Hi ${safeName},`,
    body: productDescription || `Could you share how ${safeComp} currently handles outreach?`,
    callToAction: `Would you be open to a 5-minute chat this Thursday at 2 PM to see if this aligns with ${safeComp}'s roadmap?`,
    followUp: `Hi ${safeName},\n\nFollowing up on my previous message. Would more information be useful to ${safeComp}?`,
  };
};

/**
 * Classifies contact into category (Business, Individual, Supplier, Manufacturer, Wholesaler, Retailer, Distributor, Corporate)
 */
export const classifyContactAI = async ({ company, email, website, userApiKey }) => {
  const apiKey = userApiKey || process.env.GEMINI_API_KEY;

  if (apiKey) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite' });

      const prompt = `Classify this business contact into EXACTLY one of these categories:
['Business', 'Individual', 'Supplier', 'Manufacturer', 'Wholesaler', 'Retailer', 'Distributor', 'Corporate'].

Company Name: ${company}
Email: ${email}
Website: ${website}

Return ONLY the single category string name.`;

      const result = await model.generateContent(prompt);
      const category = result.response.text().trim();
      const validCategories = ['Business', 'Individual', 'Supplier', 'Manufacturer', 'Wholesaler', 'Retailer', 'Distributor', 'Corporate'];
      if (validCategories.includes(category)) {
        return category;
      }
    } catch (err) {
      console.warn('Gemini classification fallback:');
    }
  }

  // Fallback heuristic classification
  const lowerCompany = (company || '').toLowerCase();
  const lowerEmail = (email || '').toLowerCase();

  if (lowerCompany.includes('wholesal') || lowerCompany.includes('bulk')) return 'Wholesaler';
  if (lowerCompany.includes('mfg') || lowerCompany.includes('manufactur') || lowerCompany.includes('factory')) return 'Manufacturer';
  if (lowerCompany.includes('supply') || lowerCompany.includes('supplier')) return 'Supplier';
  if (lowerCompany.includes('distribut') || lowerCompany.includes('logistics')) return 'Distributor';
  if (lowerCompany.includes('corp') || lowerCompany.includes('inc') || lowerCompany.includes('group')) return 'Corporate';
  if (lowerEmail.includes('gmail') || lowerEmail.includes('yahoo') || lowerEmail.includes('hotmail')) return 'Individual';

  return 'Business';
};

/**
 * Generates a concise AI summary and outreach recommendation for a Lead
 */
export const generateLeadAISummary = async (lead, userApiKey) => {
  const apiKey = userApiKey || process.env.GEMINI_API_KEY;

  if (apiKey) {
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite' });

      const prompt = `Generate a concise 2-3 sentence strategic outreach summary for this sales lead.
Target Name: ${lead.contactName}
Company Name: ${lead.companyName}
Industry: ${lead.industry}
Source: ${lead.source}
Status: ${lead.status}
Score: ${lead.score}/100
Notes: ${lead.notes || 'None'}

Provide insights on the company type and suggestions for initial personalization context.`;

      const result = await model.generateContent(prompt);
      return result.response.text().trim();
    } catch (err) {
      console.warn('Gemini lead summary fallback:');
    }
  }

  // Fallback heuristic summary
  return `Lead ${lead.contactName} is the main point of contact at ${lead.companyName} within the ${lead.industry || 'Technology'} industry. With a lead score of ${lead.score || 50}/100, they were sourced via ${lead.source || 'Manual'}. Recommend initial outreach targeting their industry segment.`;
};

