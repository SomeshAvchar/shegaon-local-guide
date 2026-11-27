(function () {
  'use strict';
  var USERNAME = 'somesh';
  var PASSWORD = 'maddy0803';
  var KEY = 'shegaonBusinessRequests';
  var REPORT_KEY = 'shegaonCustomerReports';
  var HIDDEN_KEY = 'shegaonHiddenListings';
  var ADDED_KEY = 'shegaonAdminAddedBusinesses';
  function addedBusinesses() { return readArray(ADDED_KEY); }
  var loginPanel = document.getElementById('loginPanel');
  var dashboardPanel = document.getElementById('dashboardPanel');
  var loginMessage = document.getElementById('loginMessage');
  function requests() { try { var value = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(value) ? value : []; } catch (e) { return []; } }
  function save(items) { localStorage.setItem(KEY, JSON.stringify(items)); }
  function readArray(key) { try { var v=JSON.parse(localStorage.getItem(key)||'[]'); return Array.isArray(v)?v:[]; } catch(e){ return []; } }
  function writeArray(key, value) { localStorage.setItem(key, JSON.stringify(value)); }
  function node(tag, cls, value) { var el = document.createElement(tag); if (cls) el.className = cls; if (value !== undefined) el.textContent = value; return el; }
  function showDashboard() { loginPanel.hidden = true; dashboardPanel.hidden = false; render(); renderReports(); renderListings(); }
  function render() {
    var items = requests();
    document.getElementById('totalCount').textContent = items.length;
    document.getElementById('pendingCount').textContent = items.filter(function (r) { return r.status === 'Pending'; }).length;
    document.getElementById('approvedCount').textContent = items.filter(function (r) { return r.status === 'Approved'; }).length;
    var box = document.getElementById('requestsList'); box.replaceChildren();
    if (!items.length) { box.appendChild(node('p', 'empty', 'No business requests received yet. New submissions will appear here.')); return; }
    items.forEach(function (r) {
      var card = node('article', 'business-request-card');
      var top = node('div', 'request-card-top');
      var titleWrap = node('div'); titleWrap.appendChild(node('h3', '', r.businessName || 'Unnamed business'));
      titleWrap.appendChild(node('span', 'meta', (r.businessType || 'Business') + ' · ' + (r.id || '')));
      top.appendChild(titleWrap); top.appendChild(node('span', 'request-status status-' + String(r.status || 'Pending').toLowerCase(), r.status || 'Pending')); card.appendChild(top);
      var details = node('div', 'request-details');
      [['Owner',r.ownerName],['Mobile',r.mobile],['Address',r.address],['Submitted',r.submittedAt ? new Date(r.submittedAt).toLocaleString() : '']].forEach(function(pair){var line=node('p');var strong=node('strong','',pair[0]+': ');line.appendChild(strong);line.appendChild(document.createTextNode(pair[1] || '—'));details.appendChild(line);});
      card.appendChild(details);
      if (r.description) card.appendChild(node('p','request-description',r.description));
      if (r.photoUrl) { var link=node('a','attachment','Open submitted photo link ↗'); link.href=r.photoUrl; link.target='_blank'; link.rel='noopener noreferrer'; card.appendChild(link); }
      var actions=node('div','application-actions');
      var approve=node('button','','Approve'); approve.type='button'; approve.addEventListener('click',function(){update(r.id,'Approved');});
      var reject=node('button','reject','Reject'); reject.type='button'; reject.addEventListener('click',function(){update(r.id,'Rejected');});
      var pending=node('button','secondary','Mark pending'); pending.type='button'; pending.addEventListener('click',function(){update(r.id,'Pending');});
      actions.append(approve,reject,pending); card.appendChild(actions); box.appendChild(card);
    });
  }
  function renderReports() {
    var box=document.getElementById('reportsList'); if(!box) return; box.replaceChildren();
    var items=readArray(REPORT_KEY);
    if(!items.length){box.appendChild(node('p','empty','No demo reports are stored in this browser yet.'));return;}
    items.forEach(function(r){
      var card=node('article','report-card'); card.appendChild(node('h3', '', r.placeName || 'Business report'));
      card.appendChild(node('p','meta',(r.status||'Pending')+' · '+(r.submittedAt?new Date(r.submittedAt).toLocaleString():'')));
      [['Reporter',r.fullName],['Mobile',r.mobile],['Email',r.email],['Issue',r.problem]].forEach(function(pair){var line=node('p');line.appendChild(node('strong','',pair[0]+': '));line.appendChild(document.createTextNode(pair[1]||'—'));card.appendChild(line);});
      var select=node('select','report-status'); ['Pending','In Progress','Resolved'].forEach(function(v){var opt=node('option','',v);opt.value=v; if((r.status||'Pending')===v)opt.selected=true;select.appendChild(opt);});
      select.addEventListener('change',function(){var all=readArray(REPORT_KEY);var found=all.find(function(x){return x.id===r.id;});if(found){found.status=select.value;writeArray(REPORT_KEY,all);}}); card.appendChild(select);
      if(r.attachmentNote) card.appendChild(node('p','meta',r.attachmentNote));
      box.appendChild(card);
    });
  }
  function renderListings(){
    var box=document.getElementById('listingsList'); if(!box) return; box.replaceChildren();
    var hidden=readArray(HIDDEN_KEY); var list=(Array.isArray(window.places)?window.places:[]).concat(addedBusinesses());
    list.forEach(function(place){var row=node('div','managed-listing');var info=node('div');info.appendChild(node('h3','',place.name));info.appendChild(node('p','meta',(place.category==='stay'?'Hotel / stay':place.category==='street'?'Street food':'Restaurant / cafe')+' · '+place.id));row.appendChild(info);
      var btn=node('button',hidden.indexOf(place.id)>=0?'secondary':'danger',hidden.indexOf(place.id)>=0?'Restore listing':'Remove listing');btn.type='button';btn.addEventListener('click',function(){var current=readArray(HIDDEN_KEY);if(current.indexOf(place.id)>=0)current=current.filter(function(id){return id!==place.id;});else current.push(place.id);writeArray(HIDDEN_KEY,current);renderListings();});row.appendChild(btn);box.appendChild(row);
    });
  }

  var addForm=document.getElementById('addBusinessForm');
  if(addForm){ addForm.addEventListener('submit',function(e){
    e.preventDefault(); var data=new FormData(addForm); var all=addedBusinesses();
    var category=String(data.get('category')||'street');
    var item={id:'admin-'+Date.now().toString(36),name:String(data.get('name')||'').trim(),category:category,address:String(data.get('address')||'').trim(),phone:String(data.get('phone')||'').trim(),description:String(data.get('description')||'').trim(),image:String(data.get('image')||'').trim(),type:category==='stay'?'HOTEL / STAY':category==='street'?'STREET FOOD':category==='cafe'?'CAFE':category==='sweets'?'SWEETS & SNACKS':'RESTAURANT',rating:'New'};
    all.unshift(item); writeArray(ADDED_KEY,all); addForm.reset(); document.getElementById('addBusinessMessage').textContent='Business added successfully. It will appear on this browser homepage.'; renderListings();
  }); }

  document.querySelectorAll('[data-tab]').forEach(function(btn){btn.addEventListener('click',function(){document.querySelectorAll('[data-tab]').forEach(function(b){b.classList.toggle('active',b===btn);b.classList.toggle('secondary',b!==btn);});document.querySelectorAll('.admin-tab-panel').forEach(function(panel){panel.hidden=panel.id!==btn.getAttribute('data-tab');});});});
  function update(id,status){var items=requests();var found=items.find(function(r){return r.id===id;});if(found){found.status=status;save(items);render();}}
  document.getElementById('loginForm').addEventListener('submit',function(e){e.preventDefault();var u=document.getElementById('adminUsername').value.trim();var p=document.getElementById('adminPassword').value;if(u===USERNAME&&p===PASSWORD){sessionStorage.setItem('shegaonAdminLoggedIn','yes');document.getElementById('adminPassword').value='';loginMessage.textContent='';showDashboard();}else{loginMessage.textContent='Incorrect username or password.';}});
  document.getElementById('logoutButton').addEventListener('click',function(){sessionStorage.removeItem('shegaonAdminLoggedIn');dashboardPanel.hidden=true;loginPanel.hidden=false;loginMessage.textContent='You have signed out.';});
  document.getElementById('refreshButton').addEventListener('click',function(){render();renderReports();renderListings();});
  if(sessionStorage.getItem('shegaonAdminLoggedIn')==='yes') showDashboard();
})();
