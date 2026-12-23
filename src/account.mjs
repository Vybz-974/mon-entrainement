// Auth is managed by the official Supabase client. No training data enters this module.
const FALLBACK='La connexion au service est indisponible. Réessaie avec du réseau.';
const messageFor=error=>({invalid_credentials:'Adresse e-mail ou mot de passe incorrect.',email_not_confirmed:'Confirme d’abord ton adresse e-mail.',over_email_send_rate_limit:'Trop de demandes. Patiente avant de réessayer.',email_address_not_authorized:'Cette adresse ne peut pas recevoir d’e-mail dans la bêta.',weak_password:'Choisis un mot de passe plus robuste.',same_password:'Choisis un mot de passe différent.'}[error?.code]||FALLBACK);
export function createAccount(client,{onChange=()=>{},onRecovery=()=>{},defer=fn=>setTimeout(fn,0)}={}){
 let state={status:'checking',mode:'login',busy:false,notice:'',email:'',tier:'unknown',hasSession:false},revision=0;
 const update=patch=>{state={...state,...patch};onChange({...state});};
 const refresh=async()=>{
  const rev=++revision;
  try{
   const {data:sessionData,error:sessionError}=await client.auth.getSession();if(rev!==revision)return;
   if(sessionError)throw sessionError;
   if(!sessionData?.session){update({status:'guest',email:'',tier:'unknown',hasSession:false});return;}
   update({hasSession:true,tier:'unknown'});
   const {data,error}=await client.auth.getUser();if(rev!==revision)return;if(error||!data?.user)throw error||Error('Session non vérifiée');
   const {data:entitlement,error:rightError}=await client.from('entitlements').select('premium_active').eq('user_id',data.user.id).maybeSingle();if(rev!==revision)return;
   update({status:'signed',email:data.user.email||'',tier:rightError?'unknown':entitlement?.premium_active===true?'premium':'free',hasSession:true});
  }catch{if(rev===revision)update({status:'unavailable',email:'',tier:'unknown'});}
 };
 const initialize=()=>{
  client.auth.onAuthStateChange((event,session)=>{
   if(event==='PASSWORD_RECOVERY'){++revision;update({mode:'update',status:'signed',hasSession:true,tier:'unknown',notice:'Choisis ton nouveau mot de passe.'});onRecovery();return;}
   if(event==='SIGNED_OUT'){++revision;update({status:'guest',mode:'login',email:'',tier:'unknown',hasSession:false});return;}
   if(event==='INITIAL_SESSION'||event==='SIGNED_IN'||event==='TOKEN_REFRESHED'||event==='USER_UPDATED')defer(()=>{if(!state.busy&&state.mode!=='update')void refresh();});
  });
  void refresh();
 };
 const mode=next=>{if(state.busy||!['login','signup','reset'].includes(next)||state.mode==='update')return;update({mode:next,notice:''});};
 const submit=async({email='',password=''})=>{
  if(state.busy)return;const current=state.mode;email=email.trim();
  if(current!=='update'&&!email){update({notice:'Saisis ton adresse e-mail.'});return;}
  if(['signup','update'].includes(current)&&password.length<12){update({notice:'Choisis au moins 12 caractères.'});return;}
  if(current==='login'&&!password){update({notice:'Saisis ton mot de passe.'});return;}
  ++revision;update({busy:true,notice:'',tier:'unknown'});
  try{
   let result;
   if(current==='signup')result=await client.auth.signUp({email,password});
   if(current==='login')result=await client.auth.signInWithPassword({email,password});
   if(current==='reset')result=await client.auth.resetPasswordForEmail(email);
   if(current==='update')result=await client.auth.updateUser({password});
   if(result?.error)throw result.error;
   if(current==='signup'&&!result?.data?.session)update({mode:'login',notice:'Vérifie ta boîte mail et confirme ton adresse, puis connecte-toi.'});
   else if(current==='reset')update({mode:'login',notice:'Si cette adresse est autorisée, tu recevras un lien de réinitialisation.'});
   else if(current==='update'){const out=await client.auth.signOut({scope:'local'});if(out.error)throw out.error;update({mode:'login',notice:'Mot de passe modifié. Reconnecte-toi.'});}
   await refresh();
  }catch(error){update({notice:messageFor(error)});}
  finally{update({busy:false});}
 };
 const signOut=async()=>{
  if(state.busy)return;++revision;update({busy:true,tier:'unknown',notice:''});
  try{const {error}=await client.auth.signOut({scope:'local'});if(error)throw error;update({status:'guest',mode:'login',email:'',tier:'unknown',hasSession:false,notice:'Tu es déconnecté. Tes séances restent sur cet appareil.'});}
  catch{update({status:'unavailable',tier:'unknown',notice:'Déconnexion non confirmée. Réessaie avec du réseau.'});}
  finally{update({busy:false});}
 };
 return {initialize,refresh,mode,submit,signOut,getState:()=>({...state})};
}
