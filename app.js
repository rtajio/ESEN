/* ============================================================
   ESEN – Gestión de Actividades Extracurriculares
   app.js – Lógica principal
   ============================================================ */

// ── DATOS DE DEMO ────────────────────────────────────────────

const USUARIOS = [
  { user: 'admin01', pass: 'admin123', rol: 'admin',      nombre: 'Administrador ESEN' },
  { user: 'est2021', pass: 'est123',   rol: 'estudiante', nombre: 'Lucía Torres'        },
];

const CAT_COLORS = {
  Académico:    'badge-blue',
  Deportivo:    'badge-teal',
  Cultural:     'badge-coral',
  Voluntariado: 'badge-green',
  Liderazgo:    'badge-amber',
};

let actividades = [
  {
    id: 1, nombre: 'Taller de Emprendimiento', cat: 'Académico',
    res: 'RES-2024-001', fecha: '2024-03-15', horas: 8,
    desc: 'Taller de emprendimiento para estudiantes de ingeniería y administración.',
    participantes: ['Carlos Mamani', 'Lucía Torres', 'Pedro Quispe'], activo: true,
  },
  {
    id: 2, nombre: 'Torneo Interfacultades', cat: 'Deportivo',
    res: 'RES-2024-002', fecha: '2024-04-02', horas: 6,
    desc: 'Torneo de fútbol entre facultades.',
    participantes: ['Ana Flores', 'Jorge Velarde'], activo: true,
  },
  {
    id: 3, nombre: 'Festival de Arte', cat: 'Cultural',
    res: 'RES-2024-003', fecha: '2024-04-20', horas: 4,
    desc: 'Festival de expresión artística y cultura.',
    participantes: ['Lucía Torres', 'María Sánchez', 'Carlos Mamani'], activo: true,
  },
  {
    id: 4, nombre: 'Brigada de Limpieza', cat: 'Voluntariado',
    res: 'RES-2024-004', fecha: '2024-05-10', horas: 5,
    desc: 'Actividad de limpieza ambiental en la comunidad.',
    participantes: ['Pedro Quispe', 'Jorge Velarde', 'Ana Flores'], activo: true,
  },
  {
    id: 5, nombre: 'Taller de Liderazgo', cat: 'Liderazgo',
    res: 'RES-2024-005', fecha: '2024-05-25', horas: 10,
    desc: 'Formación de líderes estudiantiles.',
    participantes: ['María Sánchez', 'Carlos Mamani', 'Lucía Torres'], activo: true,
  },
  {
    id: 6, nombre: 'Congreso de Ciencias', cat: 'Académico',
    res: 'RES-2024-006', fecha: '2024-06-05', horas: 12,
    desc: 'Congreso científico estudiantil interuniversitario.',
    participantes: ['Carlos Mamani', 'Ana Flores'], activo: true,
  },
];

let estudiantes = [
  { nombre: 'Carlos Mamani',  codigo: '2021-0452', dni: '72345678', escuela: 'Ingeniería de Sistemas' },
  { nombre: 'Lucía Torres',   codigo: '2020-0318', dni: '73456789', escuela: 'Administración'         },
  { nombre: 'Pedro Quispe',   codigo: '2022-0187', dni: '74567890', escuela: 'Contabilidad'           },
  { nombre: 'Ana Flores',     codigo: '2021-0634', dni: '75678901', escuela: 'Derecho'                },
  { nombre: 'Jorge Velarde',  codigo: '2020-0521', dni: '76789012', escuela: 'Ingeniería Civil'       },
  { nombre: 'María Sánchez',  codigo: '2023-0099', dni: '77890123', escuela: 'Psicología'             },
];

let nextId       = 7;
let currentRole  = 'admin';
let currentUser  = null;
let editId       = null;
let sidebarOpen  = false;

// ── HELPERS ──────────────────────────────────────────────────

function catBadge(c) {
  return `<span class="badge ${CAT_COLORS[c] || 'badge-gray'}">${c}</span>`;
}

function statusBadge(activo) {
  return activo
    ? '<span class="badge badge-green">Activo</span>'
    : '<span class="badge badge-gray">Inactivo</span>';
}

function initials(nombre) {
  return nombre.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
}

function showToast(msg) {
  const t = document.getElementById('toast');
  document.getElementById('toast-msg').textContent = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 2800);
}

function formatDate(d) {
  if (!d) return '—';
  const [y, m, day] = d.split('-');
  return `${day}/${m}/${y}`;
}

// ── AUTH ─────────────────────────────────────────────────────

function setLoginRole(r) {
  currentRole = r;
  document.getElementById('tab-admin').classList.toggle('active', r === 'admin');
  document.getElementById('tab-est').classList.toggle('active', r === 'estudiante');
  document.getElementById('l-user').value = r === 'admin' ? 'admin01' : 'est2021';
  document.getElementById('l-pass').value = r === 'admin' ? 'admin123' : 'est123';
}

function doLogin() {
  const user = document.getElementById('l-user').value.trim();
  const pass = document.getElementById('l-pass').value;
  const found = USUARIOS.find(u => u.user === user && u.pass === pass && u.rol === currentRole);
  const errEl = document.getElementById('login-error');

  if (!found) {
    errEl.style.display = 'block';
    return;
  }
  errEl.style.display = 'none';
  currentUser = found;

  document.getElementById('login-screen').style.display = 'none';
  document.getElementById('app').style.display          = 'flex';

  const isAdmin = found.rol === 'admin';
  document.getElementById('nav-admin').style.display = isAdmin ? 'block' : 'none';
  document.getElementById('nav-est').style.display   = isAdmin ? 'none'  : 'block';
  document.getElementById('role-name').textContent   = found.nombre;
  document.getElementById('role-label').textContent  = found.user;

  // topbar date
  document.getElementById('topbar-date').textContent =
    new Date().toLocaleDateString('es-PE', { weekday:'long', year:'numeric', month:'long', day:'numeric' });

  showView(isAdmin ? 'dashboard' : 'mi-historial');
}

function logout() {
  document.getElementById('app').style.display          = 'none';
  document.getElementById('login-screen').style.display = 'flex';
  currentUser = null;
}

// ── NAVIGATION ───────────────────────────────────────────────

const PAGE_TITLES = {
  dashboard:        'Panel de control',
  actividades:      'Actividades',
  estudiantes:      'Estudiantes',
  reportes:         'Reportes',
  'mi-historial':   'Mi historial',
  'actividades-pub':'Actividades',
};

function showView(v) {
  document.querySelectorAll('.view').forEach(el => el.classList.remove('active'));
  const el = document.getElementById('view-' + v);
  if (el) el.classList.add('active');

  document.getElementById('page-title').textContent = PAGE_TITLES[v] || v;

  document.querySelectorAll('.nav-link').forEach(a => {
    a.classList.toggle('active', a.dataset.view === v);
  });

  // close sidebar on mobile
  if (sidebarOpen) toggleSidebar();

  const renders = {
    dashboard:        renderDash,
    actividades:      renderActTable,
    estudiantes:      renderEstTable,
    reportes:         renderReportes,
    'mi-historial':   renderHistorial,
    'actividades-pub':renderPub,
  };
  if (renders[v]) renders[v]();
}

function toggleSidebar() {
  sidebarOpen = !sidebarOpen;
  document.getElementById('sidebar').classList.toggle('open', sidebarOpen);
}

// ── DASHBOARD ────────────────────────────────────────────────

function renderDash() {
  const activas   = actividades.filter(a => a.activo);
  const pts       = new Set(actividades.flatMap(a => a.participantes));
  const hrs       = activas.reduce((s, a) => s + a.horas * a.participantes.length, 0);
  const res       = new Set(actividades.map(a => a.res));

  document.getElementById('stat-total').textContent = activas.length;
  document.getElementById('stat-est').textContent   = pts.size;
  document.getElementById('stat-hrs').textContent   = hrs;
  document.getElementById('stat-res').textContent   = res.size;

  document.getElementById('dash-table').innerHTML = actividades.slice(0, 6).map(a => `
    <tr>
      <td><strong>${a.nombre}</strong></td>
      <td>${catBadge(a.cat)}</td>
      <td>${formatDate(a.fecha)}</td>
      <td><strong>${a.horas}h</strong></td>
      <td>${statusBadge(a.activo)}</td>
    </tr>
  `).join('');
}

// ── ACTIVIDADES (ADMIN) ──────────────────────────────────────

function clearFilters() {
  document.getElementById('filter-cat').value   = '';
  document.getElementById('filter-month').value = '';
  renderActTable();
}

function renderActTable() {
  const cat   = document.getElementById('filter-cat').value;
  const month = document.getElementById('filter-month').value;
  let data    = [...actividades];
  if (cat)   data = data.filter(a => a.cat === cat);
  if (month) data = data.filter(a => a.fecha.startsWith(month));

  document.getElementById('act-table').innerHTML = data.map(a => `
    <tr>
      <td>
        <strong>${a.nombre}</strong>
        <div style="font-size:11px;color:#888;margin-top:2px">${a.desc.slice(0, 55)}…</div>
      </td>
      <td>${catBadge(a.cat)}</td>
      <td style="font-size:12px;color:#888">${a.res}</td>
      <td style="font-size:12px">${formatDate(a.fecha)}</td>
      <td><strong>${a.horas}h</strong></td>
      <td>${a.participantes.length}</td>
      <td>
        <div class="act-actions">
          <button class="btn btn-sm" onclick="openModal('edit',${a.id})" title="Editar">
            <i class="ti ti-edit"></i>
          </button>
          <button class="btn btn-sm" onclick="toggleActivo(${a.id})" title="${a.activo ? 'Deshabilitar' : 'Habilitar'}">
            <i class="ti ti-${a.activo ? 'eye-off' : 'eye'}"></i>
          </button>
          <button class="btn btn-sm btn-danger" onclick="deleteAct(${a.id})" title="Eliminar">
            <i class="ti ti-trash"></i>
          </button>
        </div>
      </td>
    </tr>
  `).join('');
}

function toggleActivo(id) {
  const a = actividades.find(x => x.id === id);
  if (a) {
    a.activo = !a.activo;
    renderActTable();
    showToast(a.activo ? 'Actividad habilitada' : 'Actividad deshabilitada');
  }
}

function deleteAct(id) {
  if (!confirm('¿Eliminar esta actividad? Esta acción no se puede deshacer.')) return;
  actividades = actividades.filter(a => a.id !== id);
  renderActTable();
  showToast('Actividad eliminada');
}

// ── MODAL ACTIVIDAD ──────────────────────────────────────────

function openModal(mode, id) {
  editId = null;
  ['f-nombre','f-horas','f-res','f-fecha','f-desc','f-part'].forEach(f => {
    const el = document.getElementById(f);
    if (el) el.value = '';
  });

  if (mode === 'edit' && id) {
    const a = actividades.find(x => x.id === id);
    if (!a) return;
    editId = id;
    document.getElementById('modal-act-title').textContent = 'Modificar actividad';
    document.getElementById('f-nombre').value = a.nombre;
    document.getElementById('f-cat').value    = a.cat;
    document.getElementById('f-horas').value  = a.horas;
    document.getElementById('f-res').value    = a.res;
    document.getElementById('f-fecha').value  = a.fecha;
    document.getElementById('f-desc').value   = a.desc;
    document.getElementById('f-part').value   = a.participantes.join(', ');
  } else {
    document.getElementById('modal-act-title').textContent = 'Registrar actividad';
  }
  document.getElementById('modal-act').classList.add('open');
  document.getElementById('f-nombre').focus();
}

function saveActividad() {
  const nombre = document.getElementById('f-nombre').value.trim();
  const cat    = document.getElementById('f-cat').value;
  const horas  = parseInt(document.getElementById('f-horas').value) || 0;
  const res    = document.getElementById('f-res').value.trim();
  const fecha  = document.getElementById('f-fecha').value;
  const desc   = document.getElementById('f-desc').value.trim();
  const partRaw= document.getElementById('f-part').value.trim();
  const participantes = partRaw ? partRaw.split(',').map(p => p.trim()).filter(Boolean) : [];

  if (!nombre || !horas || !res || !fecha) {
    showToast('⚠ Completa todos los campos obligatorios');
    return;
  }

  if (editId) {
    const a = actividades.find(x => x.id === editId);
    if (a) Object.assign(a, { nombre, cat, horas, res, fecha, desc, participantes });
    showToast('Actividad actualizada correctamente');
  } else {
    actividades.push({ id: nextId++, nombre, cat, res, fecha, horas, desc, participantes, activo: true });
    showToast('Actividad registrada correctamente');
  }

  closeModal('modal-act');
  renderActTable();
}

function closeModal(id) {
  document.getElementById(id).classList.remove('open');
}

// ── ESTUDIANTES ──────────────────────────────────────────────

function getEstHoras(nombre) {
  return actividades.filter(a => a.participantes.includes(nombre)).reduce((s, a) => s + a.horas, 0);
}
function getEstActs(nombre) {
  return actividades.filter(a => a.participantes.includes(nombre)).length;
}

function renderEstTable() {
  const q    = (document.getElementById('est-search').value || '').toLowerCase();
  const data = q
    ? estudiantes.filter(e => e.nombre.toLowerCase().includes(q) || e.codigo.includes(q))
    : estudiantes;

  document.getElementById('est-table').innerHTML = data.map(e => `
    <tr>
      <td>
        <div class="profile-chip">
          <div class="avatar">${initials(e.nombre)}</div>
          <div>
            <div style="font-weight:500">${e.nombre}</div>
            <div style="font-size:11px;color:#888">DNI: ${e.dni}</div>
          </div>
        </div>
      </td>
      <td style="font-size:12px;color:#888">${e.codigo}</td>
      <td style="font-size:13px">${e.escuela}</td>
      <td style="text-align:center">${getEstActs(e.nombre)}</td>
      <td><div class="hours-pill"><i class="ti ti-clock" style="font-size:14px"></i>${getEstHoras(e.nombre)}h</div></td>
    </tr>
  `).join('');
}

// ── REPORTES ─────────────────────────────────────────────────

function renderReportes() {
  const cats  = ['Académico', 'Deportivo', 'Cultural', 'Voluntariado', 'Liderazgo'];
  const horas = cats.map(c => actividades.filter(a => a.cat === c).reduce((s, a) => s + a.horas, 0));
  const maxH  = Math.max(...horas, 1);

  document.getElementById('report-cats').innerHTML = cats.map((c, i) => {
    const pct = Math.round(horas[i] / maxH * 100);
    return `
      <div class="report-bar-row">
        <div class="report-bar-label">${c}</div>
        <div class="report-bar-track">
          <div class="report-bar-fill" style="width:${pct}%"></div>
        </div>
        <div class="report-bar-val">${horas[i]}h</div>
      </div>
    `;
  }).join('');

  const totalHrs  = actividades.reduce((s, a) => s + a.horas, 0);
  const totalPart = actividades.reduce((s, a) => s + a.participantes.length, 0);
  const promedio  = actividades.length ? Math.round(totalHrs / actividades.length) : 0;

  document.getElementById('report-gen').innerHTML = `
    <div class="gen-row"><span class="gen-label">Total actividades</span><b>${actividades.length}</b></div>
    <div class="gen-row"><span class="gen-label">Actividades activas</span><b>${actividades.filter(a=>a.activo).length}</b></div>
    <div class="gen-row"><span class="gen-label">Horas totales</span><b>${totalHrs}h</b></div>
    <div class="gen-row"><span class="gen-label">Total participaciones</span><b>${totalPart}</b></div>
    <div class="gen-row"><span class="gen-label">Promedio horas / actividad</span><b>${promedio}h</b></div>
    <div class="gen-row"><span class="gen-label">Estudiantes registrados</span><b>${estudiantes.length}</b></div>
  `;

  document.getElementById('report-table').innerHTML = actividades.map(a => `
    <tr>
      <td><strong>${a.nombre}</strong></td>
      <td>${catBadge(a.cat)}</td>
      <td><strong>${a.horas}h</strong></td>
      <td>${a.participantes.length}</td>
      <td style="font-size:12px;color:#888">${a.res}</td>
      <td style="font-size:12px">${formatDate(a.fecha)}</td>
    </tr>
  `).join('');
}

function exportCSV() {
  const headers = ['Actividad','Categoría','Horas','Participantes','Resolución','Fecha','Estado'];
  const rows    = actividades.map(a => [
    `"${a.nombre}"`, a.cat, a.horas, a.participantes.length, a.res, a.fecha, a.activo ? 'Activo' : 'Inactivo'
  ]);
  const csv = [headers, ...rows].map(r => r.join(',')).join('\n');
  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url  = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href     = url;
  link.download = 'reporte-actividades-esen.csv';
  link.click();
  URL.revokeObjectURL(url);
  showToast('Reporte exportado correctamente');
}

// ── HISTORIAL ESTUDIANTE ─────────────────────────────────────

function renderHistorial() {
  const miNombre = currentUser ? currentUser.nombre : 'Lucía Torres';
  const myActs   = actividades.filter(a => a.participantes.includes(miNombre));
  const totalH   = myActs.reduce((s, a) => s + a.horas, 0);

  document.getElementById('s-act').textContent = myActs.length;
  document.getElementById('s-hrs').textContent = totalH;
  document.getElementById('s-val').textContent = totalH;

  document.getElementById('hist-list').innerHTML = myActs.length
    ? myActs.map(a => `
        <div class="hist-row">
          <div>
            <div class="hist-name">${a.nombre}</div>
            <div class="hist-meta">
              ${catBadge(a.cat)}
              <span>${formatDate(a.fecha)}</span>
              <span style="color:#aaa">${a.res}</span>
            </div>
          </div>
          <div class="hours-pill"><i class="ti ti-clock" style="font-size:14px"></i>${a.horas}h validadas</div>
        </div>
      `).join('')
    : '<div style="color:#888;font-size:13px;padding:1rem 0">No tienes actividades registradas.</div>';
}

// ── ACTIVIDADES PÚBLICAS ─────────────────────────────────────

function renderPub() {
  const data = actividades.filter(a => a.activo);
  document.getElementById('pub-table').innerHTML = data.map(a => `
    <tr>
      <td><strong>${a.nombre}</strong></td>
      <td>${catBadge(a.cat)}</td>
      <td style="font-size:12px">${formatDate(a.fecha)}</td>
      <td style="font-size:12px;color:#888">${a.res}</td>
      <td><strong>${a.horas}h</strong></td>
    </tr>
  `).join('');
}

// ── CLOSE MODAL ON BACKDROP CLICK ───────────────────────────

document.querySelectorAll('.modal-backdrop').forEach(backdrop => {
  backdrop.addEventListener('click', e => {
    if (e.target === backdrop) backdrop.classList.remove('open');
  });
});

// ── KEYBOARD ESCAPE ──────────────────────────────────────────

document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    document.querySelectorAll('.modal-backdrop.open').forEach(m => m.classList.remove('open'));
    if (sidebarOpen) toggleSidebar();
  }
});
