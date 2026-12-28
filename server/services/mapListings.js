export function mapListings(data, location, country) {
  const leads = data.elements.filter(e=>e.tags?.name).map(({type,id,tags:t})=>{
    const email = (t['contact:email'] || t.email || '').split(';')[0].trim();
    const site = t['contact:website'] || t.website || '';
    return {name:t.name,company:t.name,country,phone:t['contact:phone'] || t.phone || '',
      email:/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ? email : '',
      website:/^https?:\/\//i.test(site) ? site : '',
      listing:'https://www.openstreetmap.org/'+type+'/'+id};
  }).sort((a,b)=>Number(Boolean(b.email))-Number(Boolean(a.email)));
  return {leads,count:leads.length,location,success:true};
}
