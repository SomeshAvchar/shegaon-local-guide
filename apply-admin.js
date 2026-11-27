(function(){
 var cfg=window.supabase&&window.SHEGAON_SUPABASE_URL&&window.SHEGAON_SUPABASE_ANON_KEY&&!window.SHEGAON_SUPABASE_URL.includes('YOUR_')&&!window.SHEGAON_SUPABASE_ANON_KEY.includes('YOUR_');
 var client=cfg?window.supabase.createClient(window.SHEGAON_SUPABASE_URL,window.SHEGAON_SUPABASE_ANON_KEY):null;
 var form=document.getElementById('applicationForm'),msg=document.getElementById('applicationMessage');
 var code=new URLSearchParams(location.search).get('code')||'';
 if(!client){msg.textContent='Website backend is not configured yet.';form.querySelector('button').disabled=true;}
 if(!code){msg.textContent='Invitation code is missing. Please use the private invitation link.';form.querySelector('button').disabled=true;}
 form.addEventListener('submit',async function(e){
  e.preventDefault();if(!client||!code)return;
  var button=document.getElementById('submitApplication');button.disabled=true;msg.textContent='Submitting…';
  var result=await client.rpc('submit_admin_application',{p_invite_code:code,p_full_name:document.getElementById('fullName').value.trim(),p_email:document.getElementById('email').value.trim(),p_username:document.getElementById('username').value.trim(),p_reason:document.getElementById('reason').value.trim()});
  button.disabled=false;
  if(result.error){msg.textContent=result.error.message.includes('invalid')||result.error.message.includes('expired')?'This invitation is invalid, expired, or already used.':'Application could not be submitted. Check the details and try again.';return;}
  form.hidden=true;msg.textContent='Application submitted. The Group Leader will review it.';
 });
})();
