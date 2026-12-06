const NAME=/^[A-Za-z0-9_]{3,20}$/;
const H={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"Content-Type","Access-Control-Allow-Methods":"GET,POST,OPTIONS"};
const J=(o,s=200)=>new Response(JSON.stringify(o),{status:s,headers:{...H,"Content-Type":"application/json"}});
const good=n=>typeof n==="string"&&NAME.test(n)&&(n.match(/_/g)||[]).length<=1;
export default{async fetch(req,env){
  if(req.method==="OPTIONS")return new Response(null,{headers:H});
  if(new URL(req.url).pathname.startsWith("/api/"))return env.RANK.get(env.RANK.idFromName("main")).fetch(req);
  return env.ASSETS.fetch(req)}};
export class Rank{
  constructor(s){this.s=s}
  async fetch(req){
    const u=new URL(req.url),st=this.s.storage;let P=(await st.get("p"))||{};
    if(u.pathname==="/api/rank"){const by=u.searchParams.get("by")==="lvl"?"lvl":"gov",min=by==="lvl"?1:0;
      return J({list:Object.values(P).filter(p=>p[by]>min).sort((a,b)=>b[by]-a[by]).slice(0,50).map(p=>({n:p.n,v:p[by]}))})}
    if(req.method!=="POST")return J({error:"?"},404);
    let b;try{b=await req.json()}catch{return J({error:"Pedido inválido"},400)}
    if(u.pathname==="/api/register"){
      if(!good(b.name))return J({error:"Nome inválido"},400);
      const k=b.name.toLowerCase();if(P[k])return J({error:"Esse nome já está em uso"},409);
      const t=[...crypto.getRandomValues(new Uint8Array(16))].map(x=>x.toString(16).padStart(2,"0")).join("");
      P[k]={n:b.name,t,gov:0,lvl:1};await st.put("p",P);return J({ok:true,name:b.name,token:t})}
    if(u.pathname==="/api/score"){
      const p=good(b.name)&&P[b.name.toLowerCase()];if(!p||p.t!==b.token)return J({error:"Não autorizado"},403);
      const g=Math.floor(+b.gov),l=Math.floor(+b.lvl);
      if(g>=0&&g<=5e6&&g>p.gov)p.gov=g;if(l>=1&&l<=5000&&l>p.lvl)p.lvl=l;
      await st.put("p",P);return J({ok:true})}
    return J({error:"?"},404)}}
