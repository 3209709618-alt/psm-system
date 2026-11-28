/* PSM 导航：系统（系统1） → 要素（系统2） → 管理事项（系统3）。数据见 data.js */

const SECTIONS = window.PSM_DATA;
const BY_ID = SECTIONS.reduce((map, s) => ((map[s.id] = s), map), {});

const navEl = document.getElementById('nav');
const tabsEl = document.getElementById('tabs');
const pageEl = document.getElementById('page');
const sidebar = document.getElementById('sidebar');
const scrim = document.getElementById('scrim');
const menuBtn = document.getElementById('menuBtn');

/* ---------- 侧栏：四个系统，可展开到管理事项 ---------- */

const taskCount = (section) =>
  section.elements.reduce((n, el) => n + el.items.length, 0);

/* 全角括号里的内容不拆行：「设备基础管理（分级）」不出现「（分 / 级）」 */
const keepParens = (text) =>
  String(text).replace(/（[^）]*）/g, (m) => `<span class="nb">${m}</span>`);

const keepAttr = (text) => String(text).replace(/"/g, '&quot;');

/* 顶栏当前选中的系统页。只在打开系统页时更新，左侧怎么点都不动它 */
let openId = null;

/* 顶栏当前选中的系统页。只在打开系统页时更新，左侧怎么点都不动它 */
let tabId = null;

const pad = (n) => String(n).padStart(2, '0');

const itemHash = (sysId, eIdx, iIdx) => `#/i/${sysId}/${eIdx}/${iIdx}`;

/* 侧栏：四个系统，展开到要素与事项；要素名可点进要素页 */
function renderSidebar(activeKey, activeElemKey) {
  navEl.innerHTML = SECTIONS.map((s) => {
    const open = s.id === openId;
    const subs = s.elements
      .map((el, ei) => {
        const eKey = `${s.id}/${ei}`;
        const items = el.items
          .map((it, ii) => {
            const key = `${s.id}/${ei}/${ii}`;
            return `<a class="sub__item" data-sys="${s.id}" href="${itemHash(s.id, ei, ii)}"${
              key === activeKey ? ' aria-current="page"' : ''
            }>${keepParens(it.name)}</a>`;
          })
          .join('');
        return `
        <div class="sub">
          <a class="sub__title" data-sys="${s.id}" href="#/e/${s.id}/${ei}"${
            eKey === activeElemKey ? ' aria-current="page"' : ''
          }>${keepParens(el.name)}</a>
          ${items}
        </div>`;
      })
      .join('');

    return `
      <div class="nav__group">
        <button class="nav__link" type="button" data-id="${s.id}" aria-expanded="${open}">
          <span class="nav__no">${s.no}</span>
          <span class="nav__name">${s.name}</span>
          <span class="nav__count">${taskCount(s)}</span>
          <span class="nav__chev" aria-hidden="true"></span>
        </button>
        ${open ? `<div class="nav__subs">${subs}</div>` : ''}
      </div>`;
  }).join('');
}

/* 要素页：关键指标 / 管理对象 / 风险可视化 三列 */
function renderElementPage(section, elem, eIdx) {
  const objects = [];
  elem.items.forEach((it) => it.objects.forEach((o) => objects.push(o.name)));

  pageEl.innerHTML = `
    <header class="itemHead">
      <h1>${keepParens(elem.name)}</h1>
    </header>
    <div class="panels">
      <section class="panel">
        <h2 class="panel__title">关键指标</h2>
        <div class="panel__body">
          <p class="panel__empty">待接入数据</p>
        </div>
      </section>
      <section class="panel">
        <h2 class="panel__title">管理对象</h2>
        <div class="panel__body">
          <ul class="objList">
            ${objects.map((n) => `<li>${keepParens(n)}</li>`).join('')}
          </ul>
        </div>
      </section>
      <section class="panel">
        <h2 class="panel__title">风险可视化</h2>
        <div class="panel__body">
          <p class="panel__empty">待接入数据</p>
        </div>
      </section>
    </div>`;
  setSearchVisible(false);
}

/* ---------- 顶栏：四个系统 ---------- */

function renderTabs(activeId) {
  tabsEl.innerHTML = SECTIONS.map(
    (s) => `
    <a class="tab" href="#/${s.id}" data-id="${s.id}"${
      s.id === activeId ? ' aria-current="page"' : ''
    }>${s.name}</a>`
  ).join('');
}

/* ---------- 系统页：要素分块，事项可点开小窗 ---------- */

function itemModalBody(item) {
  const objs = item.objects || [];

  const objList = objs.length
    ? `<ol class="mv__objs">${objs
        .map((o) => `<li>${keepParens(o.name)}</li>`)
        .join('')}</ol>`
    : '<p class="mv__none">暂无管理对象</p>';

  const flowRows = objs
    .map((o) => {
      const chain = o.flow.length
        ? o.flow.map((s) => keepParens(s)).join('<span class="mv__arrow">→</span>')
        : '<span class="mv__none">暂无流程</span>';
      return `<div class="mv__row">
          <span class="mv__k">${keepParens(o.name)}</span>
          <span class="mv__v mv__v--flow">${chain}</span>
        </div>`;
    })
    .join('');

  const outRows = objs
    .map((o) => {
      const lines = String(o.output || '')
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      const body = lines.length
        ? `<ul class="mv__out">${lines.map((s) => `<li>${keepParens(s)}</li>`).join('')}</ul>`
        : '<span class="mv__none">暂无</span>';
      return `<div class="mv__row">
          <span class="mv__k">${keepParens(o.name)}</span>
          <span class="mv__v">${body}</span>
        </div>`;
    })
    .join('');

  return `
    <section class="mv">
      <h3 class="mv__h">管理对象</h3>
      ${objList}
    </section>
    <section class="mv">
      <h3 class="mv__h">业务流程</h3>
      ${flowRows || '<p class="mv__none">暂无</p>'}
    </section>
    <section class="mv">
      <h3 class="mv__h">业务成果</h3>
      ${outRows || '<p class="mv__none">暂无</p>'}
    </section>`;
}

/* 系统页：要素分块，事项可点开小窗 */
function renderPage(section) {
  const blocks = section.elements
    .map((el, eIdx) => {
      const list = el.items
        .map(
          (it, iIdx) => `
          <button class="itemRow" type="button" data-sys="${section.id}" data-e="${eIdx}" data-i="${iIdx}">
            <span class="itemRow__no">${String(iIdx + 1).padStart(2, '0')}</span>
            <span class="itemRow__name">${keepParens(it.name)}</span>
            <span class="itemRow__go" aria-hidden="true">→</span>
          </button>`
        )
        .join('');

      return `
        <section class="elem">
          <header class="elem__head">
            <span class="elem__no">${String(eIdx + 1).padStart(2, '0')}</span>
            <h2 class="elem__name">${keepParens(el.name)}</h2>
          </header>
          <div class="items">${list}</div>
        </section>`;
    })
    .join('');

  const fill = section.elements.length <= 3 ? ' is-fill' : '';
  pageEl.className = 'page' + fill;
  pageEl.innerHTML = `
    <header class="sysHead"><h1>${section.name}</h1></header>
    <div class="flow">${blocks}</div>
    <footer class="pageFoot"><span>PSM / ELEMENTS</span><span>${section.name}</span></footer>`;
  setSearchVisible(true);
  applyFilter();
}

/* ---------- 事项页：一个管理对象一列，流程环节竖排，列底是输出 ---------- */

function renderItem(section, el, item, eIdx, iIdx) {
  const cols = item.objects
    .map((obj, oIdx) => {
      const steps = obj.flow.length
        ? obj.flow
            .map(
              (s, sIdx) =>
                `<li><button class="flowStep" type="button" data-obj="${oIdx}" data-step="${sIdx}">${keepParens(s)}</button></li>`
            )
            .join('')
        : '<li><span class="flowStep flowStep--none">未登记流程</span></li>';

      return `
      <section class="objCard">
        <h2 class="objCard__title">${keepParens(obj.name)}</h2>
        <ol class="flowSteps">${steps}</ol>
        <button class="outBtn" type="button" data-obj="${oIdx}">
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
            <rect x="2.5" y="1.5" width="11" height="13" rx="1.5" fill="none" stroke="currentColor"/>
            <path d="M5 5h6M5 8h6M5 11h4" stroke="currentColor" stroke-linecap="round"/>
          </svg>
          <span>输出结果</span>
        </button>
      </section>`;
    })
    .join('');

  const prev = iIdx > 0 ? el.items[iIdx - 1] : null;
  const next = iIdx < el.items.length - 1 ? el.items[iIdx + 1] : null;
  const pager =
    prev || next
      ? `
    <nav class="itemFoot" aria-label="事项翻页">
      <div class="footNav">
        ${
          prev
            ? `<a class="footBtn" href="${itemHash(section.id, eIdx, iIdx - 1)}">
                 <span class="lbl">上一项</span>
                 <span class="footBtn__name">${keepParens(prev.name)}</span>
               </a>`
            : ''
        }
        ${
          next
            ? `<a class="footBtn" href="${itemHash(section.id, eIdx, iIdx + 1)}">
                 <span class="lbl">下一项</span>
                 <span class="footBtn__name">${keepParens(next.name)}</span>
               </a>`
            : ''
        }
      </div>
    </nav>`
      : '';

  pageEl.innerHTML = `
    <header class="itemHead">
      <p class="crumb">${section.name} <span class="sep">/</span> ${keepParens(el.name)}</p>
      <h1>${keepParens(item.name)}</h1>
    </header>
    <div class="objCols">${cols}</div>
    ${pager}`;
  setSearchVisible(false);
}

/* 有存档的输出按钮标一个小点，不用打开就知道填过 */
function markOutBtn(btn, filled) {
  btn.classList.toggle('outBtn--filled', filled);
}

function markAllOutBtns() {
  const route = parseRoute();
  if (route.kind !== 'item') return;
  const section = BY_ID[route.sysId];
  const el = section && section.elements[route.e];
  const item = el && el.items[route.i];
  if (!item) return;
  pageEl.querySelectorAll('.outBtn').forEach((btn) => {
    const obj = item.objects[Number(btn.dataset.obj)];
    if (obj) markOutBtn(btn, hasOutput(outKey(route.sysId, route.e, route.i, obj.name)));
  });
}

/* ---------- 输出结果：存在本机浏览器（localStorage），刷新不丢 ---------- */

const OUT_STORE = 'psm:outputs:v1';
const API = 'api/outputs';

/* 数据存哪：能连上 server.py 就存服务器（多台机器共享），否则退回本机浏览器 */
let REMOTE = false;
let memStore = null;

const readStore = () => {
  if (REMOTE) return memStore || {};
  try {
    return JSON.parse(localStorage.getItem(OUT_STORE) || '{}');
  } catch (err) {
    return {};
  }
};

const writeStore = (obj) => {
  if (REMOTE) {
    memStore = obj;
    return true;
  }
  try {
    localStorage.setItem(OUT_STORE, JSON.stringify(obj));
    return true;
  } catch (err) {
    return false;
  }
};

/* 启动时探一次：有服务器就整库拉进内存，没有就什么都不变 */
async function probeServer() {
  try {
    const res = await fetch(API, { headers: { Accept: 'application/json' } });
    if (!res.ok) return false;
    const data = await res.json();
    if (!data || !data.ok) return false;
    memStore = {};
    (data.items || []).forEach((rec) => {
      memStore[rec.key] = { text: rec.text, at: rec.at };
    });
    REMOTE = true;
    return true;
  } catch (err) {
    return false;
  }
}

/* 写服务器是异步的，失败不打断界面，只提示一次 */
function pushToServer(key, text) {
  if (!REMOTE) return;
  fetch(API, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ key, text, at: Date.now() }),
  }).catch(() => {
    const hint = document.querySelector('[data-hint]');
    if (hint) hint.textContent = '服务器没连上，这次没保存成功';
  });
}

const outKey = (sysId, eIdx, iIdx, objName) => `${sysId}/${eIdx}/${iIdx}/${objName}`;

function loadOutput(key) {
  const row = readStore()[key];
  return row && row.text ? row.text : '';
}

function saveOutput(key, text) {
  const store = readStore();
  if (text.trim()) store[key] = { text, at: Date.now() };
  else delete store[key];
  const ok = writeStore(store);
  pushToServer(key, text);
  paintEnv();
  return ok;
}

const hasOutput = (key) => loadOutput(key).trim().length > 0;

/* 早期版本用 psm:output:<key> 存纯文本，迁到新结构里 */
function migrateLegacyOutputs() {
  const LEGACY = 'psm:output:';
  const store = readStore();
  let touched = false;
  for (let i = 0; i < localStorage.length; i += 1) {
    const k = localStorage.key(i);
    if (k && k.startsWith(LEGACY)) {
      const key = k.slice(LEGACY.length);
      const text = localStorage.getItem(k) || '';
      if (key && text.trim() && !store[key]) {
        store[key] = { text, at: Date.now() };
        touched = true;
      }
      localStorage.removeItem(k);
    }
  }
  if (touched) writeStore(store);
}
migrateLegacyOutputs();

/* 把存的一条 key 还原成可读的四层名字 */
function describeKey(key) {
  const parts = key.split('/');
  const [sysId, eIdx, iIdx] = parts;
  const objName = parts.slice(3).join('/');
  const section = BY_ID[sysId];
  const el = section && section.elements[Number(eIdx)];
  const item = el && el.items[Number(iIdx)];
  return {
    sysId,
    eIdx: Number(eIdx),
    iIdx: Number(iIdx),
    sysName: section ? section.name : sysId,
    elemName: el ? el.name : '',
    itemName: item ? item.name : '',
    objName,
  };
}

/* 顶栏「输出库」上的条数 */
function syncOutCount() {
  const n = Object.keys(readStore()).length;
  const el = document.getElementById('outsCount');
  if (el) el.textContent = String(n);
  const btn = document.getElementById('outsBtn');
  if (btn) btn.classList.toggle('outsBtn--has', n > 0);
}

/* ---------- 输出库：所有填过的输出集中在这里 ---------- */

function renderOutputs() {
  const store = readStore();
  const rows = Object.entries(store)
    .map(([key, val]) => ({ key, at: val.at || 0, text: val.text || '', ...describeKey(key) }))
    .sort((a, b) => b.at - a.at);

  const fmt = (t) => {
    if (!t) return '';
    const d = new Date(t);
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
  };

  const body = rows.length
    ? rows
        .map(
          (r) => `
        <tr>
          <td class="out__sys">${r.sysName}</td>
          <td class="out__path">${r.elemName}<span class="out__sep">/</span>${r.itemName}<span class="out__sep">/</span>${r.objName}</td>
          <td class="out__text">${r.text.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))}</td>
          <td class="out__at">${fmt(r.at)}</td>
          <td class="out__act">
            <a class="out__go" href="#/i/${r.sysId}/${r.eIdx}/${r.iIdx}">打开</a>
          </td>
        </tr>`
        )
        .join('')
    : `<tr><td colspan="5" class="out__empty">还没有任何输出记录。到事项页点「输出结果」写下第一条，这里就会汇总。</td></tr>`;

  pageEl.innerHTML = `
    <div class="outPage">
      <header class="outPage__head">
        <h1>输出库</h1>
        <div class="outPage__meta">
          <span data-count>${rows.length} 条记录</span>
          <button class="outPage__btn" type="button" data-export-csv ${rows.length ? '' : 'disabled'}>导出 CSV</button>
          <button class="outPage__btn" type="button" data-export ${rows.length ? '' : 'disabled'}>导出 JSON</button>
        </div>
      </header>
      <table class="outTable">
        <thead>
          <tr><th>所属要素类</th><th>要素 / 事项 / 管理对象</th><th>输出内容</th><th>更新时间</th><th></th></tr>
        </thead>
        <tbody>${body}</tbody>
      </table>
    </div>`;

  const csvBtn = pageEl.querySelector('[data-export-csv]');
  if (csvBtn && rows.length) {
    csvBtn.addEventListener('click', () => {
      const cell = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
      const head = ['所属要素类', '要素', '事项', '管理对象', '输出内容', '更新时间'].map(cell).join(',');
      const lines = rows.map((r) =>
        [r.sysName, r.elemName, r.itemName, r.objName, r.text, fmt(r.at)].map(cell).join(',')
      );
      // BOM 让 Excel 直接认出 UTF-8，中文不乱码
      const blob = new Blob(['\ufeff' + [head, ...lines].join('\r\n')], {
        type: 'text/csv;charset=utf-8',
      });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'psm-outputs.csv';
      a.click();
      URL.revokeObjectURL(a.href);
    });
  }

  const exportBtn = pageEl.querySelector('[data-export]');
  if (exportBtn && rows.length) {
    exportBtn.addEventListener('click', () => {
      const blob = new Blob([JSON.stringify(store, null, 2)], { type: 'application/json' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'psm-outputs.json';
      a.click();
      URL.revokeObjectURL(a.href);
    });
  }
  pageEl.scrollTop = 0;
}

/* ---------- 路由 ---------- */

function parseRoute() {
  const raw = location.hash.replace(/^#\/?/, '');
  const m = raw.match(/^i\/([^/]+)\/(\d+)\/(\d+)$/);
  if (m && BY_ID[m[1]]) {
    return { kind: 'item', sysId: m[1], e: Number(m[2]), i: Number(m[3]) };
  }
  const el = raw.match(/^e\/([^/]+)\/(\d+)$/);
  if (el && BY_ID[el[1]] && BY_ID[el[1]].elements[Number(el[2])]) {
    return { kind: 'elem', sysId: el[1], e: Number(el[2]) };
  }
  if (raw === 'outputs') return { kind: 'outputs', sysId: SECTIONS[0].id };
  const id = raw.startsWith('s/') ? raw.slice(2) : raw;
  return { kind: 'sys', sysId: BY_ID[id] ? id : SECTIONS[0].id };
}

function render() {
  if (typeof closeModal === 'function') closeModal();
  syncOutCount();
  const route = parseRoute();
  const section = BY_ID[route.sysId];
  const raw = location.hash.replace(/^#\/?/, '');
  if (route.kind === 'outputs') {
    renderSidebar(`out/${route.sysId}`);
    renderTabs(tabId);
    renderOutputs();
    setSearchVisible(false);
    document.title = '输出库 · PSM';
    return;
  }
  const canonical =
    route.kind === 'item'
      ? `i/${route.sysId}/${route.e}/${route.i}`
      : route.kind === 'elem'
        ? `e/${route.sysId}/${route.e}`
        : route.sysId;
  if (raw !== canonical) history.replaceState(null, '', `#/${canonical}`);

  if (route.kind === 'item') {
    const el = section.elements[route.e];
    const item = el && el.items[route.i];
    if (item) {
      openId = section.id;
      renderSidebar(`${section.id}/${route.e}/${route.i}`);
      revealInSidebar();
      /* 事项页不动顶栏：两侧各自表示各自的位置 */
      renderTabs(tabId);
      renderItem(section, el, item, route.e, route.i);
      markAllOutBtns();
      pageEl.scrollTop = 0;
      document.title = `${item.name} · ${el.name} · ${section.name}`;
      return;
    }
  }

  if (route.kind === 'elem') {
    const el = section.elements[route.e];
    openId = section.id;
    renderSidebar(null, `${section.id}/${route.e}`);
    renderTabs(tabId);
    renderElementPage(section, el, route.e);
    pageEl.scrollTop = 0;
    document.title = `${el.name} · ${section.name}`;
    return;
  }

  tabId = section.id;
  renderSidebar();
  renderTabs(tabId);
  renderPage(section);
  pageEl.scrollTop = 0;
  document.title = `${section.name} · PSM 安全生产标准化管理体系`;
}

function go(id) {
  const hash = `#/${id}`;
  if (location.hash === hash) render();
  else location.hash = hash;
}

/* 侧栏定位到当前项：只滚动侧栏自己，不牵动整页 */
function revealInSidebar() {
  const active = navEl.querySelector('.sub__item[aria-current="page"]');
  if (!active) return;
  const top = active.offsetTop;
  const bottom = top + active.offsetHeight;
  if (top < navEl.scrollTop || bottom > navEl.scrollTop + navEl.clientHeight) {
    navEl.scrollTop = top - navEl.clientHeight / 2 + active.offsetHeight / 2;
  }
}

/* 左侧栏：系统行只展开收起；要素名进要素页；事项名进事项页 */
navEl.addEventListener('click', (e) => {
  const clearTab = () => {
    tabId = null;
    renderTabs(null);
  };

  const elemLink = e.target.closest('.sub__title');
  if (elemLink) {
    e.preventDefault();
    clearTab();
    const hash = elemLink.getAttribute('href').slice(1);
    closeDrawer();
    if (location.hash === hash) render();
    else location.hash = hash;
    return;
  }

  const item = e.target.closest('.sub__item');
  if (item) {
    e.preventDefault();
    clearTab();
    const hash = item.getAttribute('href').slice(1);
    closeDrawer();
    if (location.hash === hash) render();
    else location.hash = hash;
    return;
  }

  const link = e.target.closest('.nav__link');
  if (!link) return;
  const id = link.dataset.id;
  openId = openId === id ? null : id;
  clearTab();
  renderSidebar();
});

/* 顶栏：只换内容区的系统，不碰左侧展开状态 */
tabsEl.addEventListener('click', (e) => {
  const tab = e.target.closest('.tab');
  if (!tab) return;
  e.preventDefault();
  go(tab.dataset.id);
});

/* ---------- 窄屏抽屉 ---------- */

function openDrawer() {
  document.body.classList.add('is-drawer', 'is-locked');
  scrim.hidden = false;
  menuBtn.setAttribute('aria-expanded', 'true');
}

function closeDrawer() {
  document.body.classList.remove('is-drawer', 'is-locked');
  scrim.hidden = true;
  menuBtn.setAttribute('aria-expanded', 'false');
}

menuBtn.addEventListener('click', () => {
  document.body.classList.contains('is-drawer') ? closeDrawer() : openDrawer();
});

/* 环节小窗：现在只有标题与空白区，接数据库后往 .modal__body 里填内容 */
const modalEl = document.getElementById('modal');
const modalTitle = document.getElementById('modalTitle');
const modalBody = modalEl.querySelector('.modal__body');

function openModal(title, bodyHtml) {
  modalTitle.textContent = title;
  modalBody.innerHTML = bodyHtml || '';
  modalEl.hidden = false;
  document.body.classList.add('is-locked');
  document.getElementById('modalClose').focus();
}

function closeModal() {
  modalEl.hidden = true;
  document.body.classList.remove('is-locked');
}

document.getElementById('modalClose').addEventListener('click', closeModal);
modalEl.addEventListener('click', (e) => {
  if (e.target === modalEl) closeModal();
});

document.getElementById('closeBtn').addEventListener('click', closeDrawer);

scrim.addEventListener('click', closeDrawer);

document.addEventListener('keydown', (e) => {
  if (e.key !== 'Escape') return;
  if (!modalEl.hidden) {
    closeModal();
    return;
  }
  closeDrawer();
});

/* 事项页：点流程环节或「输出结果」弹出小窗，内容留空待接数据库 */
pageEl.addEventListener('click', (e) => {
  const step = e.target.closest('.flowStep');
  if (step) {
    openModal(step.textContent.trim());
    return;
  }

  const out = e.target.closest('.outBtn');
  if (out) {
    const route = parseRoute();
    const section = route.kind === 'item' ? BY_ID[route.sysId] : null;
    const el = section && section.elements[route.e];
    const item = el && el.items[route.i];
    const obj = item && item.objects[Number(out.dataset.obj)];
    if (!obj) return;

    const key = outKey(route.sysId, route.e, route.i, obj.name);
    openModal(
      `输出结果 · ${obj.name}`,
      `<div class="outEdit">
         <textarea class="outEdit__area" rows="7" placeholder="把这一项的输出记录写在这里，保存后下次打开、刷新页面都还在"></textarea>
         <div class="outEdit__foot">
           <span class="outEdit__hint" data-hint>存在本机浏览器</span>
           <button class="outEdit__save" type="button" data-save>保存</button>
         </div>
       </div>`
    );

    const area = modalBody.querySelector('.outEdit__area');
    const hint = modalBody.querySelector('[data-hint]');
    const saveBtn = modalBody.querySelector('[data-save]');
    area.value = loadOutput(key);

    saveBtn.addEventListener('click', () => {
      const ok = saveOutput(key, area.value);
      hint.textContent = ok ? '已保存' : '保存失败，浏览器可能禁用了本地存储';
      saveBtn.textContent = ok ? '已保存' : '重试';
      setTimeout(() => {
        saveBtn.textContent = '保存';
        hint.textContent = hasOutput(key) ? '已保存' : '存在本机浏览器';
      }, 1400);
      markOutBtn(out, hasOutput(key));
      syncOutCount();
    });
    return;
  }

  /* 系统页：点事项，弹出管理对象 / 业务流程 / 业务成果 */
  const row = e.target.closest('.itemRow');
  if (!row) return;
  const section = BY_ID[row.dataset.sys];
  if (!section) return;
  const el = section.elements[Number(row.dataset.e)];
  const item = el && el.items[Number(row.dataset.i)];
  if (!item) return;
  openModal(item.name, itemModalBody(item));
});

/* 顶栏搜索：在系统页里按要素名或事项名过滤 */
const searchEl = document.getElementById('search');
const searchBox = searchEl.closest('.search');

function setSearchVisible(show) {
  searchBox.hidden = !show;
}

function applyFilter() {
  const q = searchEl.value.trim();
  const cards = pageEl.querySelectorAll('.elem');
  if (!q) {
    cards.forEach((card) => {
      card.hidden = false;
      card.querySelectorAll('.itemRow').forEach((row) => (row.hidden = false));
    });
    return;
  }
  cards.forEach((card) => {
    const elemHit = card.querySelector('.elem__name').textContent.includes(q);
    let shown = 0;
    card.querySelectorAll('.itemRow').forEach((row) => {
      const hit = elemHit || row.textContent.includes(q);
      row.hidden = !hit;
      if (hit) shown += 1;
    });
    card.hidden = shown === 0;
  });
}

searchEl.addEventListener('input', applyFilter);

/* 切页后清掉搜索（事项页没有卡片可过滤） */
function resetSearch() {
  if (searchEl.value) searchEl.value = '';
}

window.addEventListener('hashchange', () => {
  resetSearch();
  render();
});

/* 先探服务器：连得上就整库读进来，连不上就用本机存储 */
function paintEnv() {
  const tag = document.getElementById('envTag');
  if (!tag) return;
  tag.textContent = REMOTE ? '服务器' : '本机';
  tag.classList.toggle('envTag--remote', REMOTE);
  tag.title = REMOTE
    ? '数据存在服务器上，多台机器共享'
    : '数据存在这台电脑的浏览器里，换设备看不到';
}

(async () => {
  await probeServer();
  paintEnv();
  migrateLegacyOutputs();
  render();
})();
