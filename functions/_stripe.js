// Exclusivo del laboratorio. El retorno solo comprueba el pago de prueba.
// No crea reservas ni recibe los datos personales del formulario.
const origin='https://recoger.fornodijaume.com';
const endpoint='https://api.stripe.com/v1/checkout/sessions';
export const enabled=env=>/^(sk|rk)_test_[a-zA-Z0-9]+$/.test(env.STRIPE_TEST_SECRET_KEY||'');
export async function checkout(request,env,headers){
  const fail=status=>Response.json({ok:false},{status,headers});
  if(request.method!=='POST'||request.headers.get('origin')!==origin||
    request.headers.get('content-type')!=='application/json')return fail(403);
  if(!enabled(env))return fail(503);
  const auth={Authorization:'Bearer '+env.STRIPE_TEST_SECRET_KEY};
  try{
    const raw=await request.text();
    if(raw.length>8192)return fail(413);
    const {id,lines,cents,attempt}=JSON.parse(raw);
    if(id){
      if(!/^cs_test_[a-zA-Z0-9]{10,180}$/.test(id))return fail(400);
      const res=await fetch(endpoint+'/'+id,{headers:auth});
      const s=await res.json();
      if(!res.ok||s.livemode!==false||s.metadata?.source!=='recoger_lab'||s.currency!=='eur')return fail(404);
      return Response.json({paid:s.status==='complete'&&s.payment_status==='paid',cents:s.amount_total},{headers});
    }
    if(!Array.isArray(lines)||!lines.length||lines.length>50||!/^[a-f0-9-]{36}$/.test(attempt))return fail(400);
    const menu=await fetch('https://fornodijaume.com/api/menu-settings').then(r=>r.json());
    if(!menu.ok||!Array.isArray(menu.featured_pizzas))return fail(503);
    const catalog=new Map(menu.featured_pizzas.filter(p=>p.active!==false).map(p=>[p.id,p]));
    for(const [key,name,price] of [['agua','Agua',2],['blanco','Vino blanco',4],['tinto','Vino tinto',4],['tiramisu','Tiramisú',6],['cannolo','Cannolo helado',6]])catalog.set(key,{name,price});
    const body=new URLSearchParams({mode:'payment','metadata[source]':'recoger_lab',
      success_url:origin+'/?pago=comprobar',cancel_url:origin+'/?pago=volver'});
    let total=0;
    for(const [i,line] of lines.entries()){
      const product=catalog.get(line.id);
      if(!product||!Number.isInteger(line.quantity)||line.quantity<1||line.quantity>99)return fail(400);
      catalog.delete(line.id);
      const unit=Math.round(product.price*100);
      if(!Number.isSafeInteger(unit)||unit<1)return fail(400);
      total+=unit*line.quantity;
      const k='line_items['+i+']';
      body.set(k+'[quantity]',line.quantity);
      body.set(k+'[price_data][currency]','eur');
      body.set(k+'[price_data][unit_amount]',unit);
      body.set(k+'[price_data][product_data][name]',product.name);
    }
    if(total!==cents)return fail(409);
    const res=await fetch(endpoint,{method:'POST',headers:{...auth,'Content-Type':'application/x-www-form-urlencoded','Idempotency-Key':'recoger-'+attempt},body});
    const session=await res.json();
    if(!res.ok){
      // Nunca exponer al cliente el mensaje completo de Stripe ni la clave.
      const msg=session.error?.message||'';
      const reason=res.status===401?'credentials':res.status===403?'permissions':
        /business name|account name|public name/i.test(msg)?'business_name':
        /activate|verification|account settings/i.test(msg)?'account_setup':
        /no valid payment|activate.*payment method|no.*payment method.*available/i.test(msg)?'no_methods':
        /payment method/i.test(msg)?'payment_method':
        /currency/i.test(msg)?'currency':res.status===429?'rate_limit':'provider';
      const terms='payment method methods payment_method_types account not must required set enabled enable disabled need available card cards name supported unsupported currency country business test live invalid settings dashboard checkout use provide before first types verify email address complete missing allowed cannot currently accept payments integration default configuration configured add only registered automatic customer sandbox terms service prohibited restricted capability display mode description type publishable secret api key valid expired has no access to charges inactive active dashboard onboarding link information website register url new profile confirm create details support'.split(' ');
      const hints=Array.from(new Set(msg.toLowerCase().split(/[^a-z_]+/).filter(w=>terms.includes(w))));
      return Response.json({ok:false,reason,hints},{status:422,headers});
    }
    if(session.livemode!==false||!session.id.startsWith('cs_test_')||new URL(session.url).origin!=='https://checkout.stripe.com')return fail(424);
    return Response.json({id:session.id,url:session.url},{headers});
  }catch{return fail(400)}
}
