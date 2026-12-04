/* Gerenciamento de acesso exclusivo do Citrine */
window.mountCitrineAccess=async function(){
const api=window.Citrine,button=document.getElementById('citrine-access-btn');
try{if((await api.access('me')).perfil!=='admin')return;}catch{return;}
button.hidden=false;
const dialog=document.createElement('dialog');
dialog.style.cssText='width:min(760px,94vw);max-height:90vh;overflow:auto;border:1px solid #c9d6e8;border-radius:12px;padding:22px;color:#1b2a41;background:white';
dialog.innerHTML='<div style="display:flex;justify-content:space-between;align-items:center"><h2 style="margin:0">Gerenciamento de acessos</h2><button type="button" data-close>Fechar ×</button></div><p style="color:#6b7a90">Permissões exclusivas do Citrine. Não alteram os acessos de outros sistemas.</p><form style="display:grid;gap:12px;border:1px solid #c9d6e8;border-radius:8px;padding:16px"><strong>Criar ou liberar acesso</strong><label>E-mail <input name="email" type="email" required autocomplete="off" style="width:100%;padding:9px"></label><label>Perfil <select name="perfil" style="width:100%;padding:9px"><option value="operador">Operador</option><option value="admin">Administrador</option></select></label><label>Senha inicial (somente para novos usuários) <input name="password" type="password" autocomplete="new-password" minlength="12" maxlength="128" placeholder="Mínimo de 12 caracteres" style="width:100%;padding:9px"></label><small>Se o e-mail já existir, a senha atual será mantida.</small><button type="submit" style="background:#0f2e5c;color:white;border:0;padding:11px;border-radius:6px">Salvar acesso</button></form><p role="status" aria-live="polite"></p><h3>Usuários autorizados</h3><div data-list style="display:grid;gap:8px"></div>';
document.body.append(dialog);
const form=dialog.querySelector('form'),status=dialog.querySelector('[role=status]'),list=dialog.querySelector('[data-list]');
function msg(t,error=false){status.textContent=t;status.style.color=error?'#d14343':'#1e9e5a';}
async function refresh(){
const users=await api.access('list');list.replaceChildren();
for(const u of users){
const row=document.createElement('div');row.style.cssText='display:flex;gap:8px;align-items:center;flex-wrap:wrap;border:1px solid #c9d6e8;padding:12px;border-radius:8px';
const email=document.createElement('strong');email.textContent=u.email;email.style.flex='1';email.style.overflowWrap='anywhere';
const select=document.createElement('select');for(const [value,label] of [['operador','Operador'],['admin','Administrador']]){const opt=new Option(label,value);select.add(opt);}select.value=u.perfil;
const save=document.createElement('button');save.textContent='Alterar';save.onclick=async()=>{if(!confirm('Alterar o perfil de '+u.email+'?'))return;try{await api.access('grant',u.email,select.value);msg('Perfil atualizado.');await refresh();}catch(e){msg(e.message,true);}};
const revoke=document.createElement('button');revoke.textContent='Revogar';revoke.style.color='#d14343';revoke.onclick=async()=>{if(!confirm('Revogar somente o acesso ao Citrine de '+u.email+'?'))return;try{await api.access('revoke',u.email);msg('Acesso revogado.');await refresh();}catch(e){msg(e.message,true);}};
row.append(email,select,save,revoke);list.append(row);
}
}
button.onclick=async()=>{dialog.showModal();msg('Carregando…');try{await refresh();msg('');}catch(e){msg(e.message,true);}};
dialog.querySelector('[data-close]').onclick=()=>dialog.close();
form.onsubmit=async e=>{e.preventDefault();const b=form.querySelector('[type=submit]');b.disabled=true;msg('Salvando…');try{await api.createAccess(form.elements.email.value,form.elements.perfil.value,form.elements.password.value);form.reset();await refresh();msg('Acesso cadastrado com sucesso.');}catch(err){msg(err.message,true);}finally{form.elements.password.value='';b.disabled=false;}};
};