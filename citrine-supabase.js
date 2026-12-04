/* Citrine — autenticação e API Supabase. Chave publicável, não administrativa. */
(() => {
  'use strict';
  const client = window.supabase.createClient('https://swledaccsxcqpffjvtdh.supabase.co', "sb_publishable_CP90sN-553zB3BfUW05NTA_S5ZVPNrP", {auth:{storageKey:'citrine-auth-v1'}});
  async function call(fn,...args){
    const {data,error}=await client.rpc('citrine_call',{fn,args});
    if(error)throw new Error(error.message);
    return data;
  }
  async function ready(){
    const {data:{session}}=await client.auth.getSession();
    if(session){try{await call('getCadastros');return;}catch(e){await client.auth.signOut({scope:'local'});}}
    await new Promise(resolve=>{
      const overlay=document.createElement('div');
      overlay.setAttribute('role','dialog');overlay.setAttribute('aria-modal','true');
      overlay.style.cssText='position:fixed;inset:0;z-index:99999;background:#0f2e5c;display:grid;place-items:center;padding:20px';
      overlay.innerHTML='<form style="width:min(400px,100%);background:white;border-radius:14px;padding:28px;font:16px Arial;color:#0f2e5c;display:grid;gap:14px"><h2 style="margin:0">Citrine | GUT Gestão</h2><label>E-mail<input name="email" type="email" autocomplete="username" required style="width:100%;padding:10px;box-sizing:border-box"></label><label>Senha<input name="password" type="password" autocomplete="current-password" required style="width:100%;padding:10px;box-sizing:border-box"></label><button style="padding:12px;background:#0f2e5c;color:white;border:0;border-radius:6px">Entrar</button><div role="status" style="color:#b91c1c"></div></form>';
      document.body.append(overlay);
      const form=overlay.querySelector('form'),status=overlay.querySelector('[role=status]'),button=form.querySelector('button');
      form.onsubmit=async e=>{
        e.preventDefault();button.disabled=true;status.textContent='Verificando…';
        try{
          const {error}=await client.auth.signInWithPassword({email:form.elements.email.value.trim(),password:form.elements.password.value});
          if(error)throw error;
          await call('getCadastros');
          form.elements.password.value='';overlay.remove();resolve();
        }catch(err){await client.auth.signOut({scope:'local'});status.textContent=err.message||'Não foi possível entrar.';button.disabled=false;}
      };
    });
  }
  async function logout(){
    await client.auth.signOut({scope:'local'});
    for(const k of Object.keys(localStorage)){if(k.startsWith('ap_'))localStorage.removeItem(k);}
    location.reload();
  }
  async function access(action,email,perfil){const {data,error}=await client.rpc('citrine_access',{action,target_email:email??null,target_role:perfil??null});if(error)throw new Error(error.message);return data;}
  async function createAccess(email,perfil,password){const {data,error}=await client.functions.invoke('citrine-access-create',{body:{email,perfil,password}});if(error){let msg=error.message;try{msg=(await error.context.json()).error||msg;}catch{}throw new Error(msg);}return data;}
  window.Citrine=Object.freeze({ready,call,logout,access,createAccess});
})();