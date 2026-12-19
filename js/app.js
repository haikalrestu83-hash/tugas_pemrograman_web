const isLibrary = false;
// Array menyimpan data JSON dan data masukan pengguna.
let catalog = [], records = [];
const key = 'uas-'+(isLibrary?'library':'schedule');
try { records = JSON.parse(localStorage.getItem(key) || '[]'); if(!Array.isArray(records)) records=[]; } catch(e) { records=[]; }
const form = document.getElementById('entry');
function renderCatalog(){
 const query = $('#search').val().toLowerCase(), filter = $('#filter').val();
 $('#cards').empty();
 for(const item of catalog){
  if(filter && item.category !== filter) continue;
  if(!(item.title+' '+item.detail+' '+item.extra).toLowerCase().includes(query)) continue;
  const card = $('<article>');
  card.append($('<span class="tag">').text(item.category), $('<h3>').text(item.title), $('<p>').text(item.detail+' • '+item.extra));
  card.append($('<button type="button" class="details">').text('Lihat detail'), $('<p class="detail">').text(item.description));
  if(isLibrary) card.append($('<button type="button" class="borrow">').text('Pinjam').attr('data-id',item.id));
  $('#cards').append(card);
 }
 if(!$('#cards').children().length) $('#cards').append($('<p>').text('Tidak ada hasil.'));
}
function load(){
 $('#load-status').text('Memuat data…');
 $.ajax({url:'data/items.json',dataType:'json',cache:false}).done(function(data){
  catalog=data; renderCatalog(); $('#load-status').text(data.length+' data berhasil dimuat melalui AJAX.');
  if(isLibrary){ $('#item').empty().append($('<option value="">').text('Pilih buku')); for(const item of catalog) $('#item').append($('<option>').val(item.id).text(item.title)); }
 }).fail(function(){ $('#load-status').text('Gagal memuat JSON. Jalankan melalui server HTTP dan coba lagi.'); });
}
function renderRecords(){
 const list=document.getElementById('list'); list.replaceChildren();
 document.getElementById('count').textContent=records.length;
 if(!records.length) list.textContent='Belum ada data.';
 for(const row of records){
  const div=document.createElement('div'); div.className='record';
  const text=document.createElement('span'); text.textContent=row.summary;
  const button=document.createElement('button'); button.type='button'; button.className='delete'; button.dataset.id=row.id; button.textContent='Hapus';
  div.append(text,button); list.append(div);
 }
}
function save(next){try{localStorage.setItem(key,JSON.stringify(next)); records=next; return true;}catch(e){notify('Penyimpanan browser gagal.',false);return false;}}
function notify(text,ok){const msg=document.getElementById('message');msg.textContent=text;msg.className=ok?'success':'error';}
form.addEventListener('submit',function(event){
 event.preventDefault();
 const v=Object.fromEntries(new FormData(form));
 for(const field of form.querySelectorAll('input,select')){if(!field.checkValidity() || !field.value.trim()){notify('Periksa kolom '+field.parentElement.textContent.trim()+'.',false);field.focus();return;}}
 let summary;
 if(isLibrary){const item=catalog.find(x=>String(x.id)===v.item);if(!item){notify('Pilih buku yang tersedia.',false);return;} summary=[v.person,v.email,item.title,v.date].join(' • ');}
 else {if(v.end<=v.date){notify('Jam selesai harus setelah jam mulai.',false);return;} summary=[v.person,v.email,v.item,v.room,v.date+'–'+v.end].join(' • ');}
 if(save([...records,{id:Date.now().toString(),summary}])){renderRecords();form.reset();notify('Data berhasil disimpan.',true);}
});
document.getElementById('search').addEventListener('input',renderCatalog);
document.getElementById('filter').addEventListener('change',renderCatalog);
$('#reload').on('click',load);
$('#search').on('focus',function(){$(this).css('border-color','#5265a0');}).on('blur',function(){$(this).css('border-color','');});
$('#cards').on('click','.details',function(){$(this).siblings('.detail').slideToggle(180);});
$('#cards').on('click','.borrow',function(){$('#item').val($(this).attr('data-id'));document.getElementById('form-section').scrollIntoView();});
$('#list').on('click','.delete',function(){if(!confirm('Hapus data ini?'))return;const id=$(this).attr('data-id');if(save(records.filter(x=>x.id!==id))){$(this).closest('.record').remove();renderRecords();notify('Data berhasil dihapus.',true);}});
renderRecords();load();
