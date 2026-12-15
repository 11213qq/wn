import { readFileSync, existsSync } from 'node:fs';
import { createSign } from 'node:crypto';
const file='/etc/secrets/firebase-service-account.json';
let credential, access, expiry=0, pending;
function config(){
 if(!credential){credential=JSON.parse(readFileSync(file,'utf8')); if(credential.project_id!=='yiyingari-a1148'||!credential.private_key||!credential.client_email){credential=null;throw Error('Firebase credential mismatch');}}
 return credential;
}
export const pushConfigured=()=>existsSync(file);
async function bearer(){
 if(access&&Date.now()<expiry-60000)return access;
 if(pending)return pending;
 pending=(async()=>{const c=config(),now=Math.floor(Date.now()/1000),enc=x=>Buffer.from(JSON.stringify(x)).toString('base64url');
 const unsigned=enc({alg:'RS256',typ:'JWT'})+'.'+enc({iss:c.client_email,scope:'https://www.googleapis.com/auth/firebase.messaging',aud:'https://oauth2.googleapis.com/token',iat:now,exp:now+3600});
 const jwt=unsigned+'.'+createSign('RSA-SHA256').update(unsigned).sign(c.private_key).toString('base64url');
 const response=await fetch('https://oauth2.googleapis.com/token',{method:'POST',body:new URLSearchParams({grant_type:'urn:ietf:params:oauth:grant-type:jwt-bearer',assertion:jwt}),signal:AbortSignal.timeout(8000)});
 if(!response.ok)throw Error('Firebase OAuth '+response.status);
 const data=await response.json();access=data.access_token;expiry=Date.now()+data.expires_in*1000;return access;
 })();try{return await pending;}finally{pending=null;}
}
export async function pushDevice(token,title,body,tag){
 const key=await bearer();
 const response=await fetch('https://fcm.googleapis.com/v1/projects/yiyingari-a1148/messages:send',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},body:JSON.stringify({message:{token,notification:{title,body},data:{title,body,tag},webpush:{headers:{Urgency:'high',TTL:'300'},notification:{tag,icon:'/assets/personel-icon.svg'},fcm_options:{link:'https://yiyingari-api.onrender.com/personel.html'}}}}),signal:AbortSignal.timeout(8000)});
 if(response.ok){console.info('FCM message accepted');return true;}
 const data=await response.json().catch(()=>({}));
 if(data.error?.details?.some(x=>x.errorCode==='UNREGISTERED'))return false;
 throw Error('FCM HTTP '+response.status+' '+String(data.error?.status||'')+' '+String(data.error?.details?.find(x=>x.errorCode)?.errorCode||''));
}
