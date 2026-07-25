// intentionally empty

// C-SAT registration countdown
(function(){
  var target = new Date('2026-09-30T23:59:59+05:30').getTime();
  function tick(){
    var diff = target - Date.now();
    var days = Math.max(0, Math.ceil(diff / 86400000));
    document.querySelectorAll('.csat-countdown-days').forEach(function(el){ el.textContent = days; });
  }
  tick();
  setInterval(tick, 60000);
  new MutationObserver(tick).observe(document.body, {childList:true, subtree:true});
})();

// ===== New-Age BBA Pillars: modal + drag-pause =====
(function(){
  function init(){
    var modal = document.querySelector('[data-pillar-modal]');
    var slot = modal && modal.querySelector('[data-pillar-slot]');
    var tpl = modal && modal.querySelector('[data-pillar-panels]');
    var marquee = document.querySelector('[data-pillar-marquee]');
    if(!modal || !slot || !tpl || modal.dataset.bound) return;
    modal.dataset.bound = '1';
    // Portal the modal to <body> so `position: fixed` escapes any
    // content-visibility / transform / filter ancestor containing block.
    if(modal.parentElement !== document.body) document.body.appendChild(modal);

    function open(i){
      var panels = tpl.content.querySelectorAll('[data-pillar-panel]');
      var src = tpl.content.querySelector('[data-pillar-panel="'+i+'"]');
      if(!src) return;
      slot.innerHTML = '';
      slot.appendChild(src.cloneNode(true));
      modal.classList.add('is-open');
      document.body.style.overflow = 'hidden';
    }
    function close(){
      modal.classList.remove('is-open');
      slot.innerHTML = '';
      document.body.style.overflow = '';
    }
    document.addEventListener('click', function(e){
      var opener = e.target.closest('[data-pillar-open]');
      if(opener){ e.preventDefault(); open(opener.getAttribute('data-pillar-open')); return; }
      if(e.target.closest('[data-pillar-close]')){ close(); }
    });
    document.addEventListener('keydown', function(e){ if(e.key==='Escape') close(); });

    // Touch: pause marquee while user swipes
    if(marquee){
      var t;
      marquee.addEventListener('touchstart', function(){ marquee.classList.add('is-paused'); clearTimeout(t); }, {passive:true});
      marquee.addEventListener('touchend', function(){ t = setTimeout(function(){ marquee.classList.remove('is-paused'); }, 1500); }, {passive:true});
    }
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  // Also try again in case content is injected after script runs
  setTimeout(init, 100);
})();

/* --- Marquee auto-flow for Partner Campuses, Leadership, Scholarship Details --- */
(function(){
  function initMarquee(track, speed){
    if(!track || track.dataset.marqueeInit) return;
    track.dataset.marqueeInit = '1';
    // Duplicate children once for seamless loop
    const originals = Array.from(track.children);
    if(originals.length === 0) return;
    originals.forEach(function(n){
      const c = n.cloneNode(true);
      c.setAttribute('aria-hidden','true');
      track.appendChild(c);
    });
    let paused = false;
    track.addEventListener('mouseenter', function(){ paused = true; });
    track.addEventListener('mouseleave', function(){ paused = false; });
    track.style.scrollBehavior = 'auto';
    let last = performance.now();
    function tick(now){
      const dt = now - last; last = now;
      if(!paused){
        track.scrollLeft += (speed * dt) / 1000;
        const half = track.scrollWidth / 2;
        if(track.scrollLeft >= half){ track.scrollLeft -= half; }
      }
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  function convertGridToMarquee(grid){
    if(!grid || grid.dataset.marqueeInit) return;
    // Wrap grid: change classes to a flex scroller
    grid.className = 'flex gap-6 sm:gap-7 overflow-x-auto pb-4 [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden';
    // ensure children keep width
    Array.from(grid.children).forEach(function(ch){
      ch.style.flex = '0 0 auto';
      if(!ch.style.width) ch.style.width = 'min(320px, 80vw)';
    });
    initMarquee(grid, 40);
  }

  function findSectionByHeading(text){
    const headings = document.querySelectorAll('h1,h2,h3');
    for(const h of headings){
      if(h.textContent && h.textContent.trim().toLowerCase().includes(text.toLowerCase())){
        return h.closest('section');
      }
    }
    return null;
  }

  function boot(){
    // Partner Campuses
    const partner = findSectionByHeading('Choose from');
    if(partner){
      const track = partner.querySelector('.overflow-x-auto');
      if(track) initMarquee(track, 50);
    }
    // Scholarship Details (C-SAT 2026)
    const sch = findSectionByHeading('Sunstone C-SAT 2026');
    if(sch){
      const track = sch.querySelector('.overflow-x-auto');
      if(track) initMarquee(track, 45);
    }
    // Leadership - kept as static grid (no marquee)

    // FAQ: collapse answers by default and toggle on click
    const faqButtons = document.querySelectorAll('button[aria-expanded]');
    faqButtons.forEach(btn => {
      const panel = btn.nextElementSibling;
      if(!panel || !panel.classList.contains('overflow-hidden')) return;
      const setState = (open) => {
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        panel.style.height = open ? 'auto' : '0px';
        panel.style.opacity = open ? '1' : '0';
        const chev = btn.querySelector('svg.lucide-chevron-down');
        if(chev){ chev.parentElement.style.transform = open ? 'rotate(180deg)' : 'rotate(0deg)'; }
      };
      setState(btn.getAttribute('aria-expanded') === 'true');
      btn.addEventListener('click', () => {
        const isOpen = btn.getAttribute('aria-expanded') === 'true';
        // Close others (accordion behavior)
        faqButtons.forEach(other => {
          if(other !== btn){
            const p = other.nextElementSibling;
            if(p && p.classList.contains('overflow-hidden')){
              other.setAttribute('aria-expanded','false');
              p.style.height = '0px';
              p.style.opacity = '0';
              const c = other.querySelector('svg.lucide-chevron-down');
              if(c){ c.parentElement.style.transform = 'rotate(0deg)'; }
            }
          }
        });
        setState(!isOpen);
      });
    });
  }


  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    setTimeout(boot, 0);
  }
})();

/* --- State → City cascading dropdown for lead form --- */
(function(){
  const STATE_CITIES = {
    "Andhra Pradesh": ["Visakhapatnam","Vijayawada","Guntur","Nellore","Kurnool","Tirupati","Rajahmundry","Kakinada","Anantapur","Kadapa"],
    "Arunachal Pradesh": ["Itanagar","Naharlagun","Pasighat","Tawang","Ziro"],
    "Assam": ["Guwahati","Silchar","Dibrugarh","Jorhat","Nagaon","Tinsukia","Tezpur"],
    "Bihar": ["Patna","Gaya","Bhagalpur","Muzaffarpur","Darbhanga","Purnia","Bihar Sharif","Ara","Begusarai","Katihar"],
    "Chhattisgarh": ["Raipur","Bhilai","Bilaspur","Korba","Durg","Rajnandgaon","Jagdalpur"],
    "Goa": ["Panaji","Margao","Vasco da Gama","Mapusa","Ponda"],
    "Gujarat": ["Ahmedabad","Surat","Vadodara","Rajkot","Bhavnagar","Jamnagar","Junagadh","Gandhinagar","Anand","Navsari"],
    "Haryana": ["Gurugram","Faridabad","Panipat","Ambala","Yamunanagar","Rohtak","Hisar","Karnal","Sonipat","Panchkula","Palwal"],
    "Himachal Pradesh": ["Shimla","Dharamshala","Solan","Mandi","Kullu","Manali","Palampur"],
    "Jharkhand": ["Ranchi","Jamshedpur","Dhanbad","Bokaro","Deoghar","Hazaribagh"],
    "Karnataka": ["Bengaluru","Mysuru","Hubli","Mangaluru","Belagavi","Davangere","Ballari","Tumakuru","Shivamogga"],
    "Kerala": ["Thiruvananthapuram","Kochi","Kozhikode","Thrissur","Kollam","Kannur","Alappuzha","Palakkad"],
    "Madhya Pradesh": ["Bhopal","Indore","Gwalior","Jabalpur","Ujjain","Sagar","Dewas","Satna","Ratlam","Rewa"],
    "Maharashtra": ["Mumbai","Pune","Nagpur","Nashik","Aurangabad","Solapur","Thane","Navi Mumbai","Kolhapur","Amravati"],
    "Manipur": ["Imphal","Thoubal","Bishnupur","Churachandpur"],
    "Meghalaya": ["Shillong","Tura","Jowai","Nongstoin"],
    "Mizoram": ["Aizawl","Lunglei","Champhai","Serchhip"],
    "Nagaland": ["Kohima","Dimapur","Mokokchung","Tuensang"],
    "Odisha": ["Bhubaneswar","Cuttack","Rourkela","Berhampur","Sambalpur","Puri","Balasore"],
    "Punjab": ["Ludhiana","Amritsar","Jalandhar","Patiala","Bathinda","Mohali","Pathankot","Hoshiarpur"],
    "Rajasthan": ["Jaipur","Jodhpur","Udaipur","Kota","Ajmer","Bikaner","Alwar","Bhilwara","Sikar"],
    "Sikkim": ["Gangtok","Namchi","Gyalshing","Mangan"],
    "Tamil Nadu": ["Chennai","Coimbatore","Madurai","Tiruchirappalli","Salem","Tirunelveli","Erode","Vellore","Thoothukudi","Tiruppur"],
    "Telangana": ["Hyderabad","Warangal","Nizamabad","Karimnagar","Khammam","Ramagundam"],
    "Tripura": ["Agartala","Udaipur","Dharmanagar","Kailashahar"],
    "Uttar Pradesh": ["Lucknow","Kanpur","Ghaziabad","Agra","Varanasi","Meerut","Prayagraj","Noida","Bareilly","Aligarh","Moradabad","Gorakhpur"],
    "Uttarakhand": ["Dehradun","Haridwar","Roorkee","Haldwani","Rudrapur","Rishikesh","Nainital"],
    "West Bengal": ["Kolkata","Howrah","Durgapur","Asansol","Siliguri","Bardhaman","Malda","Kharagpur"],
    "Delhi": ["New Delhi","North Delhi","South Delhi","East Delhi","West Delhi","Central Delhi","Dwarka","Rohini"],
    "Chandigarh": ["Chandigarh"],
    "Jammu and Kashmir": ["Srinagar","Jammu","Anantnag","Baramulla","Udhampur","Kathua"],
    "Ladakh": ["Leh","Kargil"],
    "Puducherry": ["Puducherry","Karaikal","Mahe","Yanam"],
    "Andaman and Nicobar Islands": ["Port Blair","Car Nicobar","Diglipur"],
    "Lakshadweep": ["Kavaratti","Agatti","Minicoy"],
    "Dadra and Nagar Haveli and Daman and Diu": ["Daman","Diu","Silvassa"]
  };

  // Use native setters so React's controlled inputs pick up our value changes.
  var nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value') && Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
  var nativeSelectValueSetter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value') && Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value').set;

  function setReactValue(el, value){
    var setter = el.tagName === 'SELECT' ? nativeSelectValueSetter : nativeInputValueSetter;
    if(setter) setter.call(el, value); else el.value = value;
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function bind(stateSel){
    if(stateSel.dataset.cityBound) return;
    stateSel.dataset.cityBound = '1';
    const form = stateSel.closest('form');
    if(!form) return;
    const citySel = form.querySelector('select[name="city"]');
    if(!citySel) return;

    function currentCities(){
      return STATE_CITIES[stateSel.value] || [];
    }

    function populate(){
      const cities = currentCities();
      const prev = citySel.value;
      citySel.innerHTML = '<option value="" disabled selected>Select City</option>' +
        cities.map(c => `<option value="${c}">${c}</option>`).join('');
      if(cities.length){
        citySel.removeAttribute('disabled');
        citySel.disabled = false;
      } else {
        citySel.setAttribute('disabled', '');
      }
      // Restore selection if still valid
      if(prev && cities.indexOf(prev) !== -1){
        setReactValue(citySel, prev);
      }
    }

    // Re-populate whenever React re-renders the city select and wipes our options.
    const mo = new MutationObserver(function(){
      const cities = currentCities();
      if(!cities.length) return;
      // If the select has fewer options than expected, React reset it — repopulate.
      if(citySel.querySelectorAll('option').length <= cities.length){
        // count includes placeholder; if less than cities.length+1, repopulate
      }
      if(citySel.querySelectorAll('option').length < cities.length + 1){
        populate();
      }
      if(cities.length && citySel.disabled){
        citySel.removeAttribute('disabled');
        citySel.disabled = false;
      }
    });
    mo.observe(citySel, { childList: true, attributes: true, attributeFilter: ['disabled'] });

    stateSel.addEventListener('change', function(){ setTimeout(populate, 0); });
    if(stateSel.value) populate();
  }

  function scan(){
    document.querySelectorAll('form select[name="state"]').forEach(bind);
  }

  if(document.readyState === 'loading'){
    document.addEventListener('DOMContentLoaded', scan);
  } else {
    scan();
  }
  // Re-scan for dynamically inserted forms
  new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
})();


/* --- Lead-form popup + auto-download DISABLED ---
   Brochure / Preparation Kit / Register CTAs are now handled by the React
   <LeadFormModal /> in src/components/LeadFormModal.tsx, which uses the same
   multi-step <LeadForm /> as the hero section (backend + Sunstone CRM sync).
   The React modal listens for the "lead-form-step1-complete" event and
   auto-downloads the correct PDF based on the CTA that was clicked.
*/



/* --- Multi-step wizard for ALL lead forms (hero + popup after brochure download) --- */
(function(){
  var INPUT_CLS = 'w-full rounded-xl border border-input bg-background px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/40 transition';
  var BTN_CLS = 'w-full rounded-xl px-6 py-3 text-base font-bold text-accent-foreground transition-all hover:scale-[1.02] flex items-center justify-center gap-2 mt-1';
  var BTN_STYLE = 'background: var(--gradient-cta); box-shadow: var(--shadow-cta);';
  var ARROW_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';

  var STEP2_FIELDS = [
    { name:'qualification', label:'Highest Qualification', options:['Class 12 (Appearing 2026)','Class 12 (2025 or earlier)','Undergraduate','Other'] },
    { name:'stream', label:'Stream in Class 12', options:['Science','Commerce','Arts / Humanities','Other'] },
    { name:'percentage', label:'Class 12 percentage (or expected)', input:'text' }
  ];
  var STEP3_FIELDS = [
    { name:'preferredCampus', label:'Preferred Campus', options:['No preference','Rathinam School of Business, Bangalore','SAGE University, Bhopal','JECRC University, Jaipur','Jagannath University, Jaipur','VGU, Jaipur','Ajeenkya DY Patil, Pune','Hi-Tech Institute, Bhubaneswar','IITM Janakpuri, Delhi','ITM University, Dehradun','The TipsGlobal Institute, Coimbatore','NGF College, Palwal'] },
    { name:'counsellingSlot', label:'Preferred Counselling Slot', options:['10 AM - 12 PM','12 PM - 2 PM','2 PM - 4 PM','4 PM - 6 PM','6 PM - 8 PM'] }
  ];

  function esc(s){ return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

  function buildStepHTML(step, prev){
    var fields = step === 2 ? STEP2_FIELDS : STEP3_FIELDS;
    var html = '';
    fields.forEach(function(f){
      if(f.options){
        html += '<select name="'+f.name+'" required class="'+INPUT_CLS+'">'+
          '<option value="" disabled selected>'+esc(f.label)+'</option>'+
          f.options.map(function(o){ return '<option value="'+esc(o)+'">'+esc(o)+'</option>'; }).join('')+
          '</select>';
      } else {
        html += '<input name="'+f.name+'" type="'+(f.input||'text')+'" required placeholder="'+esc(f.label)+'" class="'+INPUT_CLS+'">';
      }
    });
    Object.keys(prev).forEach(function(k){
      html += '<input type="hidden" name="'+esc(k)+'" value="'+esc(prev[k])+'">';
    });
    var label = step === 3 ? 'Submit' : 'Next';
    html += '<button type="submit" class="'+BTN_CLS+'" style="'+BTN_STYLE+'">'+label+' '+ARROW_SVG+'</button>';
    return html;
  }

  function findCard(form){
    var el = form.parentElement;
    while(el && el !== document.body){
      if(el.querySelector && el.querySelector('.h-2.flex-1.rounded-full')) return el;
      el = el.parentElement;
    }
    return form.parentElement;
  }

  function updateStepIndicator(card, step){
    if(!card) return;
    var dots = card.querySelectorAll('.h-2.flex-1.rounded-full');
    dots.forEach(function(d, i){
      d.classList.remove('bg-primary','bg-muted');
      d.classList.add(i < step ? 'bg-primary' : 'bg-muted');
    });
    var spans = card.querySelectorAll('span');
    spans.forEach(function(s){
      if(/Step\s+\d+\s+of\s+3/i.test(s.textContent || '')){
        s.textContent = 'Step ' + step + ' of 3';
      }
    });
  }

  function collect(form){
    var data = {};
    Array.from(form.elements).forEach(function(el){
      if(!el.name || el.type === 'submit') return;
      data[el.name] = el.value;
    });
    return data;
  }

  function showThankYou(form){
    var card = findCard(form);
    if(card) updateStepIndicator(card, 3);
    var wrap = document.createElement('div');
    wrap.className = 'text-center py-6';
    wrap.innerHTML = '<div style="display:flex;justify-content:center;margin-bottom:12px;"><div style="width:48px;height:48px;border-radius:9999px;background:hsl(var(--primary)/0.12);display:flex;align-items:center;justify-content:center;"><svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="color:hsl(var(--primary));"><path d="M20 6 9 17l-5-5"/></svg></div></div>'+
      '<h3 class="font-display text-lg sm:text-xl font-bold text-foreground" style="margin-bottom:8px;">Thank you! Your registration is confirmed.</h3>'+
      '<p class="text-sm text-muted-foreground">Our counsellor will call you shortly with next steps.</p>';
    form.replaceWith(wrap);
  }

  function currentStep(form){
    var s = parseInt(form.getAttribute('data-wizard-step') || '1', 10);
    return isNaN(s) ? 1 : s;
  }

  function advance(form){
    var step = currentStep(form);
    var data = collect(form);
    if(step >= 3){ showThankYou(form); return; }
    var next = step + 1;
    form.innerHTML = buildStepHTML(next, data);
    form.setAttribute('data-wizard-step', String(next));
    var card = findCard(form);
    if(card) updateStepIndicator(card, next);
  }

  function isStep1LeadForm(form){
    if(form && form.hasAttribute && form.hasAttribute('data-react-lead-form')) return false;
    return !!(form && form.tagName === 'FORM' &&
      form.querySelector('input[name="fullName"]') &&
      form.querySelector('input[name="phone"]') &&
      form.querySelector('input[name="email"]'));
  }

  document.addEventListener('submit', function(e){
    var form = e.target;
    if(!form || form.tagName !== 'FORM') return;
    var isStep1 = isStep1LeadForm(form);
    var isLaterStep = form.hasAttribute('data-wizard-step');
    if(!isStep1 && !isLaterStep) return;
    // In the popup lead form, the brochure/prep-kit handler owns step 1
    // (auto-download + success screen). We only take over after the user
    // clicks "Continue Registration" (data-download-complete='1').
    if(isStep1 && form.closest('[data-lead-slot]') && form.getAttribute('data-download-complete') !== '1') return;
    // If the form was already detached (e.g. by the download handler), bail.
    if(!form.isConnected) return;
    e.preventDefault();
    e.stopPropagation();
    if(typeof form.checkValidity === 'function' && !form.checkValidity()){
      if(typeof form.reportValidity === 'function') form.reportValidity();
      return;
    }
    advance(form);
  }, true);
})();
/* ADYPU hostel card toggle */
;(function(){
  if(window.__adypuHostelBound) return; window.__adypuHostelBound=true;
  document.addEventListener('click', function(e){
    var t=e.target;
    var b=(t && t.closest) ? t.closest('[data-hostel-tab]') : null;
    if(!b) return;
    var key=b.getAttribute('data-hostel-tab');
    var panels=document.querySelectorAll('[data-hostel-panel]');
    var panel=document.querySelector('[data-hostel-panel="'+key+'"]');
    var isOpen=panel && !panel.classList.contains('hidden');
    for(var i=0;i<panels.length;i++){ panels[i].classList.add('hidden'); }
    if(panel && !isOpen){ panel.classList.remove('hidden'); }
  });
})();
