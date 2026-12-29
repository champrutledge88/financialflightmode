// All three charts describe one fictional month. No access to visitor answers or the scoring flow.
(() => {
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const money = value => '$' + value.toLocaleString('en-US');
  $('#scorecard-title').textContent = 'Your free budget check';
  // The portable export also contains the default chart shapes for scriptless viewers.
  all('.ms-ribbons,.ms-choices,.ms-bars,.ms-y,.ms-x,.ms-cells').forEach(n=>n.replaceChildren());
  const income = 4800;
  const startingFund = 3000;
  const goal = 6000;
  const categories = [
    ['Needs', 2800, '#ffbc7c', 'Rent, groceries, utilities and the other bills that have to be paid.'],
    ['Wants', 750, '#afa6ff', 'Meals out, entertainment and other flexible spending.'],
    ['Savings', 400, '#68dec4', 'Already part of the budget. The extra transfer below comes from money left over.'],
    ['Extra debt', 200, '#85bbff', 'An extra payment toward debt, above the required minimum.'],
    ['Left to assign', 650, '#ff7629', 'This money is still available. Try assigning part of it to emergency savings.']
  ];
  const available = categories.at(-1)[1];
  const svg = $('.ms-ribbons');
  const choices = $('.ms-choices');
  const ns = 'http://www.w3.org/2000/svg';
  function shape(parent, tag, attrs) {
    const node = document.createElementNS(ns, tag);
    for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
    parent.append(node);
    return node;
  }

  // Ribbon thickness at both ends is proportional to dollar amount.
  const defs = shape(svg, 'defs', {});
  let y = 115;
  categories.forEach(([name, amount, color], index) => {
    const size = 110 * amount / income;
    const dest = 34 + index * 68 - size / 2;
    const grad = shape(defs, 'linearGradient', {id:'ms-band-'+index});
    shape(grad, 'stop', {offset:0, 'stop-color':'#ff701e'});
    shape(grad, 'stop', {offset:1, 'stop-color':color});
    const layer = shape(svg, 'g', {'data-row':index});
    shape(layer, 'path', {
      d:'M4 '+y+' C168 '+y+' 174 '+dest+' 353 '+dest+' v'+size+
        ' C174 '+(dest+size)+' 168 '+(y+size)+' 4 '+(y+size)+' Z',
      fill:'url(#ms-band-'+index+')',stroke:'#050505','stroke-width':.7
    });
    shape(layer,'rect',{x:351,y:dest,width:8,height:size,fill:color,rx:1});
    y += size;
    const button = document.createElement('button');
    button.type='button';
    button.style.setProperty('--band',color);
    const label = document.createElement('span');
    const number = document.createElement('b');
    label.textContent = name;
    number.textContent = money(amount);
    button.append(label,number);
    button.addEventListener('click', () => select(index));
    layer.addEventListener('click', () => select(index));
    choices.append(button);
  });
  shape(svg, 'rect', {x:0,y:115,width:9,height:110,rx:2,fill:'#ff802f'});
  function select(index) {
    const [name, amount, color, detail] = categories[index];
    all('.ms-choices button').forEach((button,i) => button.setAttribute('aria-pressed',String(i === index)));
    all('.ms-ribbons g').forEach((group,i) => group.classList.toggle('ms-selected',i === index));
    const note = $('.ms-explain');
    note.style.setProperty('--band',color);
    const title = document.createElement('strong');
    title.textContent = name + ' · ' + (amount / income * 100).toFixed(1) + '%';
    note.replaceChildren(title,document.createTextNode(detail));
  }
  select(4);
  const range = $('#ms-amount');
  const repair=$('#ms-repair');
  const add = (parent,count) => Array.from({length:count},(_,i)=>{
    const node=document.createElement('span');
    node.style.setProperty('--i',i);
    parent.append(node);
    return node;
  });
  const bars = add($('.ms-bars'),12);
  const ticks = add($('.ms-y'),4);
  add($('.ms-x'),12).forEach((node,i)=>{node.textContent = i+1;});
  const cells = add($('.ms-cells'),60);
  const presets=all('.ms-presets button');
  presets.forEach((button,i)=>button.addEventListener('click',()=>{
    range.value=String([75,150,250][i]);
    update();
  }));
  function update() {
    const transfer = Number(range.value);
    const added = transfer * 12;
    const balance = startingFund + added;
    const remaining = goal - balance;
    const percent = Math.round(balance / goal * 100);
    const free = available - transfer;
    comparePayday();
    presets.forEach(button=>button.setAttribute('aria-pressed',String(button.textContent===money(transfer))));
    $('#ms-workbook').textContent='Set aside '+money(transfer)+' and leave '+money(free)+' to assign.';
    range.style.setProperty('--pct',(transfer/Number(range.max)*100)+'%');
    range.setAttribute('aria-valuetext',money(transfer)+' per month. '+money(added)+' added after one year. '+percent+'% of the goal funded.');
    $('#ms-payment').textContent = money(transfer);
    $('#ms-left').textContent = money(free)+' of the original '+money(available)+' stays available each month.';
    $('#ms-total').textContent = money(added);
    $('#ms-balance').textContent = money(balance);
    $('#ms-added').textContent = money(added);
    $('#ms-remaining').textContent = money(remaining);
    $('#ms-percent').textContent = percent+'% funded';
    $('#ms-goal-description').textContent = 'Starting with $3,000, the household adds '+money(transfer)+' a month for a year. '+
      (remaining ? 'That brings the fund to '+money(balance)+', with '+money(remaining)+' left to save.' : 'That fills the entire emergency fund in 12 months.');
    // Keep the vertical scale fixed while the transfer changes.
    ticks.forEach((tick,i)=>{tick.textContent = money(3000-i*1000);});
    bars.forEach((bar,i)=>{
      bar.style.setProperty('--height',(transfer*(i+1)/3000*100)+'%');
      bar.title = 'Month '+(i+1)+' · '+money(transfer*(i+1));
    });
    cells.forEach((node,i)=>{
      node.className = i<startingFund/100 ? 'ms-start' : i<balance/100 ? 'ms-new' : '';
    });
  }
  range.addEventListener('input',update);
  $('.ms-reset').addEventListener('click',()=>{ range.value='75'; update(); });
  update();
  function comparePayday(){
    const goalThisMonth=Number(range.value);
    const room=repair.checked ? 70 : 150;
    const difference=goalThisMonth-room;
    const message=goalThisMonth===0
      ? 'The example has '+money(room)+' left before payday. The full $100 cushion is still there.'
      : difference>0
        ? 'The example has '+money(room)+' left. To reach the '+money(goalThisMonth)+' monthly savings goal, the household could plan the other '+money(difference)+' from a later paycheck.'
        : 'With '+money(room)+' left, this check could cover the '+money(goalThisMonth)+' monthly savings goal and leave '+money(-difference)+' beyond the $100 cushion.';
    $('#path-bridge').textContent=message;
  }
  function reflectRepair(){
    comparePayday();
    $('#ms-verdict').textContent=repair.checked
      ? 'Yes. The repair leaves $70 until payday. The $100 cushion stays intact.'
      : 'Try it and watch what happens to the cushion.';
  }
  repair.addEventListener('change',reflectRepair);
  reflectRepair();
  const days=all('.ms-days input');
  function reflectWeek(){
    const n=days.filter(d=>d.checked).length;
    $('#ms-count').textContent=n===7?'Seven days complete. Choose one habit to repeat.': n+' of 7 days complete';
  }
  days.forEach(d=>d.addEventListener('change',reflectWeek));
  reflectWeek();
  document.documentElement.classList.add('ms-ready');
  const pref = matchMedia('(prefers-reduced-motion: reduce)');
  const watch = [...all('.ms-intro,.ms-split,.ms-plot,.ms-cells,.ms-paper,.ms-options'), ...all('.v3-step,.about-story article,.v3-report,.v3-kit')];
  const progress = document.createElement('div');
  progress.className = 'ms-progress';
  progress.setAttribute('aria-hidden','true');
  document.body.prepend(progress);
  const motion = document.createElement('button');
  motion.type = 'button';
  motion.className = 'ms-motion';
  motion.textContent = 'Reduce motion';
  $('.ms-first .ms-chart-title').before(motion);
  const jumps=all('.ms-map a');
  const anchors=jumps.map(link=>$(link.hash));
  let active, manuallyStill=false, scheduled=0;
  function readingProgress(){
    scheduled=0;
    const current=anchors.filter(n=>n.getBoundingClientRect().top<=innerHeight*.46).pop() || anchors[0];
    if(active!==current){
      active=current;
      jumps.forEach((a,i)=>{
        if(anchors[i]===current) a.setAttribute('aria-current','location');
        else a.removeAttribute('aria-current');
      });
    }
    if(manuallyStill || pref.matches) return;
    const length=document.documentElement.scrollHeight-innerHeight;
    progress.style.transform='scaleX('+ Math.min(1,Math.max(0,scrollY/Math.max(1,length))) +')';
  }
  function scroll(){ if (!scheduled) scheduled=requestAnimationFrame(readingProgress); }
  function configure(){
    const still = manuallyStill || pref.matches;
    document.documentElement.classList.toggle('ms-still',still);
    motion.setAttribute('aria-pressed',String(still));
    motion.disabled=pref.matches;

    readingProgress();
  }
  motion.addEventListener('click',()=>{manuallyStill=!manuallyStill;configure();});
  pref.addEventListener?.('change',configure);
  all('.ms-chapter,.ms-tour,.ms-nav,.ms-map,.ms-kit').forEach(el=>{el.hidden=false;});
  configure();
  window.addEventListener('scroll',scroll,{passive:true});
  window.addEventListener('resize',scroll);
  if ('IntersectionObserver' in window) {
    const observer=new IntersectionObserver(entries=>{
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.remove('ms-wait');
        entry.target.classList.add('ms-in');
        observer.unobserve(entry.target);
      }
    },{threshold:0.02});
    for(const el of watch) {
      el.classList.add('ms-wait');
      observer.observe(el);
    }
  } else watch.forEach(el=>el.classList.add('ms-in'));
})();
