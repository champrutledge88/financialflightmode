import { money } from './flightReport.js?v=plan-email-1';

const colors = {
  needs: '#ffbc7c', wants: '#afa6ff', savings: '#68dec4',
  extraDebt: '#85bbff', unassigned: '#ff802f', gap: '#ff907f',
};

const cents = dollars => Math.round(dollars * 100);
function share(amount, total) {
  const percent = 100 * amount / total;
  if (amount > 0 && percent < .05) return '<0.1%';
  if (amount < total && percent > 99.95) return '>99.9%';
  return percent.toLocaleString('en-US', { maximumFractionDigits: 1 }) + '%';
}

// Use the finalized monthly mix. Balances and required payments are never added again.
export function budgetView({ paycheckMix, breakdown }, income) {
  const gap = paycheckMix.overBy;
  const total = (cents(income) + cents(gap)) / 100;
  const planned = (cents(total) - cents(paycheckMix.unassigned)) / 100;
  const rows = paycheckMix.shares.map(({ key, label, amount }) => ({
    key, label: key === 'unassigned' ? 'Left to assign' : label, amount,
    fraction: amount / total, percent: share(amount, total),
    items: key === 'needs' || key === 'wants' ? breakdown?.[key] || [] : [],
  }));
  // A shortfall is a comparison with pay, never another outflow.
  if (gap) rows.push({key:'gap', label:'Over budget', amount:gap, fraction:0, percent:share(gap, income), items:[]});
  return { rows, income, total, planned, gap, available: paycheckMix.unassigned };
}

function drawRibbons(svg, rows, onSelect) {
  function shape(parent, tag, attrs) {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    parent.append(node);
    return node;
  }
  const defs = shape(svg, 'defs', {});
  // Keep even a single 100% band within its destination row.
  const height = Math.min(110, 62 / Math.max(...rows.map(r => r.fraction)));
  let y = 170 - height / 2;
  shape(svg, 'rect', { x:0, y, width:9, height, rx:2, fill:'#ff802f' });
  rows.forEach(({key, fraction}, index) => {
    if (!fraction) return;
    const size = height * fraction;
    const end = 34 + 68 * index - size / 2;
    const id = 'report-flow-' + key;
    const gradient = shape(defs, 'linearGradient', {id});
    shape(gradient, 'stop', {offset:0, 'stop-color':'#ff701e'});
    shape(gradient, 'stop', {offset:1, 'stop-color':colors[key]});
    const band = shape(svg, 'g', {'data-band':key});
    shape(band, 'path', {
      d:`M8 ${y} C168 ${y} 174 ${end} 355 ${end} v${size} C174 ${end+size} 168 ${y+size} 8 ${y+size} Z`,
      fill:`url(#${id})`,
    });
    shape(band, 'rect', {x:353, y:end, width:6, height:size, fill:colors[key]});
    band.addEventListener('click', () => onSelect(index));
    y += size;
  });
}

export function renderReportBudget(root, report, income) {
  const { rows, gap, total, available, planned } = budgetView(report, income);
  const summary = gap ? `Your plan exceeds your take home pay by ${money(gap)}.`
    : available ? `You’ve assigned ${money(planned)}. That leaves ${money(available)} to plan for.`
    : 'Every dollar of your take home pay has a job.';
  root.innerHTML = `
    <div class="rb-intro">
      <p class="rb-label">Your monthly budget</p>
      <h3 id="rb-title">Where does your <em>${money(income)}</em> go?</h3>
      <p>${summary}</p>
      <button type="button" class="rb-edit">Edit my budget <span aria-hidden="true">↗</span></button>
    </div>
    <div class="rb-chart">
      <div class="rb-caption"><span>${gap ? 'Planned outflow' : 'Net pay'} · ${money(total)}</span><span>Choose a category</span></div>
      <div class="rb-plot">
        <svg aria-hidden="true" viewBox="0 0 360 340" preserveAspectRatio="none"></svg>
        <div class="rb-options" role="group" aria-label="Monthly budget categories"></div>
      </div>
      <div class="rb-detail" id="rb-detail" aria-live="polite" aria-atomic="true"></div>
    </div>`;
  const svg = root.querySelector('svg');
  const options = root.querySelector('.rb-options');
  const detail = root.querySelector('.rb-detail');
  root.querySelector('.rb-edit').onclick = () => document.dispatchEvent(new Event('flight-report-edit'));
  const notes = {
    needs: 'These are the essentials you entered. Count minimum debt payments here only once.',
    wants: 'These are your flexible expenses. Review the items you could adjust next month.',
    savings: 'This is the new cash you plan to save each month. Existing balances stay separate.',
    extraDebt: 'This is the amount you plan to pay above the minimum. Required payments belong in Needs.',
    unassigned: available ? `From ${money(income)} in take home pay, you’ve budgeted ${money(planned)}. Check for missing bills before assigning the rest.`
      : 'Your planned amounts match your pay. To add a new expense, adjust another category first.',
    gap: `You’ve planned ${money(planned)} against ${money(income)} in pay. Review flexible expenses first. The ribbons show shares of planned outflow.`,
  };
  function add(parent, tag, text) {
    const child = document.createElement(tag);
    child.textContent = text;
    parent.append(child);
    return child;
  }
  function select(index) {
    const row = rows[index];
    const {key, amount, percent, label, items} = row;
    Array.from(options.children).forEach((button,i) => button.setAttribute('aria-pressed', String(i === index)));
    svg.querySelectorAll('g').forEach(band => band.classList.toggle('rb-active', band.dataset.band === key));
    detail.style.setProperty('--band', colors[key]);
    detail.replaceChildren();
    const basis = key === 'gap' ? 'above net pay' : gap ? 'of planned outflow' : 'of net pay';
    add(detail, 'strong', `${label} · ${money(amount)} · ${percent} ${basis}`);
    add(detail, 'p', notes[key]);
    if (items.length) {
      const list = document.createElement('dl');
      for (const item of items) {
        const entry = document.createElement('div');
        add(entry, 'dt', item.label);
        add(entry, 'dd', money(item.amount));
        list.append(entry);
      }
      detail.append(list);
    }
  }
  rows.forEach(({key, label, amount}, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.category = key;
    button.style.setProperty('--band', colors[key]);
    button.setAttribute('aria-controls', detail.id);
    add(button, 'span', label);
    add(button, 'b', money(amount));
    button.onclick = () => select(index);
    options.append(button);
  });
  drawRibbons(svg, rows, select);
  select(rows.length - 1);
}
