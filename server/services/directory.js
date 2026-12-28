import { mapListings } from './mapListings.js';
import axios from 'axios';

const categories = new Map(Object.entries({
  dentist:'amenity=dentist', restaurant:'amenity=restaurant', cafe:'amenity=cafe',
  hotel:'tourism=hotel', hospital:'amenity=hospital', school:'amenity=school',
  pharmacy:'amenity=pharmacy', bank:'amenity=bank', lawyer:'office=lawyer',
  software:'office=it', 'software companies':'office=it', 'real estate':'office=estate_agent',
  bakery:'shop=bakery', gym:'leisure=fitness_centre', supermarket:'shop=supermarket',
  clinic:'amenity=clinic', 'coffee shop':'amenity=cafe', clothing:'shop=clothes'
}));
const normalize = s => s.normalize('NFD').replace(/\p{M}/gu,'').trim().toLowerCase();
const cache = new Map();
const regions = new Intl.DisplayNames(['en'], {type:'region'});
const invalid = message => { throw Object.assign(new Error(message), {status:400}); };

export async function directory(keyword, city) {
  if (typeof city !== 'string' || !city.trim() || city.length > 90) invalid('Enter a city, such as London, GB.');
  const term = normalize(keyword).replace(/[^\p{L}\p{N} ]/gu,' ').replace(/ +/g,' ').trim();
  if (term.length < 2 || term.length > 60) invalid('Enter a business name or category with 2–60 letters or numbers.');
  const [name, region] = normalize(city).split(',').map(s=>s.trim());
  const {default: cities} = await import('all-the-cities');
  const target = name === 'new york' ? 'new york city' : name;
  const place = cities.filter(c => normalize(c.name) === target &&
    (!region || c.country.toLowerCase() === region || normalize(regions.of(c.country)) === region))
    .sort((a,b)=>b.population-a.population)[0];
  if (!place) invalid('City not found. Try a nearby major city or add a country code, such as London, GB.');
  const [x,y] = place.loc.coordinates;
  const box = [y-.045,x-.06,y+.045,x+.06].map(n=>n.toFixed(4)).join(',');
  const category = categories.get(term) || categories.get(term.replace(/s$/,''));
  const filters = category ? ['["'+category.replace('=','"="')+'"]'] :
    ['["name"~"'+term+'",i]', '[~"^(office|shop|amenity|craft|tourism)$"~"^'+term.replaceAll(' ','_')+'$"]'];
  const query = '[out:json][timeout:10];('+filters.map(f=>'nwr'+f+'["name"][~"^(contact:)?(website|email|phone)$"~"."]('+box+');').join('')+');out tags 40;';
  const cached = cache.get(query);
  if (cached?.expires > Date.now()) return cached.result;
  const country = regions.of(place.country);
  const location = place.name+', '+country;
  let data;
  try {
    ({data} = await axios.get(process.env.OVERPASS_URL || 'https://overpass-api.de/api/interpreter', {
    params:{data:query}, paramsSerializer:{serialize:p=>'data='+encodeURIComponent(p.data)},
    family:4, timeout:16000, maxContentLength:2000000,
    headers:{'User-Agent':'EmailProAI/1.0 (https://emailpro-ai-api-32wy.onrender.com/about)'}
    }));
  if (!Array.isArray(data?.elements) || data.remark) throw new Error('Directory unavailable');
  } catch (err) {
    console.warn('Directory request failed',err.response?.status || err.code || 'invalid response');
    throw Object.assign(new Error('Directory unavailable'),{fallback:{query,country,location}});
  }

  const result = mapListings(data, location, country);
  cache.set(query,{result,expires:Date.now()+600000});
  return result;
}
