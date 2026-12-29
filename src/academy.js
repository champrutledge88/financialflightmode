// Free practice. The recommendation and checklist last for this page only.
(() => {
  const root = document.getElementById('academy');
  if (!root) return;
  const $ = s => root.querySelector(s);
  const stages = {
    preflight: ['Pre-Flight', 1, 2, 3],
    turbulence: ['Turbulence', 4, 5, 6],
    cruise: ['Cruise Control', 7, 8, 9],
    flight: ['Flight Mode', 10, 11, 12]
  };
  const practice = [null,
    {
      title:'Spot the shortfall',
      bars:[['Paycheck',1200],['Bills',940],['Food and gas',310]],
      ask:'How much more than this paycheck does the plan use?', choices:['$30', '$50', '$90'], key:1,
      hint:'Add the two costs before comparing them with the paycheck.', proof:'Bills, food and gas add up to $1,250. That leaves a $50 gap.',
      task:'Compare the next paycheck with the bills and essentials due before the following one.'
    },
    {
      title:'Check the due dates',
      bars:[['Phone · May 3',65],['Power · May 6',85],['Car · May 12',300]],
      ask:'How much comes due before a May 10 payday?', choices:['$450', '$85', '$150'], key:2,
      hint:'Only count the two bills due before May 10.', proof:'The phone and power bills total $150. The car bill comes later.',
      task:'Write the next payday on a calendar and circle the bills that come first.'
    },
    {
      title:'Plan your payday',
      bars:[['Paycheck',1200],['Bills and food',950],['Cushion',100]],
      ask:'What is left after bills, food and the cushion?', choices:['$150','$250','$350'], key:0,
      hint:'Set the cushion aside as well as the bills.', proof:'$1,200 less $950 and $100 leaves $150.',
      task:'Write down what must be paid before your next paycheck and mark the cushion separately.'
    },
    {
      title:'Find room in a tight week',
      bars:[['Weekly gap',50],['Delivery fees',20],['Unused pass',30]],
      ask:'If both costs go away this week, how much of the gap remains?', choices:['$20', '$30', '$0'], key:2,
      hint:'Compare the two costs together with the $50 gap.', proof:'The $20 and $30 cuts cover all $50 of the shortfall.',
      task:'Pick a flexible cost and compare it with the gap you need to close.'
    },
    {
      title:'Build a starter fund',
      saved:700,target:1000,deposit:75,
      ask:'How many $75 deposits would reach the target?', choices:['3','4','5'],key:1,
      hint:'Find the gap first. Then divide it by $75.',proof:'The gap is $300. Four deposits of $75 close it.',
      task:'Write down a starter target and the amount still missing.'
    },
    {
      title:'Count this week’s payments',
      bars:[['Card · Friday',80],['Loan · Sunday',125],['Next week',75]],
      ask:'How much is due from Friday through Sunday?', choices:['$205', '$280', '$125'], key:0,
      hint:'Leave next week out for now.', proof:'The $80 card bill and $125 loan payment total $205.',
      task:'Write down which minimums come due this week and which come later.'
    },
    {
      title:'Run a weekly review',
      bars:[['Weekly plan',240],['Actual spending',275]],
      ask:'How much did the household spend above plan?',choices:['$15','$35','$55'],key:1,
      hint:'Compare actual spending with the weekly plan.',proof:'$275 less $240 is $35 above the weekly plan.',
      task:'Choose a weekly review day and write down one change to check then.'
    },
    {
      title:'Build a second cushion',
      saved:600,target:1200,deposit:150,
      ask:'How many $150 deposits would double this cushion?', choices:['2', '3', '4'], key:2,
      hint:'Start with the difference between the goal and the amount saved.', proof:'Another $600 reaches the target. Four $150 deposits cover that gap.',
      task:'Choose a savings target and count how many deposits would close the gap.'
    },
    {
      title:'Compare two statements',
      bars:[['Last balance',850],['New balance',710]],
      ask:'How much smaller is the new balance?', choices:['$140', '$160', '$710'], key:0,
      hint:'Compare the two ending balances.', proof:'The balance went down by $140. The statements alone do not tell us the payment size.',
      task:'Check what changed on a recent statement, including new charges and interest.'
    },
    {
      title:'Track deposits separately',
      bars:[['First deposit',80],['Second deposit',120],['Market change',25]],
      ask:'How much came from deposits?', choices:['$225', '$200', '$175'], key:1,
      hint:'Use just the first two bars.', proof:'The two deposits total $200. The $25 change came from the market.',
      task:'Separate contributions from other changes in one account statement.'
    },
    {
      title:'Review a reserve goal',
      saved:3000,target:6000,deposit:250,
      ask:'How many $250 deposits fill the rest of the reserve?', choices:['6', '10', '12'], key:2,
      hint:'Divide the $3,000 gap by the deposit.', proof:'Twelve deposits of $250 add $3,000 to the starting balance.',
      task:'Compare the current reserve with your target and note the difference.'
    },
    {
      title:'Review the year',
      bars:[['January reserve',3200],['December reserve',4700]],
      ask:'How much did the reserve grow between these checkpoints?',choices:['$1,500','$1,200','$1,700'],key:0,
      hint:'Subtract January from December.',proof:'The reserve increased by $1,500 between checkpoints.',
      task:'Record one change from the past year and schedule the next annual review.'
    }
  ];
  const money = n => '$' + n.toLocaleString('en-US');
  const done = new Set();
  const checked = new Set();
  let recommended, path, current;
  const work = $('#ac-work');
  const stagePicker=$('#ac-stage');

  function route(stage, focus, source) {
    const [label,...ids] = stages[stage];
    const cash = focus === 'Budget gap' || focus === 'Cash Flow Control';
    const debt = focus === 'Debt Load';
    const reserve = focus === 'Emergency Runway' || focus === 'Savings System';
    const review = focus === 'Fully assigned';
    const first = {
      preflight: cash ? 1 : debt || review ? 2 : 3,
      turbulence: cash || review ? 4 : debt ? 6 : 5,
      cruise: review || cash ? 7 : debt ? 9 : reserve ? 8 : 7,
      flight: review || cash ? 12 : reserve ? 11 : focus === 'Wealth Fuel' ? 10 : 12
    }[stage];
    return {stage,label,focus,source,ids:[first,...ids.filter(i=>i!==first)]};
  }

  function go(el){
    el.focus({preventScroll:true});
    el.scrollIntoView({behavior:'instant',block:'start'});
  }
  function graph(c,solved){
    if(c.target){
      const saved=solved?c.target:c.saved;
      return `<div class="ac-fund"><div><small>Example reserve</small><strong>${money(saved)} <span>of ${money(c.target)}</span></strong></div>
        <div class="ac-ring" style="--fill:${saved/c.target*100}%"><b>${Math.round(saved/c.target*100)}%</b></div></div>
        <div class="ac-blocks" aria-hidden="true">${Array.from({length:20},(_,i)=>`<i class="${i<c.saved/c.target*20?'ac-on':solved?'ac-add':''}" style="--i:${i}"></i>`).join('')}</div>
        <small>${solved?'Target reached in this example':'Equal deposits · No interest or withdrawals'}</small>`;
    }
    const max=Math.max(...c.bars.map(b=>b[1]));
    return c.bars.map(([name,amount])=>`<div class="ac-bar"><span>${name}</span><b>${money(amount)}</b><i aria-hidden="true" style="--width:${amount/max*100}%"></i></div>`).join('');
  }
  function describeFocus(focus) {
    return ({
      'Budget gap':'Your plan exceeds income. Start by finding the gap.',
      'Fully assigned':'Your plan assigns every dollar. Check the existing commitments first.',
      'Emergency Runway':'Your report points to emergency savings. Practice closing a reserve gap.',
      'Savings System':'Your report highlights regular savings. Practice with a target and a deposit.',
      'Debt Load':'Your report points to debt payments. Check the obligations already in the plan.',
      'Wealth Fuel':'Your report highlights contributions. Practice tracking deposits separately.',
      'Cash Flow Control':'Your report highlights cash flow. Compare the plan with actual spending.',
      'Ownership Mindset':'Your report points to a regular review. Start with a simple comparison.'
    })[focus] || 'Start with a practice exercise for this stage.';
  }
  function displayPath() {
    stagePicker.value=path.stage;
    const personal=path.source==='result';
    $('#ac-title').innerHTML=personal?'Your <em>'+path.label+'</em> path.':'Practice <em>'+path.label+'.</em>';
    $('#ac-why').textContent=personal
      ? describeFocus(path.focus)
      : path.source==='example'?'The sample report highlights emergency savings. Explore a deposit plan using fictional numbers.':'Sample path. Practice with fictional numbers or take the free check for a recommendation.';
    $('#ac-score').textContent=personal?'Return to my report ↑':recommended.source==='result'?'Restore my path ↩':'Get my path ↑';
    $('#ac-score').href=personal?'#flight-report':recommended.source==='result'?'#academy':'#scorecard';
    const c=practice[current];
    $('#ac-list').innerHTML=`<button type="button" data-lesson="${current}" aria-controls="ac-work"><span>01</span>${c.title}<small>${done.has(current)?'Done':'Try it'}</small></button>
      <ol class="ac-steps" start="2">${path.ids.slice(1).map((id,i)=>`<li><span>0${i+2}</span><label><input type="checkbox" data-step="${id}" ${checked.has(id)?'checked':''}>${practice[id].task}</label></li>`).join('')}</ol>`;
    updateProgress();
  }
  function updateProgress(){
    const total = Number(done.has(current)) + path.ids.slice(1).filter(id=>checked.has(id)).length;
    $('#ac-progress').textContent = total + ' of 3 complete · Resets on refresh';
  }
  $('#ac-list').addEventListener('change',e=>{
    const id=Number(e.target.dataset.step);
    if (!path.ids.includes(id)) return;
    if (e.target.checked) checked.add(id); else checked.delete(id);
    updateProgress();
  });
  $('#ac-list').addEventListener('click',e=>{
    if (e.target.closest('[data-lesson]')) go(work);
  });
  function lab(c) {
    if(!c.target) return '';
    return `<details class="ac-lab"><summary>What if the deposit changes?</summary>
      <label for="ac-deposit">Monthly deposit <output for="ac-deposit">${money(c.deposit)}</output></label>
      <input type="range" id="ac-deposit" min="25" max="300" step="25" value="${c.deposit}">
      <div class="ac-timeline" aria-hidden="true"></div><p role="status"></p></details>`;
  }
  function updateLab(c) {
    const amount=Number($('#ac-deposit').value);
    const gap=c.target-c.saved;
    const count=Math.ceil(gap/amount);
    const last=gap-amount*(count-1);
    const text=count===1?'One deposit of '+money(last)+' closes the gap.':
      count+' months to close the '+money(gap)+' gap. Final deposit is '+money(last)+'.';
    $('.ac-lab output').textContent=money(amount);
    $('.ac-lab p').textContent=text;
    $('.ac-timeline').innerHTML='<i></i>'.repeat(count);
    $('#ac-deposit').setAttribute('aria-valuetext',money(amount)+' per month. '+text);
  }
  function lesson(id,focus=false) {
    current=id;
    displayPath();
    const c=practice[id], ok=done.has(id);
    work.innerHTML=`<div class="ac-row"><span>Practice · ${path.label}</span><span>${ok?'Completed':'Free lesson'}</span></div>
      <h3 id="ac-heading">${c.title}</h3>
      <div class="ac-visual">${graph(c,ok)}</div>
      ${ok?`<p class="ac-proof" role="status"><b>Correct · ${c.choices[c.key]}</b>${c.proof}</p>
        ${lab(c)}<p class="ac-task"><b>Try this on payday</b>${c.task}</p>
        <a href="#flight-briefing-form" class="ac-primary">Get my free Starter Kit</a>
        <a href="#ms-week" class="ac-free">Try the seven day check in</a>`:
        `<p id="ac-question">${c.ask}</p>
        <div class="ac-answers" role="group" aria-labelledby="ac-question">${c.choices.map((answer,i)=>`<button type="button" data-pick="${i}">${answer}</button>`).join('')}</div>
        <p id="ac-feedback" role="status">Fictional example · Choose one answer</p>`}`;
    if(ok && c.target){
      updateLab(c);
      $('#ac-deposit').addEventListener('input',()=>updateLab(c));
    }
    if(focus) go(work);
  }
  function choose(newPath,move=false){
    path=newPath;
    lesson(path.ids[0]);
    if(move) go($('#ac-title'));
  }
  function takeReport(node){
    const {studyStage:stage,studyFocus:focus,studySource:source}=node.dataset;
    if(!Object.hasOwn(stages,stage)) return;
    recommended=route(stage,focus,source);
    choose(recommended);
    if(source==='result'){
      const link=document.createElement('a');
      link.className='ac-result';
      link.href='#academy';
      link.textContent='Free lesson · '+practice[current].title+' →';
      link.onclick=()=>choose(recommended);
      node.querySelector('.report-top').after(link);
    }
  }
  function saveSheet(){
    const lines=['Financial Flight Mode','Flight Academy · '+path.label,'Practice sheet',''];
    for (const [index,id] of path.ids.entries()) lines.push((index+1)+'. '+practice[id].title,practice[id].task,'My next action','_____________________________','');
    const url=URL.createObjectURL(new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}));
    const link=document.createElement('a');
    link.href=url;
    link.download='FFM-Practice.txt';
    link.click();
    setTimeout(()=>URL.revokeObjectURL(url),30000);
  }

  stagePicker.addEventListener('change',()=>{
    choose(stagePicker.value===recommended.stage?recommended:route(stagePicker.value,'','sample'));
  });
  $('#ac-score').onclick=e=>{
    if(path!==recommended && recommended.source==='result'){
      e.preventDefault();
      choose(recommended,true);
    }
  };
  $('#ac-sheet').addEventListener('click', saveSheet);
  work.addEventListener('click',e=>{
    if(e.target.closest('a[href="#ms-week"]')) document.getElementById('ms-week').open=true;
    const button=e.target.closest('[data-pick]');
    if(!button) return;
    if(Number(button.dataset.pick)===practice[current].key){
      done.add(current);
      lesson(current,true);
    } else {
      for(const b of work.querySelectorAll('[data-pick]')) b.classList.toggle('ac-try',b===button);
      $('#ac-feedback').textContent='Try again. '+practice[current].hint;
    }
  });
  const fallback=()=>route('turbulence','Emergency Runway','example');
  recommended=fallback();
  choose(recommended);
  document.addEventListener('ffm-study',e=>takeReport(e.target));
  const initial=document.querySelector('#flight-report[data-study-stage]');
  if(initial) takeReport(initial);
  document.addEventListener('flight-report-edit',()=>{
    checked.clear();
    done.clear();
    recommended=fallback();
    choose(recommended);
  });
  root.classList.add('ac-ready');
  root.hidden=false;
})();
