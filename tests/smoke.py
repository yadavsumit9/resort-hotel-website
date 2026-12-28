"""Run with python tests/smoke.py [url]. No live message or reservation is sent."""
from pathlib import Path
import sys, os, re
from datetime import date, timedelta
from playwright.sync_api import sync_playwright
url=sys.argv[1] if len(sys.argv)>1 else (Path(__file__).resolve().parents[1]/"public/index.html").as_uri()
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None,args=['--disable-gpu'])
 page=b.new_page(viewport={'width':1440,'height':925},reduced_motion='reduce')
 page.set_default_timeout(90000)
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.on('response',lambda r:errors.append((r.status,r.url)) if r.status>=400 else None)
 page.goto(url,wait_until='domcontentloaded')
 page.evaluate('document.fonts.ready')
 assert page.locator('section.chapter').count()==27
 assert page.evaluate("new Set(Array.from(document.querySelectorAll('[id]'), el=>el.id)).size===document.querySelectorAll('[id]').length")
 assert page.evaluate("""[...document.links].every(a=>!a.hash||!!document.getElementById(a.hash.slice(1)))""")
 assert page.locator('.highlights a').count()==6
 assert 'Paresh Holiday Resort' in page.title()
 assert 'Paresh Holiday Resort' in page.inner_text('h1')
 assert 'Aamvera' not in page.text_content('body')
 assert page.evaluate('document.querySelector(".hero-frames img").currentSrc.endsWith("paresh-pool.webp")')
 assert not page.locator('.stay-bar').count()
 assert page.evaluate('''() => {
   const rect = selector => document.querySelector(selector).getBoundingClientRect();
   return rect('.hero-frames img').bottom >= innerHeight &&
     rect('.hero-scallop').top >= innerHeight &&
     rect('.hero-contact').top >= innerHeight;
 }''')
 page.evaluate('window.scrollBy({top:110,behavior:"instant"})')
 assert page.evaluate("document.querySelector('.hero-contact').getBoundingClientRect().bottom <= innerHeight")
 page.click('.hero-contact')
 page.wait_for_url('**#question')
 assert page.evaluate("document.activeElement.id==='question'")
 assert page.evaluate("document.querySelector('#from').getBoundingClientRect().top > document.querySelector('#mast').getBoundingClientRect().bottom")
 page.click('#mast .mark')
 print('Hero contact shortcut passed.')
 assert page.locator('#included + .explore').count()==1
 assert page.locator('.ratings small').count()==0
 if page.evaluate('window.property.demo'):
  assert page.locator('.rating-score, .rating-stars').count()==0
  assert page.locator('.rating-logo:visible').count() > 0
 assert page.locator('#included .benefits li:visible').count()==6
 assert page.locator('#included .benefits button').count()==0
 assert page.locator('#included .estate-view').is_visible()
 assert page.locator("#included .estate-view img").evaluate("img => img.complete && img.naturalWidth > 0")
 assert page.locator("#included .benefits li").evaluate_all("""items => items.every(item => getComputedStyle(item).color === "rgb(255, 255, 255)" && getComputedStyle(item).flexDirection === "column")""")
 for a in page.locator('.highlights a').all():
  fragment=a.get_attribute("href")
  a.click()
  page.wait_for_url('**'+fragment)
  assert page.is_visible(fragment)
 page.click('#mast a[href="#contact"]')
 page.wait_for_url('**#contact')
 assert page.locator('#question').is_visible()
 page.click('#contact a[href="#enquire"]')
 page.wait_for_url('**#enquire')
 no_prices=re.compile(r"₹|\b(?:prices?|rates?|costs?|fees?|quotes?|fares?|taxes|charges?|pricing)\b|किराय|कीमत|शुल्क|किंमत|भाडे",re.I)
 for code in ['en','hi','mr','en']:
  page.evaluate("document.querySelector('.nr .lang').click()")
  page.locator('#panel .options button').nth(['en','hi','mr'].index(code)).click()
  assert page.locator('html').get_attribute('lang').startswith(code)
  assert not no_prices.search(page.text_content('body')),code
  for w in [320,375,390,430,768,1024,1280,1440,1920]:
   page.set_viewport_size(dict(width=w,height=900))
   assert page.evaluate("document.body.scrollWidth<=innerWidth+1"),(code,w)
 print('All language and viewport checks passed.')
 page.set_viewport_size(dict(width=390,height=840))
 def swipe_left(selector):
  page.eval_on_selector(selector,"""element=>{
   const send=(kind,x)=>{
    const touch=new Touch({identifier:1,target:element,clientX:x,clientY:160});
    element.dispatchEvent(new TouchEvent(kind,{bubbles:true,changedTouches:[touch],touches:kind==='touchend'?[]:[touch]}));
   };
   send('touchstart',280);send('touchend',75)
  }""")
 page.click('#mast .mark')
 page.wait_for_function('document.querySelector(".hero-frames img").currentSrc.endsWith("paresh-pool-portrait.webp")')
 page.click('.hero-contact')
 page.wait_for_url('**#question')
 assert page.evaluate("document.activeElement.id==='question'")
 page.click('#mast .mark')
 swipe_left('.mainphoto')
 assert page.locator('.pager span').first.inner_text()=='02'
 page.click('.pager [data-frame="-1"]')
 page.click('.pager [data-frame="1"]')
 assert page.locator('.pager span').first.inner_text()=='02'
 page.locator('.rooms .other-photo').first.click()
 assert page.locator('.rooms figure img.alternate').first.is_visible()
 page.click('nav .mob')
 assert page.locator('#panel .options a').count()==27
 page.locator('.category').nth(1).click()
 page.click('#content a[href="#activities"]')
 page.wait_for_url('**#activities')
 page.click('a[data-pane="birdwatching"]')
 page.click('#birdwatching [data-enquire]')
 assert page.input_value('#option')=='birds'
 page.click('#inquiry button[type="submit"]')
 assert page.inner_text('#error')
 page.fill('#guest','Demo guest')
 page.check('#flex')
 page.fill('#notes','Morning & tea <test>')
 page.click('#inquiry button[type="submit"]')
 assert 'Paresh Holiday Resort' in page.inner_text('.draft')
 assert 'Morning & tea <test>' in page.inner_text('.draft')
 assert page.locator('.draft test').count()==0
 assert not no_prices.search(page.inner_text('.draft'))
 assert 'wa.me/?text=' in page.locator('dialog a').get_attribute('href')
 page.keyboard.press('Escape')
 for target in ('dine','day','event','stay','activity'):
  page.click('[data-type="'+target+'"]')
  assert page.is_visible('#checkout')==(target=='stay')
 assert page.input_value('#notes')=='Morning & tea <test>'
 print('Navigation, review and independent enquiry drafts passed.')
 page.set_viewport_size(dict(width=1440,height=900))
 today=date.today()
 checkin=(today+timedelta(days=14)).isoformat()
 checkout=(today+timedelta(days=16)).isoformat()
 page.click('[data-type="stay"]')
 page.fill('#date',checkin)
 page.fill('#checkout',checkout)
 page.fill('#adults','4')
 page.fill('#roomCount','2')
 page.click('[data-enquire="stay:cottage"]')
 assert page.input_value('#option')=='cottage'
 assert page.input_value('#date')==checkin and page.input_value('#checkout')==checkout
 assert page.input_value('#adults')=='4' and page.input_value('#roomCount')=='2'
 page.fill('#checkout',checkin)
 page.click('#inquiry button[type="submit"]')
 assert 'Check-out' in page.inner_text('#error')
 page.fill('#checkout',checkout)
 page.click('#inquiry button[type="submit"]')
 assert 'Garden Cottage' in page.inner_text('.draft')
 page.keyboard.press('Escape')
 print('Dates, guest count, room intent and validation passed.')
 for i in (1,2,3,0):
  page.click('[data-hour="'+str(i)+'"]')
  assert page.locator('.daygrid img').nth(i).is_visible()
  assert page.locator('.daygrid img:visible').count()==1
 for i in (1,2,3,0):
  page.click('[data-leisure="'+str(i)+'"]')
  assert page.locator('.leisure .feature img').nth(i).is_visible()
  assert page.locator('#leisure-'+str(i)).is_visible()
  assert page.locator('.leisure .feature img:visible').count()==1
 page.click('[data-turn="1"]')
 page.locator('.reelshots button').first.click()
 assert page.inner_text('#panel-title')=='Morning rounds'
 page.keyboard.press('Escape')
 page.click('[data-turn="-1"]')
 assert page.locator('.reelshots figcaption').first.inner_text()=='Our hosts'
 print('Interactive itinerary, resort activities and stories passed.')
 page.click('#gallery [data-step="1"]')
 assert page.locator('.mosaic [data-place="0"] span').inner_text()=='Garden Cottage'
 page.click('#gallery [data-step="-1"]')
 page.locator('#gallery button').first.click()
 first=page.inner_text('#panel-title')
 page.keyboard.press('ArrowRight')
 assert page.inner_text('#panel-title')!=first
 page.keyboard.press('Escape')
 page.locator('#tour .tour').click()
 assert page.is_visible('#panel img')
 page.keyboard.press('Escape')
 page.click('.groundmap .expand')
 assert page.is_visible('#panel .map-view svg')
 page.keyboard.press('Escape')
 page.locator('#faq summary').last.click()
 assert page.locator('#faq details').last.get_attribute('open') is not None
 for key in ['google','mmtListing','goibiboListing','instagram','call','terms','privacy']:
  page.locator('[data-action="'+key+'"]').first.click()
  assert page.is_visible('dialog')
  page.keyboard.press('Escape')
 page.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')")
 page.wait_for_function("Array.from(document.images).every(i=>i.complete && i.naturalWidth>0)")
 assert not errors,errors
 print('Gallery, tour, FAQ, partner fallbacks and all images passed.')
 page.set_viewport_size(dict(width=375,height=840))
 page.click('[data-enquire="event:wedding"]')
 assert not page.is_visible('#checkout')
 page.fill('#guests','42')
 page.fill('#date',checkin)
 assert page.input_value('#guests')=='42'
 assert page.input_value('#date')==checkin
 page.fill('#visit-time','17:30')
 for i in [2,0]:
  page.click('.nr .lang')
  page.locator('#panel .options button').nth(i).click()
  assert page.input_value('#visit-time')=='17:30'
  assert page.input_value('#guests')=='42'
 page.select_option('#option','hall')
 page.click('#inquiry button[type="submit"]')
 assert 'Function hall' in page.inner_text('.draft') and '17:30' in page.inner_text('.draft')
 assert '42' in page.inner_text('.draft') and 'Morning & tea' not in page.inner_text('.draft')
 page.keyboard.press('Escape')
 page.click('#question button[type="submit"]')
 assert page.get_attribute('#from','aria-invalid')=='true'
 page.fill('#from','Visitor')
 page.click('#question button[type="submit"]')
 assert page.get_attribute('#question-text','aria-invalid')=='true'
 page.select_option('#topic',label='Travel & transfers')
 page.fill('#question-text','Is a pickup possible? <test>')
 page.click('#question button[type="submit"]')
 assert 'Travel & transfers' in page.inner_text('.draft') and '<test>' in page.inner_text('.draft')
 assert page.locator('.draft test').count()==0 and 'Function hall' not in page.inner_text('.draft')
 page.keyboard.press('Escape')
 assert 'pickup' in page.input_value('#question-text')
 page.click('nav .mob')
 page.locator('.category').nth(3).click()
 page.click('#content a[href="#photography"]')
 assert page.is_visible('#photography') and not page.is_visible('#lawns')
 page.click('[data-pane="hall"]')
 assert page.is_visible('#hall') and not page.is_visible('#photography')
 page.reload(wait_until='domcontentloaded')
 page.wait_for_selector('#hall',state='visible')
 assert not errors, errors
 print('Visit details, optional time, contact form, venue selection and deep links passed.')
 b.close()

