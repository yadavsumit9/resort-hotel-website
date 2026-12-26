const $ = s => document.querySelector(s)
const dialog = $('dialog'), panel = $('#panel')
function show(html){
  panel.innerHTML = html
  if(!dialog.open) dialog.showModal()
  dialog.scrollTop = 0
  $('#close').focus()
}
$('#close').onclick = () => dialog.close()
$('#menu').onclick = () => $('#menu').setAttribute('aria-expanded',$('#links').classList.toggle('open'))
$('#links').onclick = () => {if($('#links').classList.contains('open')) $('#menu').click()}
const stays = [
  ['Garden Cottage','King bed · Private sit-out',6800,'cottage','A shaded porch opens onto the orchard. Inside, an arched window frames the trees.'],
  ['Courtyard Room','Queen bed · Pool view',4200,'room','Slide open the doors to the pool courtyard. The verandah is a short walk from your room.']
]
const money = n => '₹'+n.toLocaleString('en-IN')
const image = (file,alt) => '<img loading="lazy" src="'+file+'.webp" alt="'+alt+'">'
const roomInfo = i => '<h3>'+stays[i][0]+'</h3>2 guests · '+stays[i][1]+'<div class="row"><div><strong>'+money(stays[i][2])+'</strong> / night</div><button class="btn" data-room="'+i+'">View '+(i?'room':'cottage')+'</button></div>'
$('#rooms').innerHTML = stays.map(([name,,,file],i)=>'<article>'+image(file,name)+roomInfo(i)+'</article>').join('')
$('#compare').onclick = () => show('<h2>Compare stays</h2>Both include breakfast and pool access.'+roomInfo(0)+roomInfo(1))
const stories = [
  ['Pool & garden','pool','Take a morning swim, then follow the path past the cottage gardens.'],
  ['Verandah dining','lunch','Lunch comes with a view of the orchard. Try the Maharashtrian thali with fresh bhakri and a glass of chilled aam panna.'],
  ['Orchard walks','orchard','Follow the mango trees to the far end of the garden as the lights come on at dusk.'],
  ['Weddings & events','table','Gather under the trees for a family celebration. Include your event date and party size in your request.']
]
$('#stories').innerHTML = stories.map(([name,file,copy],i)=>'<details name="story" '+(i===1?'open':'')+'><summary>'+name+'</summary><p>'+copy+'</p><button data-story="'+i+'">Enquire about '+name.toLowerCase()+' ↗</button></details>').join('')
const dining = $('#stories').children[1]
function route(){
  if(location.hash==='#dining'){dining.open=true;$('#experiences').scrollIntoView()}
}
window.addEventListener('hashchange',route)
$('a[href="#dining"]').onclick=route
route()
Array.from($('#stories').children).forEach((el,i)=>el.ontoggle=()=>{
  if(el.open){
    $('#feature').src=stories[i][1]+'.webp'
    $('#feature').alt=stories[i][0]
    $('#feature').animate([{opacity:.5},{opacity:1}],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?0:350})
  }
})
const photos=[
 ['pool','The garden pool',2],['bed','Inside the cottage',1],['table','Orchard celebrations',4],['dining','The verandah',3],['orchard','Mango trees at dusk',2],['room','Courtyard Room',1],['lunch','Lunch on the verandah',3],['night','An evening swim',2],['cottage','Garden Cottage',1],['day','The pool terrace',2]
]
let selection, current, viewing=false
const categories=['All photos','Rooms','Pool & garden','Dining','Events']
function gallery(filter){
  selection=photos.filter(p=>!filter||p[2]===filter)
  $('#filters').innerHTML=categories.map((name,i)=>'<button data-filter="'+i+'" aria-pressed="'+(i===filter)+'">'+name+'</button>').join('')
  $('#photos').className=filter?'':'mosaic'
  $('#photos').innerHTML=selection.slice(0,5).map(([file,name],i)=>'<button data-photo="'+i+'">'+image(file,name)+'</button>').join('')
}
gallery(0)
function photo(i){
  current=(i+selection.length)%selection.length
  const [file,name]=selection[current]
  viewing=true
  show(image(file,name)+'<div class="row"><button data-step="-1" aria-label="Previous photo">←</button>'+name+' · '+(current+1)+'/'+selection.length+'<button data-step="1" aria-label="Next photo">→</button></div>')
}
$('#all').onclick=()=>{gallery(0);photo(0)}
dialog.onclose=()=>viewing=false
dialog.onkeydown=e=>{
  if(viewing && ['ArrowRight','ArrowLeft'].includes(e.key)) photo(current+(e.key==='ArrowRight'?1:-1))
}
$('#partners').onclick=()=>show('<h2>Booking partners</h2><p>These links open the partner homepages. Property listings are pending verification.</p><div class="row"><a class="btn" href="https://www.makemytrip.com/">MakeMyTrip ↗</a><a class="btn" href="https://www.goibibo.com/">Goibibo ↗</a></div>')
const day=86400000
const iso=t=>new Date(t).toISOString().slice(0,10)
const today=()=>iso(Date.now()+330*60000)
const pretty=d=>new Date(d).toLocaleDateString('en-IN',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'})
let start='',end='',guests=2,rooms=1,stay=0,topic=''
function booking(focus){
  show(`<h2>Plan your stay</h2><form>
  <label class="wide">Accommodation<select id="type">${stays.map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join('')}</select></label>
  <label>Check-in<input required type="date" id="in" min="${today()}" value="${start}"></label>
  <label>Check-out<input required type="date" id="out" value="${end}"></label>
  <label>Guests<input required type="number" id="count" min="1" max="20" value="${guests}"></label>
  <label>Rooms<input required type="number" id="units" min="1" max="10" value="${rooms}"></label>
  <label class="wide">Requests (optional)<textarea maxlength="500" id="note"></textarea></label>
  <div class="wide">Up to two guests per room. Demo rates exclude taxes.</div>
  <button class="btn">Review enquiry →</button></form>`)
  $('#type').value=stay
  $('#note').value=topic
  function limits(){
    $('#out').min=iso(Date.parse($('#in').value||today())+day)
    $('#units').min=Math.max(1,Math.ceil(+$('#count').value/2))
    $('#units').max=Math.min(10,+$('#count').value||10)
  }
  $('form').oninput=limits
  limits()
  $(focus||'#in').focus()
  $('form').onsubmit=e=>{
    e.preventDefault()
    start=$('#in').value; end=$('#out').value
    guests=+$('#count').value; rooms=+$('#units').value; stay=+$('#type').value; topic=$('#note').value
    $('#arrival span').textContent=pretty(start)
    $('#departure span').textContent=pretty(end)
    const party=guests+' guest'+(guests===1?'':'s')+', '+rooms+' room'+(rooms===1?'':'s')
    $('#guests span').textContent=party
    const nights=(Date.parse(end)-Date.parse(start))/day
    const total=money(stays[stay][2]*rooms*nights)
    show(`<h2>Review enquiry</h2><p>${nights} night(s) · ${party}</p><h3>${total} before taxes</h3><p>Preview only. No room is held. Copy this request or choose a recipient in WhatsApp.</p><textarea readonly aria-label="Enquiry"></textarea><div class="row"><button id="edit">Edit</button><button id="copy">Copy</button><a class="btn" target="_blank" rel="noopener">WhatsApp ↗</a></div>`)
    const message='Hello Aamvera, is the '+stays[stay][0]+' available from '+pretty(start)+' to '+pretty(end)+' for '+party+'? Please confirm the total with taxes. '+topic
    $('textarea').value=message
    $('#panel a').href='https://wa.me/?text='+encodeURIComponent(message)
    $('#edit').onclick=()=>booking()
    $('#copy').onclick=async()=>{
      try{await navigator.clipboard.writeText(message);$('#copy').textContent='Copied'}
      catch{$('textarea').select();$('#copy').textContent='Select and copy'}
    }
  }
}
$('#arrival').onclick=()=>booking()
$('#departure').onclick=()=>booking('#out')
$('#guests').onclick=()=>booking('#count')
document.addEventListener('click',e=>{
  const b=e.target.closest('button')
  if(!b)return
  const d=b.dataset
  if('plan' in d)booking()
  if('room' in d){
    const i=+d.room,[name,beds,price,,copy]=stays[i]
    show('<h2>'+name+'</h2>'+image(i?'room':'bed',name)+'<p>'+copy+'</p>'+beds+' · Breakfast for two<div class="row">'+money(price)+' / night<button class="btn" data-choose="'+i+'">Plan a stay</button></div>')
  }
  if('choose' in d){stay=+d.choose;booking()}
  if('story' in d){topic='Please share details about '+stories[d.story][0]+'.';booking()}
  if('filter' in d){gallery(+d.filter);$('#filters [aria-pressed=true]').focus({preventScroll:true})}
  if('photo' in d)photo(+d.photo)
  if('step' in d)photo(current+Number(d.step))
})
const reveal=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{
  if(isIntersecting){target.classList.add('appear');reveal.unobserve(target)}
}))
document.querySelectorAll('section,footer').forEach(el=>reveal.observe(el))
