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

/* 驾驶舱的数量来自功能目录，场景仅供演示。 */
function renderCockpit() {
  const elementCount = SECTIONS.reduce((total, section) => total + section.elements.length, 0);
  const functionCount = SECTIONS.reduce((total, section) => total + taskCount(section), 0);
  pageEl.innerHTML = `
    <section class="cockpit" aria-labelledby="cockpit-title">
      <header class="cockpit__head">
        <p class="demoLabel">PSM · 化工企业安全生产</p>
        <h1 id="cockpit-title">综合驾驶舱</h1>
      </header>
      <dl class="cockpit__stats" aria-label="功能目录规模">
        <div><dt>管理系统</dt><dd>${SECTIONS.length}</dd></div>
        <div><dt>管理要素</dt><dd>${elementCount}</dd></div>
        <div><dt>管理功能</dt><dd>${functionCount}</dd></div>
      </dl>
      <div class="cockpit__panels">
        <section class="cockpit__panel" aria-labelledby="cockpit-systems">
          <h2 id="cockpit-systems">管理系统</h2>
          <ul class="cockpit__links">
            ${SECTIONS.map((section) => `
              <li><a href="#/${section.id}"><strong>${section.name}</strong><span>${section.elements.length} 个要素 · ${taskCount(section)} 项功能</span></a></li>
            `).join('')}
          </ul>
        </section>
        <section class="cockpit__panel" aria-labelledby="cockpit-scenes">
          <h2 id="cockpit-scenes">化工现场 <span class="sampleLabel">示例数据</span></h2>
          <ul class="cockpit__links">
            <li><a href="${itemHash('risk', 1, 1)}"><strong>原料罐区 · 围堰标识排查</strong><span>安全检查和隐患排查</span></a></li>
            <li><a href="${itemHash('control', 2, 0)}"><strong>检维修现场 · 动火作业票</strong><span>特殊作业管理</span></a></li>
            <li><a href="${itemHash('control', 5, 0)}"><strong>生产装置 · 原料输送泵型号变更</strong><span>变更管理</span></a></li>
          </ul>
        </section>
      </div>
    </section>`;
}

function demoExample(item) {
  const examples = {
    '目标指标管理': '车间年度安全工作计划 · 范围：生产一车间 · 主题：转岗人员安全培训',
    '安全生产信息管理': '安全生产信息目录 · 区域：原料罐区 · 资料：化学品安全技术说明书（SDS）与储罐设备档案',
    '设备基础管理（分级）': '设备清单 · 位号：DEMO-P-101 · 设备：原料输送泵 · 区域：原料罐区',
    '安全检查和隐患排查管理': '隐患排查记录 · 区域：原料罐区 · 检查项：围堰标识 · 发现：标识字迹模糊',
    '特殊作业管理': '作业票样例 · 编号：DEMO-PTW-001 · 类型：动火作业 · 场景：检维修工单',
    '变更管理': '变更申请 · 编号：DEMO-MOC-001 · 对象：原料输送泵 · 事项：拟更换设备型号',
    '事故事件管理': '事件分析记录 · 编号：DEMO-INC-001 · 类别：未遂事件 · 场景：交接班发现设备标识不一致',
  };
  const example = examples[item.name];
  return `<section class="demoExample">
    <h3>示例记录</h3>
    ${example ? `<p><strong class="sampleLabel">示例数据</strong>${example}</p>` : '<p class="mv__none">此功能暂无展示用示例。</p>'}
  </section>`;
}

function resultList(obj) {
  const results = String(obj.output || '').split('\n').map((s) => s.trim()).filter(Boolean);
  return results.length
    ? `<ul class="mv__out">${results.map((s) => `<li>${keepParens(s)}</li>`).join('')}</ul>`
    : '<p class="mv__none">现有资料未列明此对象的成果类型。</p>';
}

/* 要素页：指标、管理对象、风险面板 */
function renderElementPage(section, elem) {
  const objects = elem.items.flatMap((item) => item.objects);
  pageEl.innerHTML = `
    <header class="itemHead">
      <nav class="crumb" aria-label="当前位置"><a href="#/cockpit">综合驾驶舱</a> <span class="sep">/</span> <a href="#/${section.id}">${section.name}</a> <span class="sep">/</span> <span aria-current="page">${keepParens(elem.name)}</span></nav>
      <h1>${keepParens(elem.name)}</h1>
    </header>
    <div class="elementPanels">
      <section class="elementPanel"><h2>关键指标</h2></section>
      <section class="elementPanel">
        <h2>管理对象</h2>
        <ul>${objects.map((obj) => `<li>${keepParens(obj.name)}</li>`).join('')}</ul>
      </section>
      <section class="elementPanel"><h2>风险可视化</h2></section>
    </div>`;
  setSearchVisible(false);
}

/* ---------- 顶栏：四个系统 ---------- */

function renderTabs(activeId) {
  tabsEl.innerHTML = `<a class="tab" href="#/cockpit" data-id="cockpit"${
    activeId === 'cockpit' ? ' aria-current="page"' : ''
  }>综合驾驶舱</a>` + SECTIONS.map(
    (s) => `
    <a class="tab" href="#/${s.id}" data-id="${s.id}"${
      s.id === activeId ? ' aria-current="page"' : ''
    }>${s.name}</a>`
  ).join('');
}

/* ---------- 系统页：按要素分组，事项打开预览 ---------- */

function renderItemPreview(item) {
  const cards = item.objects.map((obj) => `
    <dl class="itemPreview__object">
      <dt>管理对象</dt>
      <dd>${keepParens(obj.name)}</dd>
      <dt>业务流程</dt>
      <dd>${obj.flow.length ? obj.flow.map(keepParens).join(' → ') : '未登记流程'}</dd>
      <dt>业务结果</dt>
      <dd>${resultList(obj)}</dd>
    </dl>`).join('');
  return cards || '<p class="demoEmpty">此事项暂无管理对象。</p>';
}

function renderPage(section) {
  const blocks = section.elements
    .map((el, eIdx) => {
      const list = el.items
        .map(
          (it, iIdx) => `
          <button class="itemRow" type="button" aria-haspopup="dialog" data-element="${eIdx}" data-item="${iIdx}">
            <span class="itemRow__no">${String(iIdx + 1).padStart(2, '0')}</span>
            <span class="itemRow__name">${keepParens(it.name)}</span>
            <span class="itemRow__go" aria-hidden="true">→</span>
          </a>`
        )
        .join('');

      return `
        <section class="elem">
          <header class="elem__head">
            <span class="elem__no">${String(eIdx + 1).padStart(2, '0')}</span>
            <h2 class="elem__name"><a href="#/e/${section.id}/${eIdx}">${keepParens(el.name)}</a></h2>
          </header>
          <div class="items">${list}</div>
        </section>`;
    })
    .join('');

  pageEl.innerHTML = `
    <header class="sysHead">
      <nav class="crumb" aria-label="当前位置"><a href="#/cockpit">综合驾驶舱</a> <span class="sep">/</span> <span aria-current="page">${section.name}</span></nav>
      <h1>${section.name}</h1>
      <p class="demoLead">${section.elements.length} 个要素 · ${taskCount(section)} 项功能。点击要素名称进入专题，点击事项查看流程与结果。</p>
    </header>
    <div class="flow">${blocks}<p class="searchEmpty">没有匹配的要素或功能。试试更短的关键词。</p></div>
    <footer class="pageFoot"><span>PSM / ELEMENTS</span><span>${section.name}</span></footer>`;
  setSearchVisible(true);
  applyFilter();
}

/* ---------- 事项页：一个管理对象一列，流程环节竖排，列底是输出 ---------- */

function renderItem(section, el, item, eIdx, iIdx) {
  const hasOutputTables = item.objects.some((obj) => OUTPUT_TABLES[`${item.name}/${obj.name}`]);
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
        <p class="demoLabel">管理对象</p>
        <h2 class="objCard__title">${keepParens(obj.name)}</h2>
        <h3 class="detailLabel">业务流程</h3>
        <ol class="flowSteps">${steps}</ol>
        ${hasOutputTables ? '' : `<section class="detailResult">
          <h3 class="detailLabel">业务成果</h3>
          ${resultList(obj)}
        </section>`}
        <button class="outBtn" type="button" data-obj="${oIdx}">
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false">
            <rect x="2.5" y="1.5" width="11" height="13" rx="1.5" fill="none" stroke="currentColor"/>
            <path d="M5 5h6M5 8h6M5 11h4" stroke="currentColor" stroke-linecap="round"/>
          </svg>
          <span>${OUTPUT_TABLES[`${item.name}/${obj.name}`] ? '查看输出结果' : '填写输出记录'}</span>
          <span class="outBtn__n" hidden>0</span>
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
      <nav class="crumb" aria-label="当前位置"><a href="#/cockpit">综合驾驶舱</a> <span class="sep">/</span> <a href="#/${section.id}">${section.name}</a> <span class="sep">/</span> <a href="#/e/${section.id}/${eIdx}">${keepParens(el.name)}</a> <span class="sep">/</span> <span aria-current="page">${keepParens(item.name)}</span></nav>
      <h1>${keepParens(item.name)}</h1>
      <a class="demoBack" href="#/e/${section.id}/${eIdx}">← 返回上级</a>
    </header>
    <div class="objCols">${cols || '<p class="demoEmpty">此功能暂无管理对象和流程资料。</p>'}</div>
    ${hasOutputTables ? '' : demoExample(item)}
    ${pager}`;
  setSearchVisible(false);
}

/* 有提交的输出按钮带一个条数角标，不用打开就知道提交过几次 */
function markOutBtn(btn, count) {
  const n = Number(count) || 0;
  btn.classList.toggle('outBtn--filled', n > 0);
  const badge = btn.querySelector('.outBtn__n');
  if (badge) {
    badge.textContent = String(n);
    badge.hidden = n === 0;
  }
}

function fmtTime(t) {
  const d = new Date(Number(t) || 0);
  if (!Number(t)) return '';
  const p = (x) => String(x).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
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
    if (obj) markOutBtn(btn, countOutput(outKey(route.sysId, route.e, route.i, obj.name)));
  });
}

/* ---------- 输出结果：统一走 api.js（本机 localStorage 或远端服务器） ---------- */

/* 内存缓存：所有提交记录（每次保存追加一条，不覆盖） */
let outEntries = [];
const OUTPUT_STORE = 'psm:outputs:v1';

const isRemote = () => PSM_API.state.mode === 'remote';

async function initOutputs() {
  try {
    const rows = await PSM_API.listOutputs();
    outEntries = rows
      .filter((r) => r && r.key)
      .map((r) => ({
        id: r.id || 0,
        key: r.key,
        text: r.text || '',
        at: Number(r.at) || 0,
      }));
  } catch (err) {
    outEntries = [];
  }
}

const outKey = (sysId, eIdx, iIdx, objName) => `${sysId}/${eIdx}/${iIdx}/${objName}`;

/* 某个输出下已提交几条 */
function countOutput(key) {
  return outEntries.filter((r) => r.key === key && String(r.text || '').trim()).length;
}

/* 某个输出的全部提交，按时间倒序 */
function listOutput(key) {
  return outEntries
    .filter((r) => r.key === key && String(r.text || '').trim())
    .sort((a, b) => b.at - a.at);
}

/* 提交一条：追加，不覆盖；接口失败则不进缓存 */
async function saveOutput(key, text) {
  const body = String(text == null ? '' : text).trim();
  if (!body) return { ok: false, error: '内容为空' };
  try {
    const res = await PSM_API.appendOutput(key, body, Date.now());
    outEntries.push({ id: res.id || 0, key, text: body, at: Date.now() });
    paintEnv();
    return { ok: true, count: res.count || countOutput(key) };
  } catch (err) {
    return { ok: false, error: err.message || '保存失败' };
  }
}

const hasOutput = (key) => countOutput(key) > 0;

/* 早期版本用 psm:output:<key> 存纯文本，迁到 v1 结构；v1 由 api.js 读走 */
function migrateLegacyOutputs() {
  const LEGACY = 'psm:output:';
  let store = {};
  try {
    store = JSON.parse(localStorage.getItem(OUTPUT_STORE) || '{}');
  } catch (err) {
    store = {};
  }
  let touched = false;
  for (let i = localStorage.length - 1; i >= 0; i -= 1) {
    const k = localStorage.key(i);
    if (!k || !k.startsWith(LEGACY)) continue;
    const key = k.slice(LEGACY.length);
    const text = localStorage.getItem(k) || '';
    if (key && text.trim() && !store[key]) {
      store[key] = { text, at: Date.now() };
      touched = true;
    }
    localStorage.removeItem(k);
  }
  if (touched) {
    try {
      localStorage.setItem(OUTPUT_STORE, JSON.stringify(store));
    } catch (err) {
      /* 存不下就算了，原文已迁走 */
    }
  }
}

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

/* 顶栏「输出库」上的条数：数的是提交条数 */
function syncOutCount() {
  const n = outEntries.filter((r) => String(r.text || '').trim()).length;
  const el = document.getElementById('outsCount');
  if (el) el.textContent = String(n);
  const btn = document.getElementById('outsBtn');
  if (btn) btn.classList.toggle('outsBtn--has', n > 0);
}

/* ---------- 输出库：所有填过的输出集中在这里 ---------- */

function deleteLocalOutput(record) {
  const stored = JSON.parse(localStorage.getItem(OUTPUT_STORE) || '[]');
  const matches = (candidate) => candidate && (candidate.id || 0) === record.id &&
    candidate.text === record.text && (Number(candidate.at) || 0) === record.at;
  if (Array.isArray(stored)) {
    const index = stored.findIndex((entry) => entry.key === record.key && matches(entry));
    if (index < 0) throw new Error('记录已变更，请刷新后重试。');
    stored.splice(index, 1);
  } else {
    if (!Object.hasOwn(stored, record.key) || !matches(stored[record.key])) {
      throw new Error('记录已变更，请刷新后重试。');
    }
    delete stored[record.key];
  }
  localStorage.setItem(OUTPUT_STORE, JSON.stringify(stored));
}

function outputTableTitles(container) {
  return [...container.querySelectorAll('.outTables h3')]
    .map((heading) => heading.textContent.replace(/^（\d+）/, ''))
    .join('；');
}

const REPORT_PREFIX = 'psm-report:v1:';
const REPORT_ATTACHMENT_LIMIT = 128 * 1024;
const REPORT_ATTACHMENT_EXT = /\.(docx|doc|xlsx|xls|pdf)$/i;

function readReport(text) {
  if (!text.startsWith(REPORT_PREFIX)) return null;
  try {
    const report = JSON.parse(text.slice(REPORT_PREFIX.length));
    return report && Array.isArray(report.tables) && report.tables.every((table) =>
      typeof table?.title === 'string' && Array.isArray(table.rows) &&
      table.rows.every((row) => Array.isArray(row) && row.every((cell) => typeof cell === 'string'))
    ) ? report : null;
  } catch {
    return null;
  }
}

function renderReportTables(report) {
  return report.tables.map(({ title, rows }) => `
      <h3>${escapeHtml(title)}</h3>
      <div class="outTables__scroll"><table><tbody>${rows.map((row, index) => {
        const tag = index === 0 ? 'th' : 'td';
        return `<tr>${row.map((cell) => `<${tag}>${escapeHtml(cell)}</${tag}>`).join('')}</tr>`;
      }).join('')}</tbody></table></div>`).join('');
}

function showSavedReport(record, time) {
  const attachment = record.report.attachment;
  const canDownload = typeof attachment?.name === 'string' && REPORT_ATTACHMENT_EXT.test(attachment.name) &&
    typeof attachment.bytes === 'string' && attachment.bytes.length <= Math.ceil(REPORT_ATTACHMENT_LIMIT / 3) * 4 &&
    /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(attachment.bytes);
  openModal(`报告 · ${record.objName}`, `
    <p class="outEdit__meta">${time}</p>
    <section class="outTables" aria-label="已提交的报告">${renderReportTables(record.report)}</section>
    ${canDownload ? `<button type="button" class="outPage__btn" data-report-download>下载附件 · ${escapeHtml(attachment.name)}</button>` : ''}`);
  modalBody.querySelector('[data-report-download]')?.addEventListener('click', () => {
    const bytes = Uint8Array.from(atob(attachment.bytes), (byte) => byte.charCodeAt(0));
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/octet-stream' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = attachment.name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

function renderOutputs(query = '', selections = []) {
  const rows = outEntries
    .filter((r) => String(r.text || '').trim())
    .map((record) => {
      const report = readReport(record.text);
      const summary = report
        ? ['报告', ...report.tables.map((table) => table.title), report.attachment?.name].filter(Boolean).join(' · ')
        : record.text;
      return { ...record, ...describeKey(record.key), report, summary };
    })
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
          (r, index) => `
        <tr data-output-row>
          <td class="out__sys">${r.sysName}</td>
          <td class="out__path">${r.elemName}<span class="out__sep">/</span>${r.itemName}<span class="out__sep">/</span>${r.objName}</td>
          <td class="out__text">${escapeHtml(r.summary)}</td>
          <td class="out__at">${fmt(r.at)}</td>
          <td class="out__act">
            <button class="out__go" type="button" data-open-output="${index}">打开</button>
            <button class="out__go out__delete" type="button" data-delete-output="${index}"${isRemote()
              ? ' disabled title="服务器暂不支持单条删除" aria-label="删除（服务器暂不支持单条删除）"' : ''}>删除</button>
          </td>
        </tr>`
        )
        .join('')
    : `<tr data-empty-output-library><td colspan="5" class="out__empty"><strong>暂无输出记录</strong><p>此处汇总通过功能页「填写输出记录」录入的内容。<a href="#/cockpit">返回综合驾驶舱</a></p></td></tr>`;

  pageEl.innerHTML = `
    <div class="outPage">
      <header class="outPage__head">
        <h1>输出库</h1>
        <div class="outPage__meta">
          <span class="outPage__db" title="${isRemote() ? escapeHtml(PSM_API.state.db || '') : '本机浏览器存储，没有数据库'}">${isRemote() ? escapeHtml(dbBrief()) : '本机存储'}</span>
          <span data-count role="status">${rows.length} 条记录</span>
          <button class="outPage__btn" type="button" data-export-csv ${rows.length ? '' : 'disabled'}>导出 CSV</button>
          <button class="outPage__btn" type="button" data-export ${rows.length ? '' : 'disabled'}>导出 JSON</button>
        </div>
      </header>
      <div class="outSearch" role="search" aria-label="输出库数据检索">
        <label for="outSearchInput">检索记录</label>
        <input id="outSearchInput" type="search" placeholder="输入内容、事项、管理对象或日期" autocomplete="off" />
        <button class="outPage__btn" type="button" data-clear-output-search hidden>清空</button>
        <div class="outLevels" role="group" aria-label="分级筛选">
          <select aria-label="系统"><option value="">全部系统</option></select>
          <select aria-label="要素"><option value="">全部要素</option></select>
          <select aria-label="事项"><option value="">全部事项</option></select>
          <select aria-label="管理对象"><option value="">全部管理对象</option></select>
        </div>
      </div>
      <table class="outTable">
        <thead>
          <tr><th>所属要素类</th><th>要素 / 事项 / 管理对象</th><th>输出内容</th><th>更新时间</th><th></th></tr>
        </thead>
        <tbody>${body}<tr data-no-output-matches hidden><td colspan="5" class="out__empty"><strong>没有匹配的输出记录</strong><p>请调整关键词或筛选条件。</p></td></tr></tbody>
      </table>
    </div>`;

  const input = pageEl.querySelector('#outSearchInput');
  const clearSearch = pageEl.querySelector('[data-clear-output-search]');
  const recordCount = pageEl.querySelector('[data-count]');
  const noMatches = pageEl.querySelector('[data-no-output-matches]');
  const emptyLibrary = pageEl.querySelector('[data-empty-output-library]');
  const recordRows = pageEl.querySelectorAll('[data-output-row]');
  const searchText = rows.map((r) => [r.sysName, r.elemName, r.itemName, r.objName, r.summary, fmt(r.at)].join(' ').toLowerCase());

  const levelFields = ['sysName', 'elemName', 'itemName', 'objName'];
  const levels = [...pageEl.querySelectorAll('.outLevels select')];
  const matchesLevels = (record, selections) => selections.every((select, index) =>
    !select.value || record[levelFields[index]] === select.value
  );

  function updateLevels(start = 0) {
    for (let index = start; index < levels.length; index++) {
      const select = levels[index];
      const parents = levels.slice(0, index);
      const names = new Set(rows.filter((record) => matchesLevels(record, parents))
        .map((record) => record[levelFields[index]]).filter(Boolean));
      select.options.length = 1;
      select.disabled = parents.some((parent) => !parent.value) || !names.size;
      if (!select.disabled) {
        for (const name of names) select.add(new Option(name, name));
      }
    }
  }

  function filterOutputs() {
    const query = input.value.trim().toLowerCase();
    const terms = query ? query.split(/\s+/) : [];
    const filtering = Boolean(query) || levels.some((select) => select.value);
    let count = 0;
    recordRows.forEach((row, index) => {
      const matches = matchesLevels(rows[index], levels) && terms.every((term) => searchText[index].includes(term));
      row.hidden = !matches;
      if (matches) count += 1;
    });
    recordCount.textContent = filtering ? `${count} / ${rows.length} 条记录` : `${rows.length} 条记录`;
    noMatches.hidden = !filtering || count > 0;
    if (emptyLibrary) emptyLibrary.hidden = filtering;
    clearSearch.hidden = input.value.length === 0;
  }

  input.value = query;
  levels.forEach((select, index) => {
    updateLevels(index);
    if ([...select.options].some((option) => option.value === selections[index])) {
      select.value = selections[index];
    }
  });
  filterOutputs();
  levels.forEach((select, index) => select.addEventListener('change', () => {
    updateLevels(index + 1);
    filterOutputs();
  }));
  input.addEventListener('input', filterOutputs);
  clearSearch.addEventListener('click', () => {
    input.value = '';
    input.focus();
    filterOutputs();
  });

  pageEl.querySelectorAll('[data-open-output]').forEach((button) => {
    button.addEventListener('click', () => {
      const record = rows[Number(button.dataset.openOutput)];
      if (record.report) {
        showSavedReport(record, fmt(record.at));
        return;
      }
      const tables = OUTPUT_TABLES[`${record.itemName}/${record.objName}`];
      openModal(`输出记录 · ${record.objName}`, `<p class="outEdit__meta">${fmt(record.at)}</p>
        ${tables ? `<section class="outTables" aria-label="业务结果表格">${tables}</section>` : ''}`);
      if (!tables || record.text !== outputTableTitles(modalBody)) {
        modalBody.insertAdjacentHTML('beforeend', `<div class="outRecord__text">${escapeHtml(record.text)}</div>`);
      }
    });
  });
  pageEl.querySelectorAll('[data-delete-output]:enabled').forEach((button) => {
    button.addEventListener('click', async () => {
      if (!window.confirm('确认删除这条输出记录？')) return;
      const record = rows[Number(button.dataset.deleteOutput)];
      try {
        deleteLocalOutput(record);
      } catch (err) {
        openModal('删除失败', `<p>${escapeHtml(err.message || '无法更新本机记录。')}</p>`);
        return;
      }
      await initOutputs();
      syncOutCount();
      if (parseRoute().kind === 'outputs') renderOutputs(input.value, levels.map((select) => select.value));
    });
  });

  const csvBtn = pageEl.querySelector('[data-export-csv]');
  if (csvBtn && rows.length) {
    csvBtn.addEventListener('click', () => {
      const cell = (v) => '"' + String(v == null ? '' : v).replace(/"/g, '""') + '"';
      const head = ['所属要素类', '要素', '事项', '管理对象', '输出内容', '更新时间'].map(cell).join(',');
      const lines = rows.map((r) =>
        [r.sysName, r.elemName, r.itemName, r.objName, r.summary, fmt(r.at)].map(cell).join(',')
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
  if (raw === 'cockpit') return { kind: 'cockpit' };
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
  if (route.kind === 'cockpit') {
    tabId = 'cockpit';
    renderSidebar();
    renderTabs(tabId);
    renderCockpit();
    setSearchVisible(false);
    pageEl.scrollTop = 0;
    document.title = '综合驾驶舱 · PSM';
    return;
  }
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
    renderElementPage(section, el);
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

function openReportEditor(key, objectName, template) {
  openModal(`报告 · ${objectName}`, `
    <form class="reportForm">
      <section class="outTables" aria-label="可编辑报告模板">${template}</section>
      <label>添加已填写的文件 <input type="file" accept=".doc,.docx,.xls,.xlsx,.pdf" /></label>
      <p class="outEdit__meta">支持 Word、Excel、PDF，每份最多 128 KB。</p>
      <div class="outEdit__foot">
        <span class="outEdit__hint" role="status">${isRemote() ? '' : '连接服务器后方可提交到数据库。'}</span>
        <button class="outEdit__save" type="submit"${isRemote() ? '' : ' disabled'}>提交</button>
      </div>
    </form>`);
  const form = modalBody.querySelector('.reportForm');
  const tables = [...form.querySelectorAll('table')];
  const titles = [...form.querySelectorAll('h3')].map((heading) => heading.textContent);
  const submit = form.querySelector('button[type="submit"]');
  const status = form.querySelector('[role="status"]');
  for (const table of tables) {
    for (const cell of table.querySelectorAll('td')) {
      const field = document.createElement('textarea');
      field.rows = cell.cellIndex > 1 ? 3 : 2;
      field.value = cell.innerText;
      field.setAttribute('aria-label', `${table.rows[0].cells[cell.cellIndex].textContent} · 第 ${cell.parentElement.rowIndex} 行`);
      cell.replaceChildren(field);
    }
  }
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!isRemote() || submit.disabled) return;
    const file = form.querySelector('input[type="file"]').files[0];
    if (file && (!REPORT_ATTACHMENT_EXT.test(file.name) || !file.size || file.size > REPORT_ATTACHMENT_LIMIT)) {
      status.textContent = '请选择 128 KB 以内的非空 Word、Excel 或 PDF 文件。';
      return;
    }
    const report = { tables: tables.map((table, index) => ({
      title: titles[index],
      rows: [...table.rows].map((row) => [...row.cells].map((cell) =>
        cell.querySelector('textarea')?.value ?? cell.textContent)),
    })) };
    submit.disabled = true;
    status.textContent = '正在提交…';
    try {
      if (file) {
        const bytes = new Uint8Array(await file.arrayBuffer());
        let binary = '';
        for (let offset = 0; offset < bytes.length; offset += 8192) {
          binary += String.fromCharCode(...bytes.subarray(offset, offset + 8192));
        }
        report.attachment = { name: file.name, bytes: btoa(binary) };
      }
      const result = await saveOutput(key, REPORT_PREFIX + JSON.stringify(report));
      if (!result.ok) throw new Error(result.error);
      syncOutCount();
      markAllOutBtns();
      if (form.isConnected && !modalEl.hidden) {
        status.textContent = '已提交到数据库，可在输出库查看。';
        submit.textContent = '已提交';
      }
    } catch (error) {
      status.textContent = `提交失败：${error.message}`;
      submit.disabled = false;
    }
  });
}

/* 事项页：报告、流程环节和输出结果弹窗 */
pageEl.addEventListener('click', (e) => {
  const row = e.target.closest('.itemRow');
  if (row) {
    const section = BY_ID[parseRoute().sysId];
    const item = section?.elements[row.dataset.element]?.items[row.dataset.item];
    if (item) openModal(item.name, renderItemPreview(item));
    return;
  }

  const step = e.target.closest('.flowStep');
  if (step) {
    const title = step.textContent.trim();
    const route = parseRoute();
    const item = BY_ID[route.sysId]?.elements[route.e]?.items[route.i];
    if (title === '报告' && item?.name === '事故事件管理') {
      const objectName = item.objects[Number(step.dataset.obj)].name;
      const template = OUTPUT_TABLES[`${item.name}/${objectName}`];
      if (template) {
        openReportEditor(outKey(route.sysId, route.e, route.i, objectName), objectName, template);
        return;
      }
    }
    openModal(title, '<p class="demoEmpty">此环节暂无补充说明。</p>');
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
    const tables = OUTPUT_TABLES[`${item.name}/${obj.name}`];
    if (tables) {
      let result = null;
      for (const entry of listOutput(key)) {
        result = readReport(entry.text);
        if (result) break;
      }
      const title = `输出结果 · ${obj.name}`;
      const content = result ? renderReportTables(result) : tables;
      openModal(title, `
        ${result ? '' : '<p class="outEdit__meta">结果模板</p>'}
        <section class="outTables" aria-label="业务结果表格">${content}</section>
        <div class="outEdit__foot">
          <span></span>
          <button class="outEdit__save" type="button" data-download-result>下载文件</button>
        </div>`);
      modalBody.querySelector('[data-download-result]').addEventListener('click', () => {
        const heading = escapeHtml(title);
        const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>${heading}</title><style>
          body{font-family:system-ui,sans-serif;margin:24px}
          table{border-collapse:collapse;width:100%}
          th,td{border:1px solid #ccc;padding:8px;text-align:left;vertical-align:top;white-space:pre-wrap}
          th{background:#f4f4f4}
          </style></head><body><h1>${heading}</h1>${result ? '' : '<p>结果模板</p>'}${content}</body></html>`;
        const url = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' }));
        const link = document.createElement('a');
        link.href = url;
        link.download = `${title}.html`;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
      return;
    }

    const n = countOutput(key);
    const last = listOutput(key)[0];
    openModal(
      `输出结果 · ${obj.name}`,
      `<div class="outEdit">
         <p class="outEdit__meta">
           已提交 <b data-n>${n}</b> 条${
             last ? ` · 最近 ${escapeHtml(fmtTime(last.at))}` : ''
           }${isRemote() ? '' : ' · 仅本机浏览器'}
         </p>
         <textarea class="outEdit__area" rows="6" placeholder="本次填报内容。提交后这里会清空，等你下一次提交，不会覆盖以前的记录。"></textarea>
         <div class="outEdit__foot">
           <span class="outEdit__hint" data-hint>${
             isRemote() ? '提交后存入服务器数据库' : '提交后存在本机浏览器'
           }</span>
           <button class="outEdit__save" type="button" data-save>提交</button>
         </div>
       </div>`
    );

    const area = modalBody.querySelector('.outEdit__area');
    const hint = modalBody.querySelector('[data-hint]');
    const saveBtn = modalBody.querySelector('[data-save]');
    const nEl = modalBody.querySelector('[data-n]');

    saveBtn.addEventListener('click', async () => {
      const text = area.value.trim();
      if (!text) {
        hint.textContent = '内容为空，写一句再提交';
        return;
      }
      saveBtn.disabled = true;
      hint.textContent = '';
      const res = await saveOutput(key, text);
      if (!res.ok) {
        saveBtn.disabled = false;
        hint.textContent = isRemote()
          ? `没提交成功：${res.error}`
          : `提交失败：${res.error}`;
        saveBtn.textContent = '重试';
        return;
      }
      area.value = '';
      if (nEl) nEl.textContent = String(res.count);
      hint.textContent = isRemote()
        ? `已提交第 ${res.count} 条，输入框已清空`
        : `已存入本机第 ${res.count} 条，输入框已清空`;
      saveBtn.textContent = '已提交';
      markOutBtn(out, res.count);
      syncOutCount();
      setTimeout(() => {
        saveBtn.disabled = false;
        saveBtn.textContent = '提交';
        closeModal();
      }, 900);
    });
    area.addEventListener('input', () => {
      if (saveBtn.textContent === '重试') {
        saveBtn.textContent = '提交';
        hint.textContent = isRemote() ? '提交后存入服务器数据库' : '提交后存在本机浏览器';
      }
    });
    return;
  }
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

/* 顶栏环境标记：数据到底存在哪 */
function paintEnv() {
  const tag = document.getElementById('envTag');
  if (!tag) return;
  const remote = isRemote();
  const db = PSM_API.state.db || '';
  const port = (db.match(/:(\d+)\//) || [])[1] || '';
  tag.textContent = remote ? (port ? `服务器 · ${port}` : '服务器') : '本机';
  tag.classList.toggle('envTag--remote', remote);
  tag.title = remote
    ? `数据存在服务器：${db || PSM_API.state.storage}`
    : '数据存在这台电脑的浏览器里，换设备看不到';
}

/* 数据库一句话：mysql://root@127.0.0.1:3306/psm → 127.0.0.1:3306 / psm */
function dbBrief() {
  const db = PSM_API.state.db || '';
  const m = db.match(/^\w+:\/\/(?:[^@/]*@)?([^/]+)\/(.+)$/);
  return m ? `${m[1]} / ${m[2]}` : db || PSM_API.state.storage;
}

function escapeHtml(s) {
  return String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
}

(async () => {
  migrateLegacyOutputs();
  await PSM_API.probe();
  await initOutputs();
  paintEnv();
  render();
})();
