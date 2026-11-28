/* ============ CONFIGURACIÓN ============ */
const LOGO_URL = ''; // Pegar aquí la URL del logo oficial de MY CELL (se respetan sus proporciones)
const TZ = 'America/Bogota';
const COP = new Intl.NumberFormat('es-CO',{style:'currency',currency:'COP',maximumFractionDigits:0});
const money = n => COP.format(Math.round(n||0));
const hoyISO = () => new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
const addDays = (iso,n) => { const d=new Date(iso+'T12:00:00Z'); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10); };
const diffDays = (a,b) => Math.round((new Date(a+'T12:00:00Z')-new Date(b+'T12:00:00Z'))/86400000);
const fmtD = iso => { const [y,m,d]=iso.slice(0,10).split('-'); return `${d}/${m}/${y}`; };
const horaNow = () => new Intl.DateTimeFormat('es-CO',{timeZone:TZ,hour:'2-digit',minute:'2-digit',hour12:true}).format(new Date());
const fechaLarga = () => new Intl.DateTimeFormat('es-CO',{timeZone:TZ,weekday:'long',day:'numeric',month:'long',year:'numeric'}).format(new Date());
const norm = s => (s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\s+/g,' ').trim();
const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const HOY = hoyISO();

/* ============ CLASES REUTILIZABLES ============ */
const C = {
  inp:'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-ink placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand disabled:bg-soft disabled:text-slate-500',
  lbl:'block text-xs font-semibold text-slate-600 mb-1.5',
  btn:'inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-brand-dark transition disabled:opacity-40 disabled:cursor-not-allowed',
  btn2:'inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-ink hover:bg-soft transition',
  btnD:'inline-flex items-center justify-center gap-2 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 transition disabled:opacity-40 disabled:cursor-not-allowed',
  btnS:'inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-ink hover:bg-soft transition',
  card:'bg-white rounded-2xl border border-slate-200 shadow-sm',
  th:'px-4 py-3 text-left text-[11px] font-bold uppercase tracking-wider text-slate-500 bg-soft whitespace-nowrap',
  td:'px-4 py-3 text-sm align-middle',
  tr:'border-t border-slate-100 hover:bg-soft/60',
};
const TONES = {
  ok:'bg-emerald-50 text-emerald-700 ring-emerald-600/20', warn:'bg-amber-50 text-amber-800 ring-amber-600/25',
  err:'bg-red-50 text-red-700 ring-red-600/20', info:'bg-brand-light text-brand-dark ring-brand/20',
  vio:'bg-violet-light text-violet ring-violet/20', mute:'bg-slate-100 text-slate-600 ring-slate-400/20'
};
const ICONS = {ok:'fa-circle-check',warn:'fa-triangle-exclamation',err:'fa-circle-xmark',info:'fa-circle-info',vio:'fa-star',mute:'fa-circle-minus'};
const badge = (tone,text,icon) => `<span class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset whitespace-nowrap ${TONES[tone]}"><i class="fa-solid ${icon||ICONS[tone]} text-[10px]"></i>${text}</span>`;
const initials = n => n.split(' ').slice(0,2).map(x=>x[0]).join('').toUpperCase();
const avatar = (n,cls='bg-brand') => `<span class="inline-grid place-items-center w-9 h-9 shrink-0 rounded-full ${cls} text-white text-xs font-bold">${initials(n)}</span>`;
const pageHead = (title,sub,actions='') => `<div class="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6"><div><h1 class="text-2xl sm:text-[28px] font-extrabold tracking-tight">${title}</h1>${sub?`<p class="text-sm text-slate-500 mt-1">${sub}</p>`:''}</div>${actions?`<div class="flex flex-wrap gap-2">${actions}</div>`:''}</div>`;
const kpi = (icon,label,value,note='',tone='brand') => `<div class="${C.card} p-5"><div class="flex items-start justify-between gap-3"><div class="min-w-0"><p class="text-xs font-semibold text-slate-500 uppercase tracking-wide">${label}</p><p class="text-2xl font-extrabold mt-2 truncate">${value}</p>${note?`<p class="text-xs text-slate-500 mt-1">${note}</p>`:''}</div><span class="w-10 h-10 shrink-0 rounded-xl grid place-items-center ${tone==='violet'?'bg-violet-light text-violet':tone==='cyan'?'bg-cyan-light text-[#0089A8]':tone==='red'?'bg-red-50 text-red-600':tone==='amber'?'bg-amber-50 text-amber-700':'bg-brand-light text-brand'}"><i class="fa-solid ${icon}"></i></span></div></div>`;
const table = (heads,rows,empty='Sin registros') => `<div class="overflow-x-auto"><table class="w-full min-w-[640px]"><thead><tr>${heads.map(h=>`<th class="${C.th}">${h}</th>`).join('')}</tr></thead><tbody>${rows.length?rows.join(''):`<tr><td colspan="${heads.length}" class="px-4 py-10 text-center text-sm text-slate-500"><i class="fa-regular fa-folder-open mr-2"></i>${empty}</td></tr>`}</tbody></table></div>`;
const field = (label,inner,hint='') => `<label class="block"><span class="${C.lbl}">${label}</span>${inner}${hint?`<span class="block text-[11px] text-slate-500 mt-1">${hint}</span>`:''}</label>`;
const logo = (dark=false,size='md') => LOGO_URL
  ? `<img src="${LOGO_URL}" alt="MY CELL Tecnología" class="${size==='lg'?'h-14':'h-10'} w-auto object-contain">`
  : `<div class="flex items-center gap-2.5"><div class="${size==='lg'?'w-12 h-12 text-xl':'w-10 h-10'} rounded-xl bg-gradient-to-br from-cyan to-violet grid place-items-center text-white shadow-lg shadow-violet/20"><i class="fa-solid fa-mobile-screen-button"></i></div><div class="leading-none"><div class="${size==='lg'?'text-2xl':'text-lg'} font-extrabold tracking-tight ${dark?'text-white':'text-ink'}">MY <span class="${dark?'text-cyan':'text-brand'}">CELL</span></div><div class="text-[10px] font-semibold uppercase tracking-[0.25em] mt-1 ${dark?'text-slate-400':'text-slate-500'}">Tecnología</div></div></div>`;

/* ============ DATOS FICTICIOS ============ */
const S = {
  logged:false, auth:'login', rec:null,
  role:'principal', local:'all', view:'inicio', ui:{},
  consecutivo:1050,
  locales:[
    {id:'L1',nombre:'Local Centro',dir:'Cra. 7 # 12-45, Bogotá',encargado:'U3',activo:true,ultimoInv:addDays(HOY,-168)},
    {id:'L2',nombre:'Local Unicentro',dir:'Av. 15 # 124-30, Loc. 2-18, Bogotá',encargado:'U4',activo:true,ultimoInv:addDays(HOY,-95)},
  ],
  usuarios:[
    {id:'U1',nombre:'Marcela',apellidos:'Ospina Ruiz',doc:'52123456',email:'marcela@mycell.co',tipo:'principal',activo:true,modulos:['RF-1','RF-2','RF-3','RF-4','RF-5','RF-6','RF-7','RF-8','RF-9']},
    {id:'U2',nombre:'Julián',apellidos:'Ospina Mejía',doc:'1020304050',email:'julian@mycell.co',tipo:'secundario',activo:true,modulos:['RF-3','RF-4']},
    {id:'U3',nombre:'Laura',apellidos:'Gómez Patiño',doc:'1032456789',email:'laura.gomez@mycell.co',tipo:'encargado',local:'L1',activo:true},
    {id:'U4',nombre:'Andrés',apellidos:'Rojas Vélez',doc:'80765432',email:'andres.rojas@mycell.co',tipo:'encargado',local:'L2',activo:true},
    {id:'U5',nombre:'Diana',apellidos:'Castro Leal',doc:'1019876543',email:'diana.castro@mycell.co',tipo:'encargado',local:null,activo:false},
  ],
  vendedores:[
    {id:'V1',nombre:'Sofía Martínez',local:'L1',activo:true},{id:'V2',nombre:'Kevin Arango',local:'L1',activo:true},
    {id:'V5',nombre:'Brayan Peña',local:'L1',activo:false},{id:'V3',nombre:'Camila Restrepo',local:'L2',activo:true},
    {id:'V4',nombre:'Mateo Díaz',local:'L2',activo:true},
  ],
  categorias:[{n:'Fundas',m:150},{n:'Protectores',m:200},{n:'Cargadores',m:90},{n:'Cables',m:120},{n:'Audio',m:100},{n:'Accesorios',m:140}],
  productos:[
    {id:'P1',nombre:'Funda iPhone 14 negra',cat:'Fundas',costo:4500,margen:167,precio:12000,min:10,gar:30,stock:{L1:24,L2:18},activo:true,mov:true},
    {id:'P2',nombre:'Funda Samsung A54 transparente',cat:'Fundas',costo:3800,margen:161,precio:9900,min:10,gar:30,stock:{L1:6,L2:15},activo:true,mov:true},
    {id:'P3',nombre:'Vidrio templado iPhone 13',cat:'Protectores',costo:2500,margen:220,precio:8000,min:15,gar:15,stock:{L1:40,L2:32},activo:true,mov:true},
    {id:'P4',nombre:'Vidrio templado Samsung A14',cat:'Protectores',costo:2200,margen:218,precio:7000,min:15,gar:15,stock:{L1:9,L2:25},activo:true,mov:true},
    {id:'P5',nombre:'Cargador rápido 20W USB-C',cat:'Cargadores',costo:18000,margen:94,precio:35000,min:5,gar:90,stock:{L1:12,L2:3},activo:true,mov:true},
    {id:'P6',nombre:'Cable USB-C a Lightning 1 m',cat:'Cables',costo:6500,margen:131,precio:15000,min:8,gar:60,stock:{L1:20,L2:14},activo:true,mov:true},
    {id:'P7',nombre:'Audífonos Bluetooth TWS Pro',cat:'Audio',costo:32000,margen:103,precio:65000,min:4,gar:180,stock:{L1:7,L2:5},activo:true,mov:true},
    {id:'P8',nombre:'Soporte magnético para carro',cat:'Accesorios',costo:9000,margen:144,precio:22000,min:4,gar:30,stock:{L1:2,L2:6},activo:true,mov:true},
    {id:'P9',nombre:'Power bank 10.000 mAh',cat:'Cargadores',costo:38000,margen:97,precio:75000,min:3,gar:180,stock:{L1:5,L2:4},activo:true,mov:true},
    {id:'P10',nombre:'Cable micro USB 1 m',cat:'Cables',costo:3000,margen:167,precio:8000,min:10,gar:30,stock:{L1:30,L2:22},activo:true,mov:true},
    {id:'P11',nombre:'Funda iPhone 15 Pro MagSafe',cat:'Fundas',costo:14000,margen:129,precio:32000,min:6,gar:30,stock:{L1:8,L2:2},activo:true,mov:true},
    {id:'P12',nombre:'Diadema gamer RGB',cat:'Audio',costo:41000,margen:null,precio:null,min:2,gar:90,stock:{L1:6,L2:0},activo:true,mov:true},
    {id:'P13',nombre:'Anillo soporte metálico dorado',cat:'',costo:2800,margen:null,precio:null,min:5,gar:0,stock:{L1:25,L2:0},activo:true,mov:true},
    {id:'P14',nombre:'Cargador inalámbrico 15W',cat:'Cargadores',costo:24000,margen:null,precio:null,min:2,gar:90,stock:{L1:0,L2:4},activo:true,mov:true},
    {id:'P15',nombre:'Funda iPhone 11 roja',cat:'Fundas',costo:3500,margen:157,precio:9000,min:0,gar:30,stock:{L1:0,L2:0},activo:false,mov:true},
    {id:'P16',nombre:'Lápiz táctil universal',cat:'Accesorios',costo:0,margen:null,precio:null,min:2,gar:0,stock:{L1:0,L2:0},activo:true,mov:false},
  ],
  historialPrecios:[
    {fecha:addDays(HOY,-12),usuario:'Marcela Ospina',producto:'Cargador rápido 20W USB-C',campo:'Precio',antes:32000,despues:35000},
    {fecha:addDays(HOY,-30),usuario:'Julián Ospina',producto:'Funda iPhone 14 negra',campo:'Margen',antes:'150 %',despues:'167 %'},
  ],
  ventas:[], movCaja:[], cierres:[], cargas:[], cambios:[], danados:[], invFisicos:[], notifs:[], bitacora:[],
};
const L = id => S.locales.find(l=>l.id===id);
const P = id => S.productos.find(p=>p.id===id);
const U = id => S.usuarios.find(u=>u.id===id);
const fullName = u => u?`${u.nombre} ${u.apellidos}`:'—';
const stockOf = (p,loc) => loc==='all'||!loc ? Object.values(p.stock).reduce((a,b)=>a+b,0) : (p.stock[loc]||0);
const vendible = p => p.activo && p.precio!=null;
const pendiente = p => p.activo && p.precio==null;

function mkVenta(num,fecha,hora,local,items,pago,vend,estado='Activa'){
  const its = items.map(([pid,cant])=>{const p=P(pid);return {pid,nombre:p.nombre,cant,precio:p.precio,costo:p.costo,vence:addDays(fecha,p.gar),gar:p.gar,reclamado:false};});
  return {num,fecha,hora,local,items:its,pago,vendedor:vend,estado,total:its.reduce((a,i)=>a+i.precio*i.cant,0)};
}
S.ventas = [
  mkVenta(1050,HOY,'05:42 p. m.','L1',[['P5',1],['P6',1]],'Transferencia','V1'),
  mkVenta(1049,HOY,'04:15 p. m.','L2',[['P7',1]],'Efectivo','V3'),
  mkVenta(1048,HOY,'02:58 p. m.','L1',[['P1',2],['P3',2]],'Efectivo','V2'),
  mkVenta(1047,HOY,'01:20 p. m.','L2',[['P4',1],['P2',1]],'Efectivo',null),
  mkVenta(1046,HOY,'11:05 a. m.','L1',[['P10',1]],'Efectivo','V1'),
  mkVenta(1045,HOY,'10:12 a. m.','L1',[['P9',1]],'Transferencia',null),
  mkVenta(1044,addDays(HOY,-1),'06:30 p. m.','L2',[['P1',1],['P11',1]],'Efectivo','V4'),
  mkVenta(1043,addDays(HOY,-1),'03:10 p. m.','L1',[['P3',3]],'Efectivo','V2'),
  mkVenta(1042,addDays(HOY,-2),'12:45 p. m.','L1',[['P8',1]],'Transferencia','V1','Anulada'),
  mkVenta(1012,addDays(HOY,-20),'04:40 p. m.','L1',[['P7',1],['P3',1]],'Efectivo','V1'),
  mkVenta(987,addDays(HOY,-60),'11:30 a. m.','L1',[['P1',1]],'Efectivo','V2'),
];
S.movCaja = [
  {local:'L1',fecha:HOY,hora:'12:30 p. m.',tipo:'Egreso',concepto:'Retiro del Dueño',monto:50000,pago:'Efectivo',usuario:'Laura Gómez'},
];
S.cierres = [
  {local:'L1',fecha:addDays(HOY,-1),esperado:24000,contado:24000,dif:0,usuario:'Laura Gómez'},
  {local:'L2',fecha:addDays(HOY,-1),esperado:44000,contado:29000,dif:-15000,usuario:'Andrés Rojas'},
  {local:'L1',fecha:addDays(HOY,-2),esperado:186000,contado:186000,dif:0,usuario:'Laura Gómez'},
];
S.cargas = [
  {id:'C3',proveedor:'GREEN TECH',doc:'REM-2291',fechaDoc:addDays(HOY,-4),fechaReg:addDays(HOY,-3),local:'L1',estado:'Activa',lineas:[{pid:'P12',cant:6,costo:41000},{pid:'P13',cant:25,costo:2800},{pid:'P3',cant:20,costo:2500}],motivo:''},
  {id:'C2',proveedor:'Distribuidora Movil Plus',doc:'FV-10458',fechaDoc:addDays(HOY,-15),fechaReg:addDays(HOY,-14),local:'L2',estado:'Activa',lineas:[{pid:'P14',cant:4,costo:24000},{pid:'P7',cant:5,costo:32000},{pid:'P1',cant:20,costo:4500}],motivo:''},
  {id:'C1',proveedor:'GREEN TECH',doc:'REM-2240',fechaDoc:addDays(HOY,-40),fechaReg:addDays(HOY,-39),local:'L1',estado:'Anulada',lineas:[{pid:'P5',cant:10,costo:18500}],motivo:'Cantidades digitadas con error; se volvió a cargar.'},
  {id:'C0',proveedor:'Accesorios del Norte',doc:'',fechaDoc:addDays(HOY,-25),fechaReg:addDays(HOY,-25),local:'L1',estado:'Activa',lineas:[{pid:'P8',cant:6,costo:9000},{pid:'P10',cant:20,costo:3000}],motivo:''},
];
S.cargas.forEach(c=>c.total=c.lineas.reduce((a,l)=>a+l.cant*l.costo,0));
S.cambios = [
  {tipo:'Cambio',venta:1043,fecha:addDays(HOY,-1),local:'L1',devuelto:'Vidrio templado iPhone 13',nuevo:'Vidrio templado Samsung A14',estado:'Buen estado',dif:-1000,usuario:'Laura Gómez'},
  {tipo:'Garantía',venta:1012,fecha:addDays(HOY,-5),local:'L1',devuelto:'Audífonos Bluetooth TWS Pro',nuevo:'Audífonos Bluetooth TWS Pro',estado:'Defecto: no carga el estuche',dif:0,usuario:'Laura Gómez'},
];
S.danados = [
  {fecha:addDays(HOY,-2),local:'L1',producto:'Vidrio templado iPhone 13',cant:1,vendedor:'Kevin Arango',obs:'Se quebró al instalarlo',costo:2500,usuario:'Laura Gómez'},
  {fecha:addDays(HOY,-9),local:'L2',producto:'Funda Samsung A54 transparente',cant:1,vendedor:'Mateo Díaz',obs:'Rayada en exhibición',costo:3800,usuario:'Andrés Rojas'},
];
S.invFisicos = [
  {id:'IF1',local:'L1',fecha:addDays(HOY,-168),estado:'Cerrado',faltantes:3,sobrantes:1,valorFaltante:21500,monto:-21500,obs:'Faltantes descontados en la siguiente liquidación.'},
  {id:'IF2',local:'L2',fecha:addDays(HOY,-95),estado:'Cerrado',faltantes:0,sobrantes:0,valorFaltante:0,monto:180000,obs:'Inventario completo: recibe porcentaje pactado.'},
];
S.notifs = [
  {id:1,para:'dueno',icon:'fa-scale-unbalanced',tone:'err',txt:'Cierre de caja con diferencia de −$15.000 en Local Unicentro',fecha:addDays(HOY,-1),hora:'08:05 p. m.',leida:false},
  {id:2,para:'dueno',icon:'fa-box-open',tone:'warn',txt:'Stock bajo: Cargador rápido 20W USB-C (Local Unicentro)',fecha:HOY,hora:'09:00 a. m.',leida:false},
  {id:3,para:'dueno',icon:'fa-triangle-exclamation',tone:'warn',txt:'Dañado registrado: Vidrio templado iPhone 13 — responsable Kevin Arango',fecha:addDays(HOY,-2),hora:'04:22 p. m.',leida:false},
  {id:4,para:'dueno',icon:'fa-right-left',tone:'info',txt:'Cambio aprobado en venta #1043 (Local Centro)',fecha:addDays(HOY,-1),hora:'05:10 p. m.',leida:true},
  {id:5,para:'dueno',icon:'fa-calendar-check',tone:'vio',txt:'En 12 días toca el inventario físico de Local Centro',fecha:HOY,hora:'07:00 a. m.',leida:false},
  {id:6,para:'L1',icon:'fa-scale-unbalanced',tone:'ok',txt:'Cierre de caja de ayer sin diferencias',fecha:addDays(HOY,-1),hora:'08:01 p. m.',leida:true},
];
S.bitacora = [
  {fecha:HOY,hora:'05:42 p. m.',usuario:'Laura Gómez',local:'Local Centro',accion:'Venta',detalle:'Venta #1050 por $50.000 (Transferencia)'},
  {fecha:HOY,hora:'12:30 p. m.',usuario:'Laura Gómez',local:'Local Centro',accion:'Caja',detalle:'Retiro del Dueño por $50.000'},
  {fecha:addDays(HOY,-3),hora:'10:14 a. m.',usuario:'Marcela Ospina',local:'Local Centro',accion:'Mercancía',detalle:'Carga GREEN TECH REM-2291 registrada (3 líneas)'},
  {fecha:addDays(HOY,-2),hora:'04:22 p. m.',usuario:'Laura Gómez',local:'Local Centro',accion:'Dañado',detalle:'1 × Vidrio templado iPhone 13 — Kevin Arango'},
  {fecha:addDays(HOY,-12),hora:'09:40 a. m.',usuario:'Marcela Ospina',local:'—',accion:'Precios',detalle:'Cargador rápido 20W USB-C: $32.000 → $35.000'},
  {fecha:addDays(HOY,-20),hora:'03:00 p. m.',usuario:'Marcela Ospina',local:'—',accion:'Usuarios',detalle:'Desactivó a Diana Castro (Encargado). Aceptó aviso de mayoría de edad al registrar a Laura Gómez'},
];

/* ============ SESIÓN, ROLES Y PERMISOS ============ */
const ROLES = {principal:{label:'Dueño Principal',user:'U1'},secundario:{label:'Dueño secundario',user:'U2'},encargado:{label:'Encargado',user:'U3'}};
const MODS = {'RF-1':'Acceso, usuarios y roles','RF-2':'Locales y vendedores','RF-3':'Productos y precios','RF-4':'Entradas de mercancía e inventario','RF-5':'Ventas y caja','RF-6':'Cambios y garantías','RF-7':'Dañados, faltantes e inventario físico','RF-8':'Reportes','RF-9':'Notificaciones y bitácora'};
const me = () => U(ROLES[S.role].user);
const isEnc = () => S.role==='encargado';
const has = mod => isEnc() ? ['RF-5','RF-6','RF-7'].includes(mod) : me().modulos.includes(mod);
const myLocal = () => isEnc() ? me().local : S.local;
const NAV = [
  {id:'inicio',label:'Inicio',icon:'fa-house'},
  {id:'mismodulos',label:'Mis módulos',icon:'fa-key',only:'secundario'},
  {id:'usuarios',label:'Usuarios y permisos',icon:'fa-user-shield',mod:'RF-1',owner:true},
  {id:'locales',label:'Locales y vendedores',icon:'fa-store',mod:'RF-2',owner:true},
  {id:'productos',label:'Productos y precios',icon:'fa-tags',mod:'RF-3',owner:true},
  {id:'catalogo',label:'Catálogo',icon:'fa-tags',only:'encargado'},
  {id:'inventario',label:'Cargas e inventario',icon:'fa-boxes-stacked',mod:'RF-4',owner:true},
  {id:'ventas',label:'Ventas',icon:'fa-cash-register',mod:'RF-5'},
  {id:'caja',label:'Caja',icon:'fa-wallet',mod:'RF-5'},
  {id:'cambios',label:'Cambios y garantías',icon:'fa-right-left',mod:'RF-6'},
  {id:'danados',label:'Dañados e inventario físico',icon:'fa-heart-crack',mod:'RF-7'},
  {id:'reportes',label:'Reportes',icon:'fa-chart-column',mod:'RF-8',owner:true},
  {id:'bitacora',label:'Notificaciones y bitácora',icon:'fa-bell',mod:'RF-9',owner:true},
];
const navItems = () => NAV.filter(n=>{
  if(n.only) return n.only===S.role;
  if(n.owner && isEnc()) return false;
  return !n.mod || has(n.mod);
});
const canSee = v => navItems().some(n=>n.id===v);
const myNotifs = () => S.notifs.filter(n=> isEnc()? n.para===me().local : n.para==='dueno');
const unread = () => myNotifs().filter(n=>!n.leida).length;
function log(accion,detalle,local='—'){ S.bitacora.unshift({fecha:HOY,hora:horaNow(),usuario:`${me().nombre} ${me().apellidos.split(' ')[0]}`,local,accion,detalle}); }
function notify(para,icon,tone,txt){ S.notifs.unshift({id:Date.now()+Math.random(),para,icon,tone,txt,fecha:HOY,hora:horaNow(),leida:false}); }

/* ============ UTILIDADES DE UI ============ */
function toast(msg,tone='ok'){
  const el=document.createElement('div');
  el.className=`pointer-events-auto flex items-start gap-3 rounded-xl px-4 py-3 shadow-xl text-sm font-medium max-w-sm bg-ink text-white border-l-4 ${tone==='err'?'border-red-500':tone==='warn'?'border-amber-400':tone==='info'?'border-cyan':'border-emerald-400'}`;
  el.innerHTML=`<i class="fa-solid ${ICONS[tone]} mt-0.5 ${tone==='err'?'text-red-400':tone==='warn'?'text-amber-300':tone==='info'?'text-cyan':'text-emerald-300'}"></i><span>${msg}</span>`;
  document.getElementById('toast-root').appendChild(el);
  setTimeout(()=>{el.style.transition='opacity .4s';el.style.opacity='0';setTimeout(()=>el.remove(),400);},4200);
}
function openModal(title,body,footer='',size='max-w-lg'){
  document.getElementById('modal-root').innerHTML=`<div class="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"><div class="absolute inset-0 bg-ink/60" onclick="closeModal()"></div><div id="modal-card" class="relative w-full ${size} bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl max-h-[92vh] flex flex-col"><div class="flex items-center justify-between gap-4 px-5 sm:px-6 py-4 border-b border-slate-200"><h3 class="text-lg font-bold">${title}</h3><button onclick="closeModal()" class="w-9 h-9 rounded-lg hover:bg-soft text-slate-500" aria-label="Cerrar"><i class="fa-solid fa-xmark"></i></button></div><div id="modal-body" class="px-5 sm:px-6 py-5 overflow-y-auto">${body}</div>${footer?`<div class="px-5 sm:px-6 py-4 border-t border-slate-200 flex flex-col-reverse sm:flex-row sm:justify-end gap-2">${footer}</div>`:''}</div></div>`;
}
function closeModal(){ document.getElementById('modal-root').innerHTML=''; }
const $ = id => document.getElementById(id);
const val = id => ($(id)?.value??'').trim();
function toggleDrawer(open){ $('drawer').classList.toggle('hidden',!open); }
function refresh(id,html){ const el=$(id); if(el) el.innerHTML=html; }

/* ============ ARMAZÓN ============ */
const V = {};
function render(){
  if(!S.logged){ $('app-shell').classList.add('hidden'); $('login-screen').classList.remove('hidden'); renderLogin(); return; }
  $('login-screen').classList.add('hidden'); $('app-shell').classList.remove('hidden');
  if(!canSee(S.view)) S.view='inicio';
  $('sidebar').innerHTML=navHtml(); $('drawer-panel').innerHTML=navHtml();
  $('header').innerHTML=headerHtml();
  $('main').innerHTML=(V[S.view]||V.inicio)();
}
function go(v,ui){ S.view=v; if(ui) Object.assign(S.ui,ui); toggleDrawer(false); render(); window.scrollTo({top:0}); }
function setRole(r){ S.role=r; S.local=r==='encargado'?me().local:'all'; S.ui={}; if(!canSee(S.view)) S.view='inicio'; render(); toast(`Modo demo: ahora ves el sistema como ${ROLES[r].label}`,'info'); }
function setLocal(l){ S.local=l; render(); }
function logout(){ S.logged=false; S.auth='login'; render(); toast('Sesión cerrada','info'); }

function navHtml(){
  const u=me(); const pend=S.productos.filter(pendiente).length;
  return `<div class="px-5 py-5 border-b border-white/10 flex items-center justify-between">${logo(true)}<button class="lg:hidden w-9 h-9 rounded-lg hover:bg-white/10" onclick="toggleDrawer(false)" aria-label="Cerrar menú"><i class="fa-solid fa-xmark"></i></button></div>
  <nav class="flex-1 overflow-y-auto px-3 py-4 space-y-1">
    <p class="px-3 pb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-500">${isEnc()?'Operación del local':'Administración'}</p>
    ${navItems().map(n=>{const act=S.view===n.id;let b='';
      if(n.id==='productos'&&pend) b=`<span class="rounded-full bg-amber-400 text-ink text-[10px] font-bold px-2 py-0.5" title="Pendientes de completar">${pend}</span>`;
      if(n.id==='bitacora'&&unread()) b=`<span class="rounded-full bg-cyan text-ink text-[10px] font-bold px-2 py-0.5">${unread()}</span>`;
      return `<button onclick="go('${n.id}')" class="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${act?'bg-violet text-white shadow-lg shadow-violet/30':'text-slate-300 hover:bg-white/5 hover:text-white'}" ${act?'aria-current="page"':''}><i class="fa-solid ${n.icon} w-5 text-center ${act?'':'text-slate-400'}"></i><span class="flex-1 text-left">${n.label}</span>${b}</button>`;}).join('')}
    ${S.role==='secundario'?`<div class="mt-5 mx-1 rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-slate-300"><p class="font-semibold text-white mb-1"><i class="fa-solid fa-lock mr-1.5 text-cyan"></i>Acceso limitado</p>Tienes habilitados Productos e Inventario. Los demás módulos los asigna el Dueño Principal.</div>`:''}
  </nav>
  <div class="p-4 border-t border-white/10 flex items-center gap-3">${avatar(fullName(u),S.role==='encargado'?'bg-cyan text-ink':'bg-violet')}<div class="min-w-0 flex-1"><p class="text-sm font-semibold truncate">${fullName(u)}</p><p class="text-xs text-slate-400 truncate">${ROLES[S.role].label}${isEnc()?' · '+L(u.local).nombre:''}</p></div><button onclick="logout()" class="w-9 h-9 rounded-lg hover:bg-white/10 text-slate-300" title="Cerrar sesión" aria-label="Cerrar sesión"><i class="fa-solid fa-right-from-bracket"></i></button></div>`;
}
function headerHtml(){
  const t=(NAV.find(n=>n.id===S.view)||NAV[0]).label;
  const locSel = isEnc()
    ? `<span class="inline-flex items-center gap-2 rounded-lg bg-white border border-slate-200 px-3 py-1.5 text-xs font-semibold"><i class="fa-solid fa-store text-brand"></i>${L(me().local).nombre}<span class="text-slate-400 font-medium">· local asignado</span></span>`
    : `<label class="inline-flex items-center gap-2 text-xs font-semibold text-slate-600"><i class="fa-solid fa-store text-brand"></i><span class="hidden sm:inline">Local</span><select onchange="setLocal(this.value)" class="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-brand/30"><option value="all" ${S.local==='all'?'selected':''}>Todos los locales</option>${S.locales.filter(l=>l.activo).map(l=>`<option value="${l.id}" ${S.local===l.id?'selected':''}>${l.nombre}</option>`).join('')}</select></label>`;
  return `<div id="demo-bar" class="bg-violet-light/70 border-b border-violet/15"><div class="max-w-[1400px] mx-auto px-4 sm:px-6 xl:px-8 py-2 flex flex-wrap items-center gap-x-4 gap-y-2">
      <span class="inline-flex items-center gap-1.5 rounded-full bg-violet text-white px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider"><i class="fa-solid fa-flask"></i>Modo demo</span>
      <label class="inline-flex items-center gap-2 text-xs font-semibold text-slate-600">Ver como<select onchange="setRole(this.value)" class="rounded-lg border border-violet/30 bg-white px-2.5 py-1.5 text-xs font-semibold text-ink focus:outline-none focus:ring-2 focus:ring-violet/30">${Object.entries(ROLES).map(([k,r])=>`<option value="${k}" ${S.role===k?'selected':''}>${r.label}${k==='secundario'?' (Productos + Inventario)':k==='encargado'?' (Local Centro)':''}</option>`).join('')}</select></label>
      ${locSel}
      <span class="hidden md:inline text-xs text-slate-500 ml-auto"><i class="fa-regular fa-clock mr-1"></i>Hora de Colombia · ${horaNow()}</span>
    </div></div>
    <div class="max-w-[1400px] mx-auto px-4 sm:px-6 xl:px-8 h-16 flex items-center gap-3">
      <button class="lg:hidden w-10 h-10 -ml-2 rounded-lg hover:bg-soft" onclick="toggleDrawer(true)" aria-label="Abrir menú"><i class="fa-solid fa-bars"></i></button>
      <div class="lg:hidden">${logo(false)}</div>
      <div class="hidden lg:block min-w-0"><p class="text-xs text-slate-500 capitalize">${fechaLarga()}</p><p class="text-sm font-bold truncate">${t}</p></div>
      <div class="ml-auto flex items-center gap-2">
        ${themeButton()}
        ${(isEnc()||has('RF-9'))?`<button onclick="${isEnc()?'openNotifs()':"go('bitacora')"}" class="relative w-10 h-10 rounded-lg hover:bg-soft text-slate-600" aria-label="Notificaciones"><i class="fa-regular fa-bell text-lg"></i>${unread()?`<span class="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold grid place-items-center">${unread()}</span>`:''}</button>`:''}
        <div class="hidden sm:flex items-center gap-2 pl-2 border-l border-slate-200">${avatar(fullName(me()),S.role==='encargado'?'bg-cyan text-ink':'bg-violet')}<div class="leading-tight"><p class="text-sm font-semibold">${me().nombre} ${me().apellidos.split(' ')[0]}</p><p class="text-[11px] text-slate-500">${ROLES[S.role].label}</p></div></div>
      </div>
    </div>`;
}
function openNotifs(){
  const list=myNotifs();
  openModal('Notificaciones',`<div class="space-y-2">${list.map(n=>`<div class="flex gap-3 rounded-xl border ${n.leida?'border-slate-200':'border-brand/30 bg-brand-light/40'} p-3"><span class="w-9 h-9 rounded-lg grid place-items-center ${TONES[n.tone]} ring-1 ring-inset"><i class="fa-solid ${n.icon}"></i></span><div class="flex-1"><p class="text-sm font-medium">${n.txt}</p><p class="text-xs text-slate-500 mt-0.5">${fmtD(n.fecha)} · ${n.hora} · ${n.leida?'Leída':'No leída'}</p></div></div>`).join('')||'<p class="text-sm text-slate-500">Sin notificaciones.</p>'}</div><p class="text-xs text-slate-500 mt-4"><i class="fa-solid fa-circle-info mr-1"></i>Como Encargado solo recibes alertas de caja de tu local.</p>`,`<button class="${C.btn}" onclick="myNotifs().forEach(n=>n.leida=true);closeModal();render();toast('Notificaciones marcadas como leídas')">Marcar todas como leídas</button>`);
}

/* ============ ACCESO ============ */
const DEMO_USERS = [['52123456','principal','Dueño Principal'],['1020304050','secundario','Dueño secundario'],['1032456789','encargado','Encargado']];
function renderLogin(){
  const a=S.auth, r=S.rec;
  let form='';
  if(a==='login') form=`
    <h2 class="text-2xl font-extrabold tracking-tight">Inicia sesión</h2>
    <p class="text-sm text-slate-500 mt-1 mb-6">Ingresa con tu número de documento y contraseña.</p>
    <form onsubmit="event.preventDefault();doLogin()" class="space-y-4" novalidate>
      ${field('Número de documento',`<div class="relative"><i class="fa-regular fa-id-card absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i><input id="lg-doc" inputmode="numeric" class="${C.inp} pl-10" placeholder="Ej. 52123456" value="52123456"></div>`)}
      ${field('Contraseña',`<div class="relative"><i class="fa-solid fa-lock absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i><input id="lg-pass" type="password" class="${C.inp} pl-10 pr-10" placeholder="••••••••" value="demo1234"><button type="button" onclick="const i=$('lg-pass');i.type=i.type==='password'?'text':'password'" class="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 text-slate-400 hover:text-ink" aria-label="Mostrar contraseña"><i class="fa-regular fa-eye"></i></button></div>`)}
      <div id="lg-err"></div>
      <div class="flex justify-end"><button type="button" onclick="S.auth='recuperar';render()" class="text-sm font-semibold text-brand hover:underline">¿Olvidaste tu contraseña?</button></div>
      <button class="${C.btn} w-full py-3"><i class="fa-solid fa-right-to-bracket"></i>Ingresar</button>
    </form>
    <div class="mt-7 rounded-xl border border-dashed border-violet/40 bg-violet-light/50 p-4">
      <p class="text-xs font-bold uppercase tracking-wider text-violet mb-2"><i class="fa-solid fa-flask mr-1"></i>Modo demo · cuentas de prueba</p>
      <div class="grid gap-2">${DEMO_USERS.map(([d,k,l])=>`<button onclick="$('lg-doc').value='${d}';$('lg-pass').value='demo1234';doLogin()" class="flex items-center justify-between rounded-lg bg-white border border-slate-200 px-3 py-2 text-left hover:border-violet transition"><span class="text-sm font-semibold">${l}</span><span class="text-xs text-slate-500 font-mono">${d}</span></button>`).join('')}</div>
      <p class="text-[11px] text-slate-500 mt-2">Contraseña para todas: <span class="font-mono font-semibold">demo1234</span></p>
    </div>`;
  else if(a==='recuperar') form=`
    <button onclick="S.auth='login';render()" class="text-sm font-semibold text-slate-500 hover:text-ink mb-6"><i class="fa-solid fa-arrow-left mr-2"></i>Volver</button>
    <h2 class="text-2xl font-extrabold tracking-tight">Recupera tu contraseña</h2>
    <p class="text-sm text-slate-500 mt-1 mb-6">Escribe el correo registrado. Te enviaremos un código de 6 dígitos.</p>
    <form onsubmit="event.preventDefault();sendCode()" class="space-y-4">
      ${field('Correo electrónico',`<input id="rc-mail" type="email" class="${C.inp}" placeholder="nombre@correo.com" value="laura.gomez@mycell.co">`)}
      <div id="rc-err"></div>
      <button class="${C.btn} w-full py-3"><i class="fa-solid fa-paper-plane"></i>Enviar código</button>
    </form>`;
  else if(a==='codigo') form=`
    <button onclick="S.auth='recuperar';render()" class="text-sm font-semibold text-slate-500 hover:text-ink mb-6"><i class="fa-solid fa-arrow-left mr-2"></i>Cambiar correo</button>
    <h2 class="text-2xl font-extrabold tracking-tight">Ingresa el código</h2>
    <p class="text-sm text-slate-500 mt-1 mb-4">Si el correo está registrado, recibirás un código de 6 dígitos. Vence en 10 minutos.</p>
    <div class="rounded-xl bg-cyan-light border border-cyan/40 p-3 mb-5 text-sm"><p class="font-semibold"><i class="fa-solid fa-envelope-open-text mr-2 text-[#0089A8]"></i>Correo simulado</p><p class="text-slate-600 mt-0.5">Para: ${esc(r.email)} · Tu código es <span class="font-mono font-bold tracking-widest text-ink">${r.code}</span></p></div>
    <form onsubmit="event.preventDefault();checkCode()" class="space-y-4">
      <div class="flex gap-2 justify-between" id="otp">${[0,1,2,3,4,5].map(i=>`<input maxlength="1" inputmode="numeric" aria-label="Dígito ${i+1}" class="w-11 h-12 sm:w-12 sm:h-14 rounded-lg border border-slate-300 text-center text-xl font-bold focus:outline-none focus:ring-2 focus:ring-brand/30 focus:border-brand" oninput="this.value=this.value.replace(/\\D/g,'');if(this.value&&this.nextElementSibling)this.nextElementSibling.focus()" onkeydown="if(event.key==='Backspace'&&!this.value&&this.previousElementSibling)this.previousElementSibling.focus()">`).join('')}</div>
      <div class="flex justify-between text-xs text-slate-500"><span><i class="fa-regular fa-clock mr-1"></i>Vence a las ${r.vence}</span><span>Intentos restantes: <b class="text-ink">${r.intentos}</b> de 5</span></div>
      <div id="rc-err"></div>
      <button class="${C.btn} w-full py-3" ${r.intentos<=0?'disabled':''}>Verificar código</button>
    </form>`;
  else if(a==='nueva') form=`
    <h2 class="text-2xl font-extrabold tracking-tight">Define tu nueva contraseña</h2>
    <p class="text-sm text-slate-500 mt-1 mb-6">Mínimo 8 caracteres, con letras y números.</p>
    <form onsubmit="event.preventDefault();savePass()" class="space-y-4">
      ${field('Nueva contraseña',`<input id="np1" type="password" class="${C.inp}" placeholder="••••••••">`)}
      ${field('Confirmar contraseña',`<input id="np2" type="password" class="${C.inp}" placeholder="••••••••">`)}
      <div id="rc-err"></div>
      <button class="${C.btn} w-full py-3">Guardar contraseña</button>
    </form>`;
  else form=`<div class="text-center py-6"><span class="mx-auto w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 grid place-items-center text-2xl"><i class="fa-solid fa-check"></i></span><h2 class="text-2xl font-extrabold mt-4">Contraseña actualizada</h2><p class="text-sm text-slate-500 mt-2 mb-6">Ya puedes iniciar sesión con tu documento y la nueva contraseña.</p><button onclick="S.auth='login';render()" class="${C.btn} w-full py-3">Ir a iniciar sesión</button></div>`;

  $('login-screen').innerHTML=`<div class="min-h-screen grid lg:grid-cols-2">
    <section id="login-hero" class="relative hidden lg:flex flex-col justify-between overflow-hidden bg-ink p-12 text-white">
      <div class="absolute -top-40 -right-32 w-[520px] h-[520px] rounded-full bg-gradient-to-br from-cyan to-violet opacity-90 blur-[2px]"></div>
      <div class="absolute -bottom-48 -left-24 w-[420px] h-[420px] rounded-full bg-violet/30 blur-3xl"></div>
      <div class="relative inline-flex self-start rounded-2xl bg-white px-5 py-4 shadow-2xl">${logo(false,'lg')}</div>
      <div class="relative max-w-md">
        <h1 class="text-4xl xl:text-5xl font-extrabold leading-[1.1] tracking-tight">Tu mercancía, ventas y caja, local por local.</h1>
        <p class="mt-4 text-slate-300">Sistema de inventario de MY CELL Tecnología. Controla lo que entra y sale y conoce tus ganancias y pérdidas.</p>
        <ul class="mt-8 space-y-3 text-sm text-slate-200">
          <li class="flex gap-3"><i class="fa-solid fa-circle-check text-cyan mt-0.5"></i>Stock calculado automáticamente con cada carga y venta</li>
          <li class="flex gap-3"><i class="fa-solid fa-circle-check text-cyan mt-0.5"></i>Cierre de caja diario con alertas de diferencia</li>
          <li class="flex gap-3"><i class="fa-solid fa-circle-check text-cyan mt-0.5"></i>Cambios, garantías y dañados con responsable</li>
        </ul>
      </div>
      <p class="relative text-xs text-slate-400">Prototipo MVP · SRS v1.2 · Datos ficticios</p>
    </section>
    <section id="login-form" class="flex flex-col justify-center px-5 py-10 sm:px-12 bg-white">
      <div class="w-full max-w-md mx-auto">
        <div class="lg:hidden mb-8 flex flex-col items-start gap-4"><div class="h-1.5 w-24 rounded-full bg-gradient-to-r from-cyan to-violet"></div>${logo(false,'lg')}</div>
        <div class="theme-access">${themeButton()}</div>
        ${form}
        <p class="text-[11px] text-slate-400 mt-8"><i class="fa-solid fa-shield-halved mr-1"></i>La sesión se cierra automáticamente por inactividad.</p>
      </div>
    </section>
  </div>`;
}
const errBox = m => `<div class="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 px-3 py-2.5 text-sm text-red-700"><i class="fa-solid fa-circle-xmark mt-0.5"></i><span>${m}</span></div>`;
function doLogin(){
  const d=val('lg-doc'), p=val('lg-pass');
  if(!d||!p){ $('lg-err').innerHTML=errBox('Escribe tu número de documento y tu contraseña.'); return; }
  const m=DEMO_USERS.find(x=>x[0]===d);
  const u=S.usuarios.find(x=>x.doc===d);
  if(u&&!u.activo){ $('lg-err').innerHTML=errBox('Este usuario está desactivado. Comunícate con el Dueño.'); return; }
  if(!m||p!=='demo1234'){ $('lg-err').innerHTML=errBox('Documento o contraseña incorrectos.'); return; }
  S.logged=true; S.role=m[1]; S.local=m[1]==='encargado'?me().local:'all'; S.view='inicio'; render();
  toast(`Bienvenida/o, ${me().nombre}`);
}
function sendCode(){
  const e=val('rc-mail');
  if(!/^\S+@\S+\.\S+$/.test(e)){ $('rc-err').innerHTML=errBox('Escribe un correo válido.'); return; }
  const code=String(Math.floor(100000+Math.random()*900000));
  const v=new Date(Date.now()+600000);
  S.rec={email:e,code,intentos:5,vence:new Intl.DateTimeFormat('es-CO',{timeZone:TZ,hour:'2-digit',minute:'2-digit',hour12:true}).format(v)};
  S.auth='codigo'; render(); toast('Si el correo está registrado, enviamos un código.','info');
}
function checkCode(){
  const c=[...document.querySelectorAll('#otp input')].map(i=>i.value).join('');
  if(c===S.rec.code){ S.auth='nueva'; render(); return; }
  S.rec.intentos--; render();
  $('rc-err').innerHTML=errBox(S.rec.intentos>0?`Código incorrecto. Te quedan ${S.rec.intentos} intentos.`:'Superaste el límite de intentos. Solicita un nuevo código.');
}
function savePass(){
  const a=val('np1'),b=val('np2');
  if(a.length<8||!/\d/.test(a)||!/[a-z]/i.test(a)){ $('rc-err').innerHTML=errBox('La contraseña debe tener mínimo 8 caracteres, con letras y números.'); return; }
  if(a!==b){ $('rc-err').innerHTML=errBox('Las contraseñas no coinciden.'); return; }
  S.auth='ok'; render();
}

/* ============ INICIO ============ */
V.inicio = () => isEnc() ? inicioEnc() : inicioDueno();
function ventasDe(loc,fecha){ return S.ventas.filter(v=>v.estado==='Activa'&&(loc==='all'||v.local===loc)&&(!fecha||v.fecha===fecha)); }
function lowStock(loc){ const out=[]; S.productos.filter(p=>p.activo).forEach(p=>S.locales.forEach(l=>{ if((loc==='all'||loc===l.id)&&p.stock[l.id]<p.min) out.push({p,l,s:p.stock[l.id]}); })); return out.sort((a,b)=>a.s-b.s); }
const valorInv = loc => S.productos.filter(p=>p.activo).reduce((a,p)=>a+stockOf(p,loc)*p.costo,0);
function inicioDueno(){
  const loc=S.local, low=lowStock(loc), vh=ventasDe(loc,HOY), tot=vh.reduce((a,v)=>a+v.total,0);
  const gan=vh.reduce((a,v)=>a+v.items.reduce((b,i)=>b+(i.precio-i.costo)*i.cant,0),0);
  const pend=S.productos.filter(pendiente);
  const alerts=myNotifs().filter(n=>!n.leida);
  const ventas=has('RF-5');
  const locs=S.locales.filter(l=>l.activo);
  const max=Math.max(1,...locs.map(l=>ventasDe(l.id,HOY).reduce((a,v)=>a+v.total,0)));
  return `${pageHead(`Hola, ${me().nombre}`,`Resumen de ${loc==='all'?'todos los locales':L(loc).nombre} · <span class="capitalize">${fechaLarga()}</span>`, has('RF-4')?`<button class="${C.btn2}" onclick="go('inventario',{invTab:'nueva'})"><i class="fa-solid fa-truck-ramp-box"></i>Registrar carga</button>`:'')}
  ${S.role==='secundario'?`<div class="mb-6 flex items-start gap-3 rounded-xl border border-violet/25 bg-violet-light/60 p-4 text-sm"><i class="fa-solid fa-key text-violet mt-0.5"></i><p>Estás viendo el sistema como <b>Dueño secundario</b>. Solo tienes habilitados <b>Productos y precios</b> y <b>Entradas de mercancía e inventario</b>. Ventas, caja, reportes y alertas no se muestran.</p></div>`:''}
  <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
    ${ventas?kpi('fa-cash-register','Ventas de hoy',money(tot),`${vh.length} ventas · ganancia ${money(gan)}`):kpi('fa-tags','Productos activos',S.productos.filter(p=>p.activo).length,'en el catálogo')}
    ${kpi('fa-sack-dollar','Valor del inventario',money(valorInv(loc)),'a costo promedio','violet')}
    ${kpi('fa-arrow-trend-down','Stock bajo',low.length,'productos por debajo del mínimo','amber')}
    ${ventas||has('RF-9')?kpi('fa-bell','Alertas sin leer',alerts.length,'panel y correo','red'):kpi('fa-hourglass-half','Pendientes de completar',pend.length,'sin precio, no se venden','amber')}
  </div>
  <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
    <section id="card-stock-bajo" class="${C.card} xl:col-span-2 overflow-hidden">
      <div class="flex items-center justify-between px-5 py-4 border-b border-slate-200"><div><h2 class="font-bold">Stock bajo</h2><p class="text-xs text-slate-500">Productos por debajo del stock mínimo</p></div>${has('RF-4')?`<button class="${C.btnS}" onclick="go('inventario',{invTab:'stock'})">Ver inventario<i class="fa-solid fa-arrow-right"></i></button>`:''}</div>
      ${table(['Producto','Local','Stock','Mínimo','Estado'],low.slice(0,6).map(x=>`<tr class="${C.tr}"><td class="${C.td} font-semibold">${x.p.nombre}</td><td class="${C.td} text-slate-600">${x.l.nombre}</td><td class="${C.td} font-bold tabular-nums">${x.s}</td><td class="${C.td} tabular-nums text-slate-600">${x.p.min}</td><td class="${C.td}">${x.s===0?badge('err','Agotado'):badge('warn','Stock bajo')}</td></tr>`),'Ningún producto por debajo del mínimo')}
    </section>
    <section id="card-alertas" class="${C.card} p-5">
      ${ventas?`<div class="flex items-center justify-between mb-4"><h2 class="font-bold">Alertas</h2>${has('RF-9')?`<button class="text-xs font-semibold text-brand hover:underline" onclick="go('bitacora')">Ver todas</button>`:''}</div>
      <div class="space-y-3">${myNotifs().slice(0,4).map(n=>`<div class="flex gap-3"><span class="w-9 h-9 shrink-0 rounded-lg grid place-items-center ring-1 ring-inset ${TONES[n.tone]}"><i class="fa-solid ${n.icon} text-sm"></i></span><div class="min-w-0"><p class="text-sm ${n.leida?'text-slate-600':'font-semibold'}">${n.txt}</p><p class="text-[11px] text-slate-500">${fmtD(n.fecha)} · ${n.hora}${n.leida?'':' · <span class="text-brand font-semibold">Nueva</span>'}</p></div></div>`).join('')}</div>`
      :`<h2 class="font-bold mb-1">Pendientes de completar</h2><p class="text-xs text-slate-500 mb-4">Productos sin precio. No se pueden vender.</p><div class="space-y-2">${pend.map(p=>`<div class="flex items-center justify-between gap-2 rounded-lg bg-amber-50 px-3 py-2"><span class="text-sm font-medium">${p.nombre}</span>${badge('warn','Sin precio','fa-hourglass-half')}</div>`).join('')}</div><button class="${C.btn} w-full mt-4" onclick="go('productos',{prodTab:'pendientes'})">Completar productos</button>`}
    </section>
    ${ventas?`<section id="card-ventas-local" class="${C.card} p-5 xl:col-span-2">
      <div class="flex items-center justify-between mb-5"><div><h2 class="font-bold">Ventas de hoy por local</h2><p class="text-xs text-slate-500">Ingresos registrados hasta las ${horaNow()}</p></div><button class="${C.btnS}" onclick="go('ventas')">Ver ventas<i class="fa-solid fa-arrow-right"></i></button></div>
      <div class="space-y-4">${locs.map(l=>{const vs=ventasDe(l.id,HOY);const t=vs.reduce((a,v)=>a+v.total,0);const enc=U(l.encargado);return `<div><div class="flex items-center justify-between text-sm mb-1.5"><span class="font-semibold">${l.nombre} <span class="font-normal text-slate-500">· ${fullName(enc)}</span></span><span class="font-bold tabular-nums">${money(t)} <span class="text-xs font-medium text-slate-500">(${vs.length} ventas)</span></span></div><div class="h-3 rounded-full bg-soft overflow-hidden"><div class="h-full rounded-full ${l.id==='L1'?'bg-brand':'bg-cyan'}" style="width:${Math.round(t/max*100)}%"></div></div></div>`;}).join('')}</div>
    </section>
    <section id="card-pendientes" class="${C.card} p-5">
      <h2 class="font-bold">Para hacer</h2><p class="text-xs text-slate-500 mb-4">Tareas que requieren tu atención</p>
      <div class="space-y-2">
        <button onclick="go('productos',{prodTab:'pendientes'})" class="w-full flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-left hover:border-brand transition"><span class="w-9 h-9 rounded-lg bg-amber-50 text-amber-700 grid place-items-center"><i class="fa-solid fa-hourglass-half"></i></span><span class="flex-1 text-sm"><b>${pend.length} productos</b> pendientes de precio</span><i class="fa-solid fa-chevron-right text-xs text-slate-400"></i></button>
        ${S.locales.map(l=>{const prox=addDays(l.ultimoInv,180);const d=diffDays(prox,HOY);return `<button onclick="go('danados',{danTab:'inventario'})" class="w-full flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-left hover:border-brand transition"><span class="w-9 h-9 rounded-lg bg-violet-light text-violet grid place-items-center"><i class="fa-solid fa-clipboard-list"></i></span><span class="flex-1 text-sm">Inventario físico <b>${l.nombre}</b><span class="block text-xs text-slate-500">${d>=0?`En ${d} días · ${fmtD(prox)}`:`Vencido hace ${-d} días`}</span></span><i class="fa-solid fa-chevron-right text-xs text-slate-400"></i></button>`;}).join('')}
      </div>
    </section>`:''}
  </div>`;
}
function cajaDia(loc,fecha=HOY){
  const vs=ventasDe(loc,fecha);
  const ef=vs.filter(v=>v.pago==='Efectivo').reduce((a,v)=>a+v.total,0);
  const tr=vs.filter(v=>v.pago==='Transferencia').reduce((a,v)=>a+v.total,0);
  const movs=S.movCaja.filter(m=>m.local===loc&&m.fecha===fecha);
  const ingEf=movs.filter(m=>m.tipo==='Ingreso'&&m.pago==='Efectivo').reduce((a,m)=>a+m.monto,0);
  const egr=movs.filter(m=>m.tipo==='Egreso'&&m.pago==='Efectivo').reduce((a,m)=>a+m.monto,0);
  return {ef,tr,egr,ingEf,esperado:ef+ingEf-egr,ventas:vs.length,total:ef+tr,cerrado:S.cierres.some(c=>c.local===loc&&c.fecha===fecha)};
}
function inicioEnc(){
  const loc=me().local, c=cajaDia(loc), vs=ventasDe(loc,HOY);
  const inv=S.invFisicos.filter(i=>i.local===loc&&i.estado==='Cerrado')[0];
  const qa=[['fa-cart-plus','Nueva venta',"go('ventas',{ventaTab:'nueva'})",'bg-brand text-white'],['fa-scale-balanced','Cierre de caja',"go('caja')",'bg-violet text-white'],['fa-right-left','Cambio o garantía',"go('cambios')",'bg-white text-ink border border-slate-200'],['fa-heart-crack','Registrar dañado',"go('danados')",'bg-white text-ink border border-slate-200'],['fa-magnifying-glass','Buscar venta',"go('ventas',{ventaTab:'buscar'})",'bg-white text-ink border border-slate-200'],['fa-tags','Ver catálogo',"go('catalogo')",'bg-white text-ink border border-slate-200']];
  return `${pageHead(`Hola, ${me().nombre}`,`${L(loc).nombre} · <span class="capitalize">${fechaLarga()}</span>`)}
  <div class="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
    ${kpi('fa-receipt','Ventas de hoy',money(c.total),`${c.ventas} ventas registradas`)}
    ${kpi('fa-money-bill-wave','Efectivo esperado',money(c.esperado),`Retiros: ${money(c.egr)}`,'violet')}
    ${kpi('fa-building-columns','Transferencias',money(c.tr),'no entran a caja física','cyan')}
    ${kpi('fa-lock','Cierre de caja',c.cerrado?'Cerrada':'Abierta',c.cerrado?'Cierre registrado':'Pendiente al final del día',c.cerrado?'brand':'amber')}
  </div>
  <section id="quick-actions" class="mb-6"><h2 class="font-bold mb-3">Accesos rápidos</h2><div class="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3">${qa.map(([i,l,f,cl])=>`<button onclick="${f}" class="rounded-2xl ${cl} p-4 text-left shadow-sm hover:-translate-y-0.5 hover:shadow-md transition"><i class="fa-solid ${i} text-xl"></i><p class="mt-3 text-sm font-bold">${l}</p></button>`).join('')}</div></section>
  <div class="grid grid-cols-1 xl:grid-cols-3 gap-6">
    <section id="card-ventas-dia" class="${C.card} xl:col-span-2 overflow-hidden">
      <div class="flex items-center justify-between px-5 py-4 border-b border-slate-200"><div><h2 class="font-bold">Ventas del día</h2><p class="text-xs text-slate-500">Solo se muestran las ventas de hoy de tu local</p></div><button class="${C.btnS}" onclick="go('ventas')">Ver todas</button></div>
      ${table(['N.º','Hora','Productos','Pago','Total'],vs.map(v=>`<tr class="${C.tr}"><td class="${C.td} font-mono font-semibold">#${v.num}</td><td class="${C.td} text-slate-600">${v.hora}</td><td class="${C.td}">${v.items.map(i=>`${i.cant} × ${i.nombre}`).join('<br>')}</td><td class="${C.td}">${v.pago==='Efectivo'?badge('ok','Efectivo','fa-money-bill'):badge('info','Transferencia','fa-building-columns')}</td><td class="${C.td} font-bold tabular-nums">${money(v.total)}</td></tr>`),'Aún no hay ventas hoy')}
    </section>
    <section id="card-inv-resultado" class="${C.card} p-5">
      <h2 class="font-bold">Último inventario físico</h2><p class="text-xs text-slate-500 mb-4">Resultado registrado por el Dueño</p>
      ${inv?`<div class="rounded-xl bg-soft p-4"><p class="text-xs text-slate-500">Fecha</p><p class="font-semibold">${fmtD(inv.fecha)}</p><p class="text-xs text-slate-500 mt-3">Resultado</p><p class="font-semibold">${inv.faltantes} faltantes · ${inv.sobrantes} sobrantes</p><p class="text-xs text-slate-500 mt-3">Monto</p><p class="text-xl font-extrabold ${inv.monto<0?'text-red-600':'text-emerald-600'}">${money(Math.abs(inv.monto))}</p>${inv.monto<0?badge('err','A cargo del Encargado'):badge('ok','A favor del Encargado')}<p class="text-xs text-slate-600 mt-3">${inv.obs}</p></div>`:'<p class="text-sm text-slate-500">Sin inventarios cerrados.</p>'}
      <p class="text-xs text-slate-500 mt-4"><i class="fa-regular fa-calendar mr-1"></i>Próximo inventario: ${fmtD(addDays(L(loc).ultimoInv,180))}</p>
    </section>
  </div>`;
}

/* ============ RF-1 USUARIOS Y PERMISOS ============ */
const tabs = (key,items,cur) => `<div class="flex gap-1 overflow-x-auto rounded-xl bg-white border border-slate-200 p-1 mb-6 w-full sm:w-max">${items.map(([id,l,n])=>`<button onclick="S.ui.${key}='${id}';render()" class="whitespace-nowrap rounded-lg px-4 py-2 text-sm font-semibold transition ${cur===id?'bg-violet text-white shadow':'text-slate-600 hover:bg-soft'}">${l}${n!=null?` <span class="ml-1 rounded-full px-1.5 text-[11px] ${cur===id?'bg-white/20':'bg-soft'}">${n}</span>`:''}</button>`).join('')}</div>`;
V.usuarios = () => {
  const t=S.ui.usrTab||'duenos', principal=S.role==='principal';
  const list=S.usuarios.filter(u=>t==='duenos'?u.tipo!=='encargado':u.tipo==='encargado');
  const rows=list.map(u=>`<tr class="${C.tr}">
    <td class="${C.td}"><div class="flex items-center gap-3">${avatar(fullName(u),u.tipo==='encargado'?'bg-cyan text-ink':'bg-violet')}<div><p class="font-semibold">${fullName(u)}</p><p class="text-xs text-slate-500">${u.email}</p></div></div></td>
    <td class="${C.td} font-mono text-slate-600">${u.doc}</td>
    <td class="${C.td}">${u.tipo==='principal'?badge('vio','Dueño Principal','fa-crown'):u.tipo==='secundario'?badge('info','Dueño secundario','fa-user-tie'):`<span class="text-sm">${u.local?L(u.local).nombre:'<span class="text-slate-400">Sin local</span>'}</span>`}</td>
    ${t==='duenos'?`<td class="${C.td}"><div class="flex flex-wrap gap-1 max-w-[260px]">${u.tipo==='principal'?'<span class="text-xs text-slate-500">Todos los módulos</span>':u.modulos.map(m=>`<span class="rounded bg-soft px-1.5 py-0.5 text-[11px] font-semibold text-slate-600" title="${MODS[m]}">${m}</span>`).join('')}</div></td>`:''}
    <td class="${C.td}">${u.activo?badge('ok','Activo'):badge('mute','Inactivo')}</td>
    <td class="${C.td}"><div class="flex flex-wrap gap-1.5 justify-end">
      ${u.tipo!=='principal'?`<button class="${C.btnS}" onclick="userForm('${u.id}')"><i class="fa-solid fa-pen"></i>Editar</button>`:''}
      ${u.tipo==='secundario'&&principal?`<button class="${C.btnS}" onclick="permForm('${u.id}')"><i class="fa-solid fa-key"></i>Módulos</button>`:''}
      ${u.tipo==='principal'?'<span class="text-xs text-slate-400"><i class="fa-solid fa-lock mr-1"></i>No se puede desactivar</span>':`<button class="${C.btnS}" onclick="toggleUser('${u.id}')"><i class="fa-solid ${u.activo?'fa-user-slash':'fa-user-check'}"></i>${u.activo?'Desactivar':'Reactivar'}</button>`}
    </div></td></tr>`);
  return `${pageHead('Usuarios y permisos','Dueños y Encargados con acceso al sistema. Los usuarios no se eliminan: se desactivan.',`<button class="${C.btn}" onclick="userForm()"><i class="fa-solid fa-user-plus"></i>Registrar usuario</button>`)}
  ${tabs('usrTab',[['duenos','Dueños',S.usuarios.filter(u=>u.tipo!=='encargado').length],['encargados','Encargados',S.usuarios.filter(u=>u.tipo==='encargado').length]],t)}
  <section id="tabla-usuarios" class="${C.card} overflow-hidden">${table(t==='duenos'?['Nombre','Documento','Tipo','Módulos habilitados','Estado','']:['Nombre','Documento','Local asignado','Estado',''],rows)}</section>
  <p class="text-xs text-slate-500 mt-4"><i class="fa-solid fa-circle-info mr-1"></i>Solo el Dueño Principal asigna módulos a los Dueños secundarios. Los vendedores no tienen cuenta: se registran en Locales y vendedores.</p>`;
};
const AVISO = 'Este sistema es solo para personas mayores de 18 años. No se permite registrar menores de edad. Al continuar, declaras que la persona que registras es mayor de edad y asumes la responsabilidad por esa declaración.';
function userForm(id){
  const u=id?U(id):null, tipo=u?u.tipo:(S.ui.usrTab==='duenos'?'secundario':'encargado');
  openModal(u?'Editar usuario':'Registrar usuario',`<div class="space-y-4">
    ${u?'':field('Tipo de usuario',`<select id="uf-tipo" class="${C.inp}" onchange="$('uf-loc-w').classList.toggle('hidden',this.value!=='encargado');$('uf-mod-w')&&$('uf-mod-w').classList.toggle('hidden',this.value!=='secundario')"><option value="encargado" ${tipo==='encargado'?'selected':''}>Encargado de local</option><option value="secundario" ${tipo==='secundario'?'selected':''}>Dueño secundario</option></select>`)}
    <div class="grid sm:grid-cols-2 gap-4">${field('Nombre',`<input id="uf-nom" class="${C.inp}" value="${u?esc(u.nombre):''}" placeholder="Ej. Valentina">`)}${field('Apellidos',`<input id="uf-ape" class="${C.inp}" value="${u?esc(u.apellidos):''}" placeholder="Ej. Torres Gil">`)}</div>
    <div class="grid sm:grid-cols-2 gap-4">${field('Número de documento',`<input id="uf-doc" inputmode="numeric" class="${C.inp}" value="${u?u.doc:''}" placeholder="Solo números">`,'Único por usuario. Se usa para iniciar sesión.')}${field('Correo electrónico',`<input id="uf-mail" type="email" class="${C.inp}" value="${u?u.email:''}" placeholder="nombre@correo.com">`)}</div>
    <div id="uf-loc-w" class="${tipo==='encargado'?'':'hidden'}">${field('Local asignado',`<select id="uf-loc" class="${C.inp}">${S.locales.map(l=>`<option value="${l.id}" ${u&&u.local===l.id?'selected':''}>${l.nombre} — actual: ${fullName(U(l.encargado))}</option>`).join('')}</select>`,'Si el local ya tiene Encargado, el anterior pierde el acceso al instante.')}</div>
    ${S.role==='principal'&&!u?`<div id="uf-mod-w" class="${tipo==='secundario'?'':'hidden'}"><span class="${C.lbl}">Módulos habilitados</span><div class="grid sm:grid-cols-2 gap-2">${Object.entries(MODS).map(([k,n])=>`<label class="flex items-start gap-2 rounded-lg border border-slate-200 p-2.5 text-sm"><input type="checkbox" class="uf-mod mt-0.5 accent-violet" value="${k}" ${['RF-3','RF-4'].includes(k)?'checked':''}><span><b>${k}</b> ${n}</span></label>`).join('')}</div></div>`:''}
    ${u?'':`<div class="rounded-xl border border-amber-300 bg-amber-50 p-4"><p class="text-sm font-bold text-amber-900"><i class="fa-solid fa-id-card-clip mr-2"></i>Aviso de mayoría de edad</p><p class="text-sm text-amber-900/90 mt-1.5">${AVISO}</p><label class="flex items-center gap-2 mt-3 text-sm font-semibold"><input id="uf-aviso" type="checkbox" class="w-4 h-4 accent-brand" onchange="$('uf-save').disabled=!this.checked">Acepto: la persona es mayor de edad</label></div>`}
    <div id="uf-err"></div></div>`,
    `<button class="${C.btn2}" onclick="closeModal()">Cancelar</button><button id="uf-save" class="${C.btn}" ${u?'':'disabled'} onclick="saveUser('${id||''}')"><i class="fa-solid fa-floppy-disk"></i>${u?'Guardar cambios':'Registrar'}</button>`,'max-w-2xl');
}
function saveUser(id){
  const nom=val('uf-nom'),ape=val('uf-ape'),doc=val('uf-doc'),mail=val('uf-mail');
  if(!nom||!ape||!doc||!mail){ $('uf-err').innerHTML=errBox('Completa nombre, apellidos, documento y correo.'); return; }
  if(!/^\d{5,12}$/.test(doc)){ $('uf-err').innerHTML=errBox('El documento debe tener solo números (5 a 12 dígitos).'); return; }
  if(S.usuarios.some(x=>x.doc===doc&&x.id!==id)){ $('uf-err').innerHTML=errBox('Ya existe un usuario con ese número de documento.'); return; }
  let u=id?U(id):null; const tipo=u?u.tipo:val('uf-tipo');
  if(!u){ u={id:'U'+(S.usuarios.length+1),tipo,activo:true,modulos:tipo==='secundario'?[...document.querySelectorAll('.uf-mod:checked')].map(c=>c.value):undefined}; S.usuarios.push(u); }
  Object.assign(u,{nombre:nom,apellidos:ape,doc,email:mail});
  if(tipo==='encargado'){ const loc=val('uf-loc'); const l=L(loc); if(l.encargado!==u.id){ const prev=U(l.encargado); if(prev){prev.local=null;} l.encargado=u.id; u.local=loc; log('Usuarios',`${fullName(u)} asignado como Encargado de ${l.nombre}${prev?`; ${fullName(prev)} pierde el acceso`:''}`,l.nombre);} }
  log('Usuarios',`${id?'Editó':'Registró'} a ${fullName(u)}${id?'':' · aceptó aviso de mayoría de edad'}`);
  closeModal(); render(); toast(id?'Usuario actualizado':`${fullName(u)} registrado. Aceptación del aviso guardada en bitácora.`);
}
function toggleUser(id){
  const u=U(id);
  if(u.activo){ openModal('Desactivar usuario',`<p class="text-sm">¿Desactivar a <b>${fullName(u)}</b>? Perderá el acceso de inmediato. Su historial se conserva.</p>${u.tipo==='encargado'&&u.local?`<p class="mt-3 text-sm rounded-lg bg-amber-50 border border-amber-200 p-3 text-amber-900"><i class="fa-solid fa-triangle-exclamation mr-1"></i>${L(u.local).nombre} quedará sin Encargado hasta que asignes uno nuevo.</p>`:''}`,`<button class="${C.btn2}" onclick="closeModal()">Cancelar</button><button class="${C.btnD}" onclick="U('${id}').activo=false;log('Usuarios','Desactivó a ${fullName(u)}');closeModal();render();toast('Usuario desactivado','warn')">Desactivar</button>`); }
  else { u.activo=true; log('Usuarios',`Reactivó a ${fullName(u)}`); render(); toast('Usuario reactivado'); }
}
function permForm(id){
  const u=U(id);
  openModal(`Módulos de ${u.nombre}`,`<p class="text-sm text-slate-500 mb-4">Un módulo no habilitado no se ve ni se puede operar. Los permisos se validan también en el servidor.</p><div class="grid gap-2">${Object.entries(MODS).map(([k,n])=>`<label class="flex items-center gap-3 rounded-lg border border-slate-200 p-3 text-sm hover:bg-soft"><input type="checkbox" class="pm-mod w-4 h-4 accent-violet" value="${k}" ${u.modulos.includes(k)?'checked':''}><span class="font-bold w-12">${k}</span><span>${n}</span></label>`).join('')}</div>`,
  `<button class="${C.btn2}" onclick="closeModal()">Cancelar</button><button class="${C.btn}" onclick="U('${id}').modulos=[...document.querySelectorAll('.pm-mod:checked')].map(c=>c.value);log('Usuarios','Cambió los módulos de ${fullName(u)}');closeModal();render();toast('Módulos actualizados')">Guardar módulos</button>`);
}
V.mismodulos = () => `${pageHead('Mis módulos','Módulos que el Dueño Principal te ha habilitado.')}
  <div class="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">${Object.entries(MODS).map(([k,n])=>{const on=me().modulos.includes(k);return `<div class="${C.card} p-5 ${on?'ring-2 ring-violet/40':'opacity-80'}"><div class="flex items-center justify-between"><span class="text-xs font-bold text-slate-500">${k}</span>${on?badge('ok','Habilitado','fa-lock-open'):badge('mute','No habilitado','fa-lock')}</div><p class="font-bold mt-3">${n}</p><p class="text-xs text-slate-500 mt-1">${on?'Puedes ver y operar este módulo.':'No aparece en tu menú. Pide acceso al Dueño Principal.'}</p></div>`;}).join('')}</div>`;

/* ============ RF-2 LOCALES Y VENDEDORES ============ */
V.locales = () => {
  const fl=S.ui.vendLoc||(S.local==='all'?'all':S.local);
  const vend=S.vendedores.filter(v=>fl==='all'||v.local===fl);
  return `${pageHead('Locales y vendedores','Cada local tiene su propio inventario, caja y ventas.',`<button class="${C.btn2}" onclick="localForm()"><i class="fa-solid fa-plus"></i>Nuevo local</button><button class="${C.btn}" onclick="vendForm()"><i class="fa-solid fa-user-plus"></i>Registrar vendedor</button>`)}
  <div id="lista-locales" class="grid md:grid-cols-2 gap-4 mb-8">${S.locales.map(l=>{const e=U(l.encargado);const nv=S.vendedores.filter(v=>v.local===l.id&&v.activo).length;return `<article class="${C.card} p-5"><div class="flex items-start justify-between gap-3"><div class="flex items-center gap-3"><span class="w-11 h-11 rounded-xl bg-brand-light text-brand grid place-items-center"><i class="fa-solid fa-store"></i></span><div><h3 class="font-bold">${l.nombre}</h3><p class="text-xs text-slate-500">${l.dir}</p></div></div>${l.activo?badge('ok','Activo'):badge('mute','Inactivo')}</div>
    <div class="mt-4 grid grid-cols-2 gap-3"><div class="rounded-xl bg-soft p-3"><p class="text-[11px] font-semibold uppercase text-slate-500">Encargado actual</p><p class="text-sm font-semibold mt-1">${e&&e.activo?fullName(e):'<span class="text-red-600">Sin Encargado</span>'}</p></div><div class="rounded-xl bg-soft p-3"><p class="text-[11px] font-semibold uppercase text-slate-500">Vendedores activos</p><p class="text-sm font-semibold mt-1">${nv}</p></div></div>
    <div class="mt-4 flex flex-wrap gap-2"><button class="${C.btnS}" onclick="changeEnc('${l.id}')"><i class="fa-solid fa-user-gear"></i>Cambiar Encargado</button><button class="${C.btnS}" onclick="localForm('${l.id}')"><i class="fa-solid fa-pen"></i>Editar</button><button class="${C.btnS}" onclick="L('${l.id}').activo=!L('${l.id}').activo;render();toast('Estado del local actualizado','info')"><i class="fa-solid fa-power-off"></i>${l.activo?'Desactivar':'Activar'}</button></div></article>`;}).join('')}</div>
  <section id="tabla-vendedores" class="${C.card} overflow-hidden">
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 border-b border-slate-200"><div><h2 class="font-bold">Vendedores</h2><p class="text-xs text-slate-500">Sin cuenta de acceso. Se usan para saber quién vendió o dañó un producto.</p></div>
    <select class="${C.inp} sm:w-56" onchange="S.ui.vendLoc=this.value;render()"><option value="all">Todos los locales</option>${S.locales.map(l=>`<option value="${l.id}" ${fl===l.id?'selected':''}>${l.nombre}</option>`).join('')}</select></div>
    ${table(['Vendedor','Local','Ventas registradas','Dañados','Estado',''],vend.map(v=>{const nv=S.ventas.filter(x=>x.vendedor===v.id).length;const nd=S.danados.filter(d=>d.vendedor===v.nombre).length;return `<tr class="${C.tr}"><td class="${C.td}"><div class="flex items-center gap-3">${avatar(v.nombre,'bg-slate-500')}<span class="font-semibold">${v.nombre}</span></div></td><td class="${C.td}">${L(v.local).nombre}</td><td class="${C.td} tabular-nums">${nv}</td><td class="${C.td} tabular-nums">${nd}</td><td class="${C.td}">${v.activo?badge('ok','Activo'):badge('mute','Inactivo')}</td><td class="${C.td}"><div class="flex gap-1.5 justify-end"><button class="${C.btnS}" onclick="vendForm('${v.id}')"><i class="fa-solid fa-pen"></i>Editar</button><button class="${C.btnS}" onclick="toggleVend('${v.id}')">${v.activo?'<i class="fa-solid fa-user-slash"></i>Desactivar':'<i class="fa-solid fa-user-check"></i>Reactivar'}</button></div></td></tr>`;}))}
  </section>`;
};
function vendForm(id){
  const v=id?S.vendedores.find(x=>x.id===id):null;
  openModal(v?'Editar vendedor':'Registrar vendedor',`<div class="space-y-4">${field('Nombre completo',`<input id="vf-nom" class="${C.inp}" value="${v?esc(v.nombre):''}" placeholder="Ej. Natalia Suárez">`)}${field('Local',`<select id="vf-loc" class="${C.inp}">${S.locales.map(l=>`<option value="${l.id}" ${(v?v.local:(S.local!=='all'?S.local:''))===l.id?'selected':''}>${l.nombre}</option>`).join('')}</select>`)}<p class="text-xs text-slate-500"><i class="fa-solid fa-circle-info mr-1"></i>El vendedor no inicia sesión ni tiene permisos.</p><div id="vf-err"></div></div>`,
  `<button class="${C.btn2}" onclick="closeModal()">Cancelar</button><button class="${C.btn}" onclick="saveVend('${id||''}')">Guardar</button>`);
}
function saveVend(id){
  const n=val('vf-nom'); if(!n){ $('vf-err').innerHTML=errBox('Escribe el nombre del vendedor.'); return; }
  if(id){ Object.assign(S.vendedores.find(x=>x.id===id),{nombre:n,local:val('vf-loc')}); }
  else S.vendedores.push({id:'V'+Date.now(),nombre:n,local:val('vf-loc'),activo:true});
  log('Vendedores',`${id?'Editó':'Registró'} vendedor ${n}`,L(val('vf-loc')).nombre); closeModal(); render(); toast('Vendedor guardado');
}
function toggleVend(id){ const v=S.vendedores.find(x=>x.id===id); v.activo=!v.activo; log('Vendedores',`${v.activo?'Reactivó':'Desactivó'} a ${v.nombre}`,L(v.local).nombre); render(); toast(v.activo?'Vendedor reactivado':'Vendedor desactivado. Su historial se conserva.',v.activo?'ok':'warn'); }
function localForm(id){
  const l=id?L(id):null;
  openModal(l?'Editar local':'Nuevo local',`<div class="space-y-4">${field('Nombre del local',`<input id="lf-nom" class="${C.inp}" value="${l?esc(l.nombre):''}" placeholder="Ej. Local Chapinero">`)}${field('Dirección',`<input id="lf-dir" class="${C.inp}" value="${l?esc(l.dir):''}" placeholder="Dirección del local">`)}</div>`,
  `<button class="${C.btn2}" onclick="closeModal()">Cancelar</button><button class="${C.btn}" onclick="saveLocal('${id||''}')">Guardar</button>`);
}
function saveLocal(id){
  const n=val('lf-nom'),d=val('lf-dir'); if(!n) return toast('Escribe el nombre del local','err');
  if(id) Object.assign(L(id),{nombre:n,dir:d}); else { const nid='L'+(S.locales.length+1); S.locales.push({id:nid,nombre:n,dir:d,encargado:null,activo:true,ultimoInv:HOY}); S.productos.forEach(p=>p.stock[nid]=0); }
  log('Locales',`${id?'Editó':'Creó'} el local ${n}`); closeModal(); render(); toast('Local guardado');
}
function changeEnc(lid){
  const l=L(lid), cands=S.usuarios.filter(u=>u.tipo==='encargado'&&u.id!==l.encargado);
  openModal(`Cambiar Encargado · ${l.nombre}`,`<p class="text-sm mb-4">Encargado actual: <b>${fullName(U(l.encargado))}</b></p>${field('Nuevo Encargado',`<select id="ce-u" class="${C.inp}">${cands.map(u=>`<option value="${u.id}">${fullName(u)} — ${u.activo?(u.local?'hoy en '+L(u.local).nombre:'sin local'):'inactivo (se reactivará)'}</option>`).join('')}</select>`)}<p class="mt-4 text-sm rounded-lg bg-amber-50 border border-amber-200 p-3 text-amber-900"><i class="fa-solid fa-triangle-exclamation mr-1"></i>El Encargado anterior pierde el acceso al instante y el nuevo lo recibe.</p>`,
  `<button class="${C.btn2}" onclick="closeModal()">Cancelar</button><button class="${C.btn}" onclick="doChangeEnc('${lid}')">Confirmar cambio</button>`);
}
function doChangeEnc(lid){
  const l=L(lid), nu=U(val('ce-u')), prev=U(l.encargado);
  if(prev) prev.local=null; if(nu.local&&nu.local!==lid) L(nu.local).encargado=null;
  nu.local=lid; nu.activo=true; l.encargado=nu.id;
  log('Usuarios',`Cambio de Encargado en ${l.nombre}: ${fullName(prev)} → ${fullName(nu)}`,l.nombre); closeModal(); render(); toast(`${fullName(nu)} es ahora Encargado de ${l.nombre}`);
}

/* ============ RF-3 PRODUCTOS Y PRECIOS ============ */
const sugerido = (costo,margen) => costo&&margen!=null&&margen!=='' ? Math.round(costo*(1+Number(margen)/100)/100)*100 : 0;
const findByName = (n,exceptId) => S.productos.find(p=>norm(p.nombre)===norm(n)&&p.id!==exceptId);
function prodEstado(p){ if(!p.activo) return badge('mute','Inactivo'); if(p.precio==null) return badge('warn','Pendiente','fa-hourglass-half'); return badge('ok','Disponible'); }
V.productos = () => {
  const t=S.ui.prodTab||'todos', pend=S.productos.filter(pendiente);
  let body='';
  if(t==='todos') body=`<section id="tabla-productos" class="${C.card} overflow-hidden">
    <div class="flex flex-col md:flex-row md:items-center gap-3 px-5 py-4 border-b border-slate-200">
      <div class="relative flex-1"><i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i><input class="${C.inp} pl-10" placeholder="Buscar por nombre (ignora mayúsculas y tildes)…" value="${esc(S.ui.pq||'')}" oninput="S.ui.pq=this.value;refresh('prod-rows',prodRows())"></div>
      <select class="${C.inp} md:w-48" onchange="S.ui.pcat=this.value;refresh('prod-rows',prodRows())"><option value="">Todas las categorías</option>${S.categorias.map(c=>`<option ${S.ui.pcat===c.n?'selected':''}>${c.n}</option>`).join('')}</select>
      <select class="${C.inp} md:w-44" onchange="S.ui.pest=this.value;refresh('prod-rows',prodRows())"><option value="">Todos los estados</option><option value="disp" ${S.ui.pest==='disp'?'selected':''}>Disponibles</option><option value="pend" ${S.ui.pest==='pend'?'selected':''}>Pendientes</option><option value="inac" ${S.ui.pest==='inac'?'selected':''}>Inactivos</option></select>
    </div><div id="prod-rows">${prodRows()}</div></section>`;
  else if(t==='pendientes') body=`<div class="mb-4 flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"><i class="fa-solid fa-hourglass-half mt-0.5"></i><p>Estos productos llegaron en una carga o se crearon a mano, pero <b>aún no tienen precio</b>. No se ofrecen en ventas ni aparecen en el catálogo del Encargado hasta que los completes.</p></div>
    <div id="bandeja-pendientes" class="grid lg:grid-cols-2 gap-4">${pend.map(p=>{const cat=S.categorias.find(c=>c.n===p.cat);const m=p.margen??cat?.m??100;const orig=S.cargas.find(c=>c.lineas.some(l=>l.pid===p.id));return `<article class="${C.card} p-5"><div class="flex items-start justify-between gap-3"><div><h3 class="font-bold">${p.nombre}</h3><p class="text-xs text-slate-500 mt-0.5">${orig?`Creado por la carga ${orig.proveedor} ${orig.doc||'(sin número)'} · ${fmtD(orig.fechaReg)}`:'Creado a mano · sin entradas aún'}</p></div>${badge('warn','Pendiente','fa-hourglass-half')}</div>
      <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
        ${field('Categoría',`<select id="pc-cat-${p.id}" class="${C.inp}" onchange="const c=S.categorias.find(x=>x.n===this.value);if(c){$('pc-m-${p.id}').value=c.m;updSug('${p.id}')}"><option value="">Elegir…</option>${S.categorias.map(c=>`<option ${p.cat===c.n?'selected':''}>${c.n}</option>`).join('')}</select>`)}
        ${field('Costo de entrada',`<input class="${C.inp}" value="${p.costo?money(p.costo):'Sin entradas'}" disabled>`)}
        ${field('Margen %',`<input id="pc-m-${p.id}" type="number" class="${C.inp}" value="${m}" oninput="updSug('${p.id}')">`)}
        ${field('Precio final',`<input id="pc-p-${p.id}" type="number" class="${C.inp}" value="${sugerido(p.costo,m)||''}" placeholder="$">`,`Sugerido: <b id="pc-s-${p.id}">${money(sugerido(p.costo,m))}</b>`)}
      </div>
      <div class="flex justify-end gap-2 mt-4"><button class="${C.btnS}" onclick="prodForm('${p.id}')">Más datos</button><button class="${C.btn}" onclick="completar('${p.id}')"><i class="fa-solid fa-check"></i>Completar producto</button></div></article>`;}).join('')||`<div class="${C.card} p-10 text-center text-slate-500 lg:col-span-2"><i class="fa-solid fa-circle-check text-3xl text-emerald-500"></i><p class="mt-3 font-semibold text-ink">No hay productos pendientes</p><p class="text-sm">Todos los productos activos tienen precio.</p></div>`}</div>`;
  else if(t==='categorias') body=`<section class="${C.card} overflow-hidden"><div class="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"><div><h2 class="font-bold">Categorías y margen por defecto</h2><p class="text-xs text-slate-500">El margen de la categoría se usa como sugerencia; cada producto puede tener el suyo.</p></div><div class="flex gap-2"><input id="cat-new" class="${C.inp} sm:w-48" placeholder="Nueva categoría"><button class="${C.btn}" onclick="const n=val('cat-new');if(!n)return;if(S.categorias.some(c=>norm(c.n)===norm(n)))return toast('Esa categoría ya existe','err');S.categorias.push({n,m:100});render();toast('Categoría creada')"><i class="fa-solid fa-plus"></i></button></div></div>
    ${table(['Categoría','Productos','Margen por defecto',''],S.categorias.map((c,i)=>`<tr class="${C.tr}"><td class="${C.td} font-semibold">${c.n}</td><td class="${C.td} tabular-nums">${S.productos.filter(p=>p.cat===c.n).length}</td><td class="${C.td}"><div class="flex items-center gap-2"><input type="number" class="${C.inp} w-24" value="${c.m}" id="cm-${i}"><span class="text-sm text-slate-500">%</span></div></td><td class="${C.td} text-right"><button class="${C.btnS}" onclick="S.categorias[${i}].m=Number(val('cm-${i}'));log('Precios','Margen de ${c.n} → '+val('cm-${i}')+' %');toast('Margen de categoría actualizado')">Guardar</button></td></tr>`))}</section>`;
  else body=`<section class="${C.card} overflow-hidden"><div class="px-5 py-4 border-b border-slate-200"><h2 class="font-bold">Historial de cambios de precio y margen</h2><p class="text-xs text-slate-500">Quién, cuándo, valor anterior y nuevo</p></div>${table(['Fecha','Usuario','Producto','Campo','Antes','Después'],S.historialPrecios.map(h=>`<tr class="${C.tr}"><td class="${C.td}">${fmtD(h.fecha)}</td><td class="${C.td}">${h.usuario}</td><td class="${C.td} font-semibold">${h.producto}</td><td class="${C.td}">${h.campo}</td><td class="${C.td} text-slate-500 line-through">${typeof h.antes==='number'?money(h.antes):h.antes??'—'}</td><td class="${C.td} font-semibold">${typeof h.despues==='number'?money(h.despues):h.despues}</td></tr>`))}</section>`;
  return `${pageHead('Productos y precios','Cada producto se identifica por su nombre único. El costo viene de las entradas de mercancía.',`<button class="${C.btn}" onclick="prodForm()"><i class="fa-solid fa-plus"></i>Nuevo producto</button>`)}
  ${tabs('prodTab',[['todos','Catálogo',S.productos.length],['pendientes','Pendientes de completar',pend.length],['categorias','Categorías'],['historial','Historial de precios']],t)}${body}`;
};
function prodRows(){
  const q=norm(S.ui.pq), loc=S.local;
  const list=S.productos.filter(p=>(!q||norm(p.nombre).includes(q))&&(!S.ui.pcat||p.cat===S.ui.pcat)&&(!S.ui.pest||(S.ui.pest==='disp'&&vendible(p))||(S.ui.pest==='pend'&&pendiente(p))||(S.ui.pest==='inac'&&!p.activo)));
  return table(['Producto','Categoría','Costo prom.','Margen','Precio venta',`Stock ${loc==='all'?'total':''}`,'Garantía','Estado',''],list.map(p=>{const s=stockOf(p,loc);return `<tr class="${C.tr} ${p.activo?'':'opacity-60'}"><td class="${C.td} font-semibold">${p.nombre}</td><td class="${C.td} text-slate-600">${p.cat||'<span class="text-amber-700">Sin categoría</span>'}</td><td class="${C.td} tabular-nums">${p.costo?money(p.costo):'—'}</td><td class="${C.td} tabular-nums">${p.margen!=null?p.margen+' %':'—'}</td><td class="${C.td} font-bold tabular-nums">${p.precio!=null?money(p.precio):'<span class="text-amber-700 font-semibold">Sin precio</span>'}</td><td class="${C.td} tabular-nums ${s<p.min&&p.activo?'text-red-600 font-bold':''}">${s}${s<p.min&&p.activo?' <i class="fa-solid fa-arrow-down text-[10px]" title="Bajo el mínimo"></i>':''}</td><td class="${C.td} text-slate-600">${p.gar} días</td><td class="${C.td}">${prodEstado(p)}</td><td class="${C.td}"><div class="flex gap-1.5 justify-end"><button class="${C.btnS}" onclick="prodForm('${p.id}')"><i class="fa-solid fa-pen"></i>Editar</button>${p.mov?`<button class="${C.btnS}" onclick="P('${p.id}').activo=!P('${p.id}').activo;log('Productos','${p.activo?'Desactivó':'Reactivó'} ${esc(p.nombre)}');render();toast('Estado del producto actualizado','info')">${p.activo?'Desactivar':'Reactivar'}</button>`:`<button class="${C.btnS} !text-red-600" onclick="delProd('${p.id}')" title="Nunca tuvo movimientos"><i class="fa-solid fa-trash"></i>Eliminar</button>`}</div></td></tr>`;}),'No encontramos productos con ese nombre');
}
function updSug(id){ const p=P(id); const m=val('pc-m-'+id); $('pc-s-'+id).textContent=money(sugerido(p.costo,m)); }
function completar(id){
  const p=P(id), cat=val('pc-cat-'+id), m=val('pc-m-'+id), pr=Number(val('pc-p-'+id));
  if(!cat) return toast('Elige una categoría para el producto','err');
  if(!pr||pr<=0) return toast('Define un precio de venta mayor a $0','err');
  Object.assign(p,{cat,margen:Number(m),precio:pr});
  S.historialPrecios.unshift({fecha:HOY,usuario:fullName(me()),producto:p.nombre,campo:'Precio',antes:null,despues:pr});
  log('Precios',`Completó ${p.nombre}: precio ${money(pr)}`);
  render(); toast(`${p.nombre} ya está disponible para la venta`);
  if(pr<p.costo) toast('Atención: el precio está por debajo del costo','warn');
}
function delProd(id){ const p=P(id); openModal('Eliminar producto',`<p class="text-sm">¿Eliminar <b>${p.nombre}</b>? Este producto nunca tuvo movimientos, por eso puede eliminarse definitivamente.</p>`,`<button class="${C.btn2}" onclick="closeModal()">Cancelar</button><button class="${C.btnD}" onclick="S.productos=S.productos.filter(x=>x.id!=='${id}');log('Productos','Eliminó ${esc(p.nombre)} (sin movimientos)');closeModal();render();toast('Producto eliminado','warn')">Eliminar</button>`); }
function prodForm(id){
  const p=id?P(id):null; const m=p?.margen??'';
  openModal(p?'Editar producto':'Nuevo producto',`<div class="space-y-4">
    ${field('Nombre del producto',`<input id="pf-nom" class="${C.inp}" value="${p?esc(p.nombre):''}" placeholder="Ej. Funda iPhone 15 azul" oninput="checkName(this.value,'${id||''}')">`,'Incluye la variante (color, modelo) en el nombre si quieres controlarla por separado.')}
    <div id="pf-name-msg">${p?`<p class="text-xs text-slate-500"><i class="fa-solid fa-circle-info mr-1"></i>Si cambias el nombre, las próximas cargas del proveedor deberán usar el nombre nuevo.</p>`:''}</div>
    <div class="grid sm:grid-cols-2 gap-4">
      ${field('Categoría',`<select id="pf-cat" class="${C.inp}" onchange="const c=S.categorias.find(x=>x.n===this.value);if(c&&!$('pf-m').value){$('pf-m').value=c.m;pfSug()}"><option value="">Sin categoría</option>${S.categorias.map(c=>`<option ${p?.cat===c.n?'selected':''}>${c.n}</option>`).join('')}</select>`)}
      ${field('Costo promedio',`<input class="${C.inp}" value="${p?.costo?money(p.costo):'Se define con la primera carga'}" disabled>`,'Se calcula con las entradas de mercancía.')}
      ${field('Margen %',`<input id="pf-m" type="number" class="${C.inp}" value="${m}" oninput="pfSug()" placeholder="Ej. 120">`)}
      ${field('Precio final de venta',`<input id="pf-p" type="number" class="${C.inp}" value="${p?.precio??''}" placeholder="Vacío = pendiente">`,`Precio sugerido: <b id="pf-s">${money(sugerido(p?.costo,m))}</b> <button type="button" class="text-brand font-semibold" onclick="$('pf-p').value=sugerido(${p?.costo||0},val('pf-m'))||''">Usar</button>`)}
      ${field('Stock mínimo',`<input id="pf-min" type="number" min="0" class="${C.inp}" value="${p?.min??5}">`)}
      ${field('Garantía (días)',`<input id="pf-gar" type="number" min="0" class="${C.inp}" value="${p?.gar??30}">`,'Aplica igual para cambios y garantías. Puede ser 0.')}
    </div>
    <p class="text-xs text-slate-500 rounded-lg bg-soft p-3"><i class="fa-solid fa-circle-info mr-1 text-brand"></i>Sin precio, el producto queda <b>pendiente de completar</b>: no se vende ni aparece en el catálogo del Encargado.</p>
    <div id="pf-err"></div></div>`,
    `<button class="${C.btn2}" onclick="closeModal()">Cancelar</button><button id="pf-save" class="${C.btn}" onclick="saveProd('${id||''}')"><i class="fa-solid fa-floppy-disk"></i>Guardar</button>`,'max-w-2xl');
  window._pfCost=p?.costo||0;
}
function pfSug(){ $('pf-s').textContent=money(sugerido(window._pfCost,val('pf-m'))); }
function checkName(n,id){
  const d=findByName(n,id), box=$('pf-name-msg'); $('pf-save').disabled=!!d;
  if(!n.trim()){ box.innerHTML=''; return; }
  box.innerHTML=d?`<div class="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 px-3 py-2 text-sm text-red-700"><i class="fa-solid fa-circle-xmark mt-0.5"></i><span>Ya existe <b>«${esc(d.nombre)}»</b>. Al comparar se ignoran mayúsculas, tildes y espacios de más.</span></div>`
    :`<p class="text-xs text-emerald-700"><i class="fa-solid fa-circle-check mr-1"></i>Nombre disponible · se guardará como «${esc(n.trim().replace(/\s+/g,' '))}»</p>${id&&norm(n)!==norm(P(id).nombre)?`<p class="mt-2 text-xs rounded-lg bg-amber-50 border border-amber-200 p-2 text-amber-900"><i class="fa-solid fa-triangle-exclamation mr-1"></i>Las próximas cargas del proveedor deberán usar el nombre nuevo; de lo contrario aparecerán como producto nuevo.</p>`:''}`;
}
function saveProd(id){
  const n=val('pf-nom').replace(/\s+/g,' '); if(!n){ $('pf-err').innerHTML=errBox('Escribe el nombre del producto.'); return; }
  if(findByName(n,id)){ $('pf-err').innerHTML=errBox('Ya existe un producto con ese nombre.'); return; }
  const pr=val('pf-p')===''?null:Number(val('pf-p')), mg=val('pf-m')===''?null:Number(val('pf-m'));
  let p=id?P(id):null;
  if(p&&pr!==p.precio) S.historialPrecios.unshift({fecha:HOY,usuario:fullName(me()),producto:n,campo:'Precio',antes:p.precio,despues:pr??'Sin precio'});
  if(p&&mg!==p.margen) S.historialPrecios.unshift({fecha:HOY,usuario:fullName(me()),producto:n,campo:'Margen',antes:p.margen!=null?p.margen+' %':'—',despues:mg!=null?mg+' %':'—'});
  if(!p){ p={id:'P'+Date.now(),costo:0,stock:Object.fromEntries(S.locales.map(l=>[l.id,0])),activo:true,mov:false}; S.productos.push(p); }
  Object.assign(p,{nombre:n,cat:val('pf-cat'),margen:mg,precio:pr,min:Number(val('pf-min')||0),gar:Number(val('pf-gar')||0)});
  log('Productos',`${id?'Editó':'Creó'} ${n}${pr==null?' (pendiente)':''}`); closeModal(); render();
  toast(pr==null?`${n} guardado como pendiente de completar`:'Producto guardado', pr==null?'warn':'ok');
}

/* ============ CATÁLOGO DEL ENCARGADO ============ */
V.catalogo = () => `${pageHead('Catálogo','Productos disponibles para la venta en tu local.')}
  <div class="mb-4 flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600"><i class="fa-solid fa-eye-slash text-slate-400 mt-0.5"></i><p>Solo ves nombre y precio de venta. Las cantidades, costos y márgenes los maneja el Dueño.</p></div>
  <div class="relative mb-4"><i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i><input class="${C.inp} pl-10 py-3" placeholder="Buscar producto…" value="${esc(S.ui.cq||'')}" oninput="S.ui.cq=this.value;refresh('cat-list',catList())"></div>
  <div id="cat-list">${catList()}</div>`;
function catList(){
  const q=norm(S.ui.cq); const list=S.productos.filter(p=>vendible(p)&&(!q||norm(p.nombre).includes(q)));
  return list.length?`<div class="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">${list.map(p=>`<div class="${C.card} p-4 flex items-center justify-between gap-3"><div class="min-w-0"><p class="font-semibold truncate">${p.nombre}</p><p class="text-xs text-slate-500">${p.cat} · Garantía ${p.gar} días</p></div><p class="text-lg font-extrabold text-brand tabular-nums whitespace-nowrap">${money(p.precio)}</p></div>`).join('')}</div>`:`<div class="${C.card} p-10 text-center text-slate-500">No encontramos productos con ese nombre.</div>`;
}

/* ============ RF-4 CARGAS E INVENTARIO ============ */
const proveedores = () => [...new Set(S.cargas.map(c=>c.proveedor))];
function cg(){ if(!S.ui.carga) S.ui.carga={modo:'manual',prov:'',doc:'',fecha:HOY,local:S.local!=='all'?S.local:'L1',lineas:[{d:'',c:'',u:'',cat:''},{d:'',c:'',u:'',cat:''}],file:'',preview:null,ack:false}; return S.ui.carga; }
V.inventario = () => {
  const t=S.ui.invTab||'stock';
  let body = t==='stock'?invStock():t==='nueva'?invNueva():invHistorial();
  return `${pageHead('Cargas e inventario','El stock nunca se escribe a mano: se calcula con entradas y salidas.',`<button class="${C.btn2}" onclick="S.ui.carga=null;cg().prov='Inventario inicial';cg().doc='INICIAL-'+cg().local;go('inventario',{invTab:'nueva'})"><i class="fa-solid fa-flag-checkered"></i>Inventario inicial</button><button class="${C.btn}" onclick="go('inventario',{invTab:'nueva'})"><i class="fa-solid fa-truck-ramp-box"></i>Nueva carga</button>`)}
  ${tabs('invTab',[['stock','Inventario por local'],['nueva','Registrar carga'],['historial','Historial de cargas',S.cargas.length]],t)}${body}`;
};
function invStock(){
  const locs=S.locales.filter(l=>l.activo&&(S.local==='all'||S.local===l.id));
  const list=S.productos.filter(p=>p.activo&&(!S.ui.iq||norm(p.nombre).includes(norm(S.ui.iq))));
  return `<div class="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">${locs.map((l,i)=>kpi('fa-warehouse',l.nombre,money(valorInv(l.id)),`${S.productos.filter(p=>p.activo).reduce((a,p)=>a+p.stock[l.id],0)} unidades`,i?'cyan':'brand')).join('')}${kpi('fa-sack-dollar','Valor total',money(valorInv(S.local)),'a costo promedio','violet')}${kpi('fa-arrow-trend-down','Bajo el mínimo',lowStock(S.local).length,'producto-local','amber')}</div>
  <section id="tabla-inventario" class="${C.card} overflow-hidden"><div class="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"><h2 class="font-bold">Stock por producto</h2><div class="relative sm:w-80"><i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i><input class="${C.inp} pl-10" placeholder="Buscar producto…" value="${esc(S.ui.iq||'')}" onchange="S.ui.iq=this.value;render()"></div></div>
  ${table(['Producto',...locs.map(l=>l.nombre),'Mínimo','Costo prom.','Valor','Estado',''],list.map(p=>{const low=locs.some(l=>p.stock[l.id]<p.min);const tot=locs.reduce((a,l)=>a+p.stock[l.id],0);return `<tr class="${C.tr}"><td class="${C.td} font-semibold">${p.nombre}${p.precio==null?' <span class="ml-1 text-[11px] text-amber-700 font-semibold">(pendiente)</span>':''}</td>${locs.map(l=>`<td class="${C.td} tabular-nums ${p.stock[l.id]<p.min?'text-red-600 font-bold':''}">${p.stock[l.id]}</td>`).join('')}<td class="${C.td} tabular-nums text-slate-500">${p.min}</td><td class="${C.td} tabular-nums">${money(p.costo)}</td><td class="${C.td} tabular-nums font-semibold">${money(tot*p.costo)}</td><td class="${C.td}">${low?badge('warn','Bajo mínimo'):badge('ok','Suficiente')}</td><td class="${C.td} text-right"><button class="${C.btnS}" onclick="kardex('${p.id}')"><i class="fa-solid fa-list-ul"></i>Kardex</button></td></tr>`;}))}</section>`;
}
function kardex(pid){
  const p=P(pid), mv=[];
  S.cargas.forEach(c=>c.lineas.filter(l=>l.pid===pid).forEach(l=>{mv.push({f:c.fechaReg,t:'Entrada',ref:`${c.proveedor} ${c.doc||'(sin número)'}`,loc:c.local,q:l.cant,u:l.costo});if(c.estado==='Anulada')mv.push({f:c.fechaReg,t:'Anulación de carga',ref:c.motivo,loc:c.local,q:-l.cant,u:l.costo});}));
  S.ventas.forEach(v=>v.items.filter(i=>i.pid===pid).forEach(i=>{mv.push({f:v.fecha,t:'Venta',ref:'#'+v.num,loc:v.local,q:-i.cant,u:i.costo});if(v.estado==='Anulada')mv.push({f:v.fecha,t:'Anulación de venta',ref:'#'+v.num,loc:v.local,q:i.cant,u:i.costo});}));
  S.danados.filter(d=>d.producto===p.nombre).forEach(d=>mv.push({f:d.fecha,t:'Dañado',ref:d.vendedor,loc:d.local,q:-d.cant,u:d.costo}));
  mv.sort((a,b)=>b.f.localeCompare(a.f));
  openModal(`Kardex · ${p.nombre}`,`<p class="text-sm text-slate-500 mb-4">Stock actual: ${S.locales.map(l=>`<b>${l.nombre}</b> ${p.stock[l.id]}`).join(' · ')} · Costo promedio ${money(p.costo)}</p>${table(['Fecha','Movimiento','Referencia','Local','Cantidad','Costo unit.'],mv.map(m=>`<tr class="${C.tr}"><td class="${C.td}">${fmtD(m.f)}</td><td class="${C.td} font-semibold">${m.t}</td><td class="${C.td} text-slate-600">${m.ref}</td><td class="${C.td}">${L(m.loc).nombre}</td><td class="${C.td} tabular-nums font-bold ${m.q<0?'text-red-600':'text-emerald-700'}">${m.q>0?'+':''}${m.q}</td><td class="${C.td} tabular-nums">${money(m.u)}</td></tr>`),'Sin movimientos registrados')}`,'', 'max-w-4xl');
}
function invNueva(){
  const c=cg(), pv=c.preview;
  const head=`<section id="carga-encabezado" class="${C.card} p-5 mb-4"><div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4"><div><h2 class="font-bold">Datos del documento del proveedor</h2><p class="text-xs text-slate-500">La carga se identifica por proveedor + número de documento.</p></div>
    <div class="flex rounded-lg bg-soft p-1">${[['manual','fa-keyboard','Manual'],['csv','fa-file-csv','Archivo CSV']].map(([m,i,l])=>`<button onclick="cg().modo='${m}';render()" class="rounded-md px-3 py-1.5 text-sm font-semibold ${c.modo===m?'bg-white shadow text-brand':'text-slate-600'}"><i class="fa-solid ${i} mr-1.5"></i>${l}</button>`).join('')}</div></div>
    <div class="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
      ${field('Proveedor',`<input class="${C.inp}" list="dl-prov" value="${esc(c.prov)}" oninput="cg().prov=this.value;cg().preview=null" placeholder="Ej. GREEN TECH"><datalist id="dl-prov">${proveedores().map(p=>`<option value="${esc(p)}">`).join('')}</datalist>`,'Si no existe, se crea al guardar.')}
      ${field('Número de documento',`<input class="${C.inp}" value="${esc(c.doc)}" oninput="cg().doc=this.value;cg().preview=null" placeholder="Ej. REM-2318 (opcional)">`,'Sin número: se compara proveedor + fecha + total.')}
      ${field('Fecha del documento',`<input type="date" class="${C.inp}" value="${c.fecha}" onchange="cg().fecha=this.value;cg().preview=null">`,'Solo referencia. El stock cuenta desde hoy.')}
      ${field('Local de destino',`<select class="${C.inp}" onchange="cg().local=this.value">${S.locales.filter(l=>l.activo).map(l=>`<option value="${l.id}" ${c.local===l.id?'selected':''}>${l.nombre}</option>`).join('')}</select>`)}
    </div></section>`;
  const csv=`<section id="carga-csv" class="${C.card} p-5 mb-4"><div class="grid lg:grid-cols-2 gap-5">
    <label class="flex flex-col items-center justify-center text-center rounded-2xl border-2 border-dashed border-brand/30 bg-brand-light/40 p-8 cursor-pointer hover:border-brand transition"><i class="fa-solid fa-cloud-arrow-up text-3xl text-brand"></i><span class="mt-3 font-bold">${c.file?esc(c.file):'Selecciona un archivo CSV'}</span><span class="text-xs text-slate-500 mt-1">${c.file?'Archivo cargado · haz clic para cambiarlo':'Columnas: proveedor, numero_documento, fecha_documento, descripcion, cantidad, costo_unitario, categoria (opcional)'}</span><input type="file" accept=".csv,text/csv" class="hidden" onchange="readCSV(this)"></label>
    <div><p class="text-sm font-semibold mb-2">¿No tienes un archivo a mano? Prueba un ejemplo:</p><div class="grid gap-2">
      ${[['ok','fa-circle-check text-emerald-600','Remisión válida','GREEN TECH REM-2318 · 6 filas, 2 productos nuevos'],['err','fa-circle-xmark text-red-600','Archivo con errores','Cantidad 0, costo inválido, descripción vacía y repetida'],['dup','fa-ban text-red-600','Documento ya registrado','GREEN TECH REM-2291 (se bloquea)'],['nonum','fa-triangle-exclamation text-amber-600','Documento sin número','Coincide proveedor, fecha y total (advertencia)']].map(([k,i,l,d])=>`<button onclick="sampleCSV('${k}')" class="flex items-start gap-3 rounded-xl border border-slate-200 p-3 text-left hover:border-brand transition"><i class="fa-solid ${i} mt-0.5"></i><span><span class="block text-sm font-semibold">${l}</span><span class="block text-xs text-slate-500">${d}</span></span></button>`).join('')}
      <button onclick="downloadTpl()" class="${C.btnS} justify-self-start mt-1"><i class="fa-solid fa-download"></i>Descargar plantilla CSV</button></div></div>
  </div></section>`;
  const manual=`<section id="carga-manual" class="${C.card} overflow-hidden mb-4"><div class="px-5 py-4 border-b border-slate-200 flex items-center justify-between"><div><h2 class="font-bold">Productos del documento</h2><p class="text-xs text-slate-500">El nombre se compara exacto (ignora mayúsculas, tildes y espacios de más).</p></div><button class="${C.btnS}" onclick="cg().lineas.push({d:'',c:'',u:'',cat:''});render()"><i class="fa-solid fa-plus"></i>Agregar línea</button></div>
    <datalist id="dl-prod">${S.productos.filter(p=>p.activo).map(p=>`<option value="${esc(p.nombre)}">`).join('')}</datalist>
    <div class="divide-y divide-slate-100">${c.lineas.map((l,i)=>`<div class="grid grid-cols-12 gap-3 px-5 py-3 items-end"><div class="col-span-12 md:col-span-5">${field(i?'':'Descripción / producto',`<input class="${C.inp}" list="dl-prod" value="${esc(l.d)}" oninput="cg().lineas[${i}].d=this.value;cg().preview=null" placeholder="Nombre del producto">`)}</div><div class="col-span-4 md:col-span-2">${field(i?'':'Cantidad',`<input type="number" min="1" class="${C.inp}" value="${esc(l.c)}" oninput="cg().lineas[${i}].c=this.value;cg().preview=null">`)}</div><div class="col-span-5 md:col-span-2">${field(i?'':'Costo unitario',`<input type="number" min="1" class="${C.inp}" value="${esc(l.u)}" oninput="cg().lineas[${i}].u=this.value;cg().preview=null">`)}</div><div class="col-span-3 md:col-span-2">${field(i?'':'Categoría',`<select class="${C.inp}" onchange="cg().lineas[${i}].cat=this.value"><option value="">—</option>${S.categorias.map(x=>`<option ${l.cat===x.n?'selected':''}>${x.n}</option>`).join('')}</select>`)}</div><div class="col-span-12 md:col-span-1 flex md:justify-end"><button class="w-10 h-10 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600" onclick="cg().lineas.splice(${i},1);cg().preview=null;render()" aria-label="Quitar línea"><i class="fa-solid fa-trash"></i></button></div></div>`).join('')}</div></section>`;
  return `${head}${c.modo==='csv'?csv:manual}
  <div class="flex flex-col sm:flex-row justify-end gap-2 mb-6"><button class="${C.btn2}" onclick="S.ui.carga=null;render()">Limpiar</button><button class="${C.btn}" onclick="validateCarga()"><i class="fa-solid fa-magnifying-glass-chart"></i>Validar y ver vista previa</button></div>
  ${pv?previewHtml(c,pv):''}`;
}
function previewHtml(c,pv){
  const ok=pv.rows.filter(r=>!r.err), ex=ok.filter(r=>r.p), nu=ok.filter(r=>!r.p), er=pv.rows.filter(r=>r.err);
  const blocked=!!pv.dup||er.length>0||!ok.length||(pv.warn&&!c.ack);
  const chip=(l,v,cl)=>`<div class="rounded-xl ${cl} p-3"><p class="text-[11px] font-bold uppercase tracking-wide opacity-80">${l}</p><p class="text-xl font-extrabold mt-0.5 tabular-nums">${v}</p></div>`;
  return `<section id="carga-preview" class="${C.card} overflow-hidden ring-2 ring-violet/30">
    <div class="px-5 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2"><div><h2 class="font-bold">Vista previa antes de confirmar</h2><p class="text-xs text-slate-500">${esc(c.prov)} · ${c.doc?esc(c.doc):'Sin número'} · ${fmtD(c.fecha)} · Destino: ${L(c.local).nombre}</p></div>${badge('vio','Aún no se ha guardado nada','fa-eye')}</div>
    <div class="p-5 grid grid-cols-2 md:grid-cols-5 gap-3">${chip('Filas válidas',ok.length,'bg-emerald-50 text-emerald-800')}${chip('Existentes',ex.length,'bg-brand-light text-brand-dark')}${chip('Nuevos pendientes',nu.length,'bg-amber-50 text-amber-900')}${chip('Con error',er.length,'bg-red-50 text-red-700')}${chip('Total',money(pv.total),'bg-ink text-white')}</div>
    <div class="px-5 space-y-3">
      ${pv.dup?`<div class="flex items-start gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800"><i class="fa-solid fa-ban mt-0.5"></i><div><p class="font-bold">Documento ya registrado — carga bloqueada</p><p class="mt-0.5">${esc(pv.dup.proveedor)} ${esc(pv.dup.doc)} se registró el ${fmtD(pv.dup.fechaReg)} en ${L(pv.dup.local).nombre}. Para repetirla, primero anula la carga anterior.</p><button class="mt-2 font-semibold underline" onclick="go('inventario',{invTab:'historial'})">Ir al historial de cargas</button></div></div>`:''}
      ${pv.warn?`<div class="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900"><p class="font-bold"><i class="fa-solid fa-triangle-exclamation mr-2"></i>Posible duplicado</p><p class="mt-0.5">Ya existe una carga sin número de ${esc(pv.warn.proveedor)} con la misma fecha (${fmtD(pv.warn.fechaDoc)}) y el mismo total (${money(pv.warn.total)}).</p><label class="flex items-center gap-2 mt-2 font-semibold"><input type="checkbox" class="w-4 h-4 accent-brand" ${c.ack?'checked':''} onchange="cg().ack=this.checked;render()">Revisé el documento y no es un duplicado</label></div>`:''}
      ${er.length?`<div class="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"><i class="fa-solid fa-circle-xmark mt-0.5"></i><div><p class="font-bold">${er.length} fila(s) con error</p><p>La carga se guarda completa o no se guarda. Corrige las filas y vuelve a validar.</p>${c.modo==='csv'?`<button class="mt-2 font-semibold underline" onclick="cg().modo='manual';render()">Corregir las líneas aquí</button>`:''}</div></div>`:''}
      ${nu.length?`<div class="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-sm text-amber-900"><i class="fa-solid fa-circle-info mt-0.5"></i><p>Los nombres que no coinciden exactamente con un producto existente se crearán como <b>pendientes de completar</b>. Si es un error de escritura, corrige el nombre en la tabla.</p></div>`:''}
    </div>
    <div class="mt-4">${table(['Fila','Descripción','Cant.','Costo unit.','Subtotal','Resultado'],pv.rows.map(r=>`<tr class="${C.tr} ${r.err?'bg-red-50/50':''}"><td class="${C.td} text-slate-500">${r.i+1}</td><td class="${C.td}">${!r.err&&!r.p?`<input class="${C.inp} py-1.5 min-w-[220px]" list="dl-prod2" value="${esc(r.d)}" onchange="cg().lineas[${r.i}].d=this.value;validateCarga()">`:`<span class="font-semibold">${esc(r.d)||'<span class="text-slate-400 italic">(vacía)</span>'}</span>${r.p&&norm(r.d)===norm(r.p.nombre)&&r.d!==r.p.nombre?`<span class="block text-xs text-slate-500">Coincide con «${esc(r.p.nombre)}»</span>`:''}`}</td><td class="${C.td} tabular-nums">${esc(r.raw.c)}</td><td class="${C.td} tabular-nums">${Number.isFinite(r.u)&&r.u>0?money(r.u):esc(r.raw.u)}</td><td class="${C.td} tabular-nums font-semibold">${r.err?'—':money(r.c*r.u)}</td><td class="${C.td}">${r.err?badge('err',r.err):r.p?badge('info','Producto existente','fa-link'):badge('warn','Nuevo · pendiente','fa-hourglass-half')}</td></tr>`))}<datalist id="dl-prod2">${S.productos.map(p=>`<option value="${esc(p.nombre)}">`).join('')}</datalist></div>
    <div class="px-5 py-4 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-soft"><p class="text-sm"><span class="text-slate-500">Total del documento:</span> <b class="text-lg">${money(pv.total)}</b></p><button class="${C.btn}" ${blocked?'disabled':''} onclick="confirmCarga()"><i class="fa-solid fa-check-double"></i>Confirmar carga</button></div>
  </section>`;
}
function validateCarga(){
  const c=cg();
  if(!c.prov.trim()) return toast('Escribe el nombre del proveedor','err');
  if(!c.fecha) return toast('Indica la fecha del documento','err');
  const seen={};
  const rows=c.lineas.map((l,i)=>({l,i})).filter(({l})=>String(l.d).trim()||l.c!==''||l.u!=='').map(({l,i})=>{
    const r={i,d:String(l.d||'').trim().replace(/\s+/g,' '),c:Number(l.c),u:Number(l.u),cat:l.cat||'',raw:l}, k=norm(r.d);
    if(!r.d) r.err='Descripción vacía';
    else if(!Number.isInteger(r.c)||r.c<=0) r.err='Cantidad debe ser mayor a 0';
    else if(!Number.isFinite(r.u)||r.u<=0) r.err='Costo unitario inválido';
    else if(seen[k]) r.err=`Repetida en el archivo (fila ${seen[k]})`;
    if(k&&!seen[k]) seen[k]=i+1;
    if(!r.err) r.p=findByName(r.d);
    return r;
  });
  if(!rows.length) return toast('Agrega al menos una línea con producto, cantidad y costo','err');
  const total=rows.filter(r=>!r.err).reduce((a,r)=>a+r.c*r.u,0);
  let dup=null,warn=null;
  if(c.doc.trim()) dup=S.cargas.find(x=>x.estado==='Activa'&&norm(x.proveedor)===norm(c.prov)&&norm(x.doc)===norm(c.doc))||null;
  else warn=S.cargas.find(x=>x.estado==='Activa'&&!x.doc&&norm(x.proveedor)===norm(c.prov)&&x.fechaDoc===c.fecha&&x.total===total)||null;
  c.preview={rows,total,dup,warn}; c.ack=false; render();
  setTimeout(()=>$('carga-preview')?.scrollIntoView({behavior:'smooth',block:'start'}),50);
}
function confirmCarga(){
  const c=cg(), pv=c.preview, lineas=[]; let nuevos=0;
  pv.rows.forEach(r=>{ let p=r.p;
    if(!p){ nuevos++; p={id:'P'+Date.now()+r.i,nombre:r.d,cat:S.categorias.some(x=>x.n===r.cat)?r.cat:'',costo:0,margen:null,precio:null,min:2,gar:30,stock:Object.fromEntries(S.locales.map(l=>[l.id,0])),activo:true,mov:true}; S.productos.push(p); }
    const st=stockOf(p,'all'); p.costo=Math.round((st*p.costo+r.c*r.u)/(st+r.c)); p.stock[c.local]=(p.stock[c.local]||0)+r.c; p.mov=true;
    lineas.push({pid:p.id,cant:r.c,costo:r.u}); });
  S.cargas.unshift({id:'C'+Date.now(),proveedor:c.prov.trim(),doc:c.doc.trim(),fechaDoc:c.fecha,fechaReg:HOY,local:c.local,estado:'Activa',lineas,total:pv.total,motivo:''});
  log('Mercancía',`Carga ${c.prov.trim()} ${c.doc.trim()||'(sin número)'}: ${lineas.length} líneas por ${money(pv.total)}`,L(c.local).nombre);
  S.ui.carga=null; S.ui.invTab='historial'; render();
  toast(`Carga registrada en ${L(c.local).nombre}. Stock y costo promedio recalculados.`);
  if(nuevos) setTimeout(()=>toast(`${nuevos} producto(s) nuevo(s) quedaron pendientes de completar`,'warn'),300);
}
const SAMPLES = {
  ok:`proveedor,numero_documento,fecha_documento,descripcion,cantidad,costo_unitario,categoria\nGREEN TECH,REM-2318,${addDays(HOY,-1)},Funda iPhone 14 negra,30,4300,Fundas\nGREEN TECH,REM-2318,${addDays(HOY,-1)},vidrio templado IPHONE 13 ,25,2400,Protectores\nGREEN TECH,REM-2318,${addDays(HOY,-1)},Cargador rápido 20W USB-C,10,17500,Cargadores\nGREEN TECH,REM-2318,${addDays(HOY,-1)},Audifonos Bluetooth TWS Pro,4,31000,Audio\nGREEN TECH,REM-2318,${addDays(HOY,-1)},Funda Xiaomi Redmi Note 13 negra,20,3900,Fundas\nGREEN TECH,REM-2318,${addDays(HOY,-1)},Cable USB-C a USB-C 2 m,15,7000,Cables`,
  err:`proveedor,numero_documento,fecha_documento,descripcion,cantidad,costo_unitario,categoria\nMovil Plus,FV-10511,${addDays(HOY,-2)},Funda iPhone 14 negra,0,4300,Fundas\nMovil Plus,FV-10511,${addDays(HOY,-2)},Vidrio templado Samsung A14,10,abc,Protectores\nMovil Plus,FV-10511,${addDays(HOY,-2)},,5,3000,\nMovil Plus,FV-10511,${addDays(HOY,-2)},Cable micro USB 1 m,12,2900,Cables\nMovil Plus,FV-10511,${addDays(HOY,-2)},cable micro usb 1 m,6,2900,Cables`,
  dup:`proveedor,numero_documento,fecha_documento,descripcion,cantidad,costo_unitario,categoria\nGreen Tech,REM-2291,${addDays(HOY,-4)},Diadema gamer RGB,6,41000,Audio\nGreen Tech,REM-2291,${addDays(HOY,-4)},Anillo soporte metálico dorado,25,2800,Accesorios`,
  nonum:`proveedor,numero_documento,fecha_documento,descripcion,cantidad,costo_unitario,categoria\nAccesorios del Norte,,${addDays(HOY,-25)},Soporte magnético para carro,6,9000,Accesorios\nAccesorios del Norte,,${addDays(HOY,-25)},Cable micro USB 1 m,20,3000,Cables`,
};
const SAMPLE_NAMES={ok:'remision_greentech_REM-2318.csv',err:'factura_movilplus_FV-10511.csv',dup:'remision_greentech_REM-2291.csv',nonum:'accesorios_norte_sin_numero.csv'};
function sampleCSV(k){ parseCSV(SAMPLES[k],SAMPLE_NAMES[k]); }
function readCSV(inp){ const f=inp.files[0]; if(!f) return; const r=new FileReader(); r.onload=()=>parseCSV(String(r.result),f.name); r.readAsText(f); }
function parseCSV(text,name){
  const lines=text.replace(/\r/g,'').split('\n').filter(l=>l.trim()); if(lines.length<2) return toast('El archivo no tiene filas de datos','err');
  const h=lines[0].split(',').map(x=>norm(x));
  const need=['proveedor','numero_documento','fecha_documento','descripcion','cantidad','costo_unitario'];
  const miss=need.filter(n=>!h.includes(n)); if(miss.length) return toast('Faltan columnas obligatorias: '+miss.join(', '),'err');
  const ix=k=>h.indexOf(k), rows=lines.slice(1).map(l=>l.split(','));
  const c=cg(); c.file=name; c.prov=(rows[0][ix('proveedor')]||'').trim(); c.doc=(rows[0][ix('numero_documento')]||'').trim(); c.fecha=(rows[0][ix('fecha_documento')]||HOY).trim();
  c.lineas=rows.map(r=>({d:r[ix('descripcion')]||'',c:(r[ix('cantidad')]||'').trim(),u:(r[ix('costo_unitario')]||'').trim(),cat:ix('categoria')>=0?(r[ix('categoria')]||'').trim():''}));
  toast(`Archivo «${name}» leído: ${rows.length} filas`,'info'); validateCarga();
}
function downloadTpl(){
  const csv='proveedor,numero_documento,fecha_documento,descripcion,cantidad,costo_unitario,categoria\nProvX,REM-001,2026-11-26,Funda iPhone 14 negra,50,4500,Fundas\n';
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'})); a.download='plantilla_carga_mycell.csv'; a.click(); toast('Plantilla descargada','info');
}
function invHistorial(){
  return `<section id="tabla-cargas" class="${C.card} overflow-hidden">${table(['Registro','Proveedor','Documento','Fecha doc.','Local','Líneas','Total','Estado',''],S.cargas.filter(c=>S.local==='all'||c.local===S.local).map(c=>`<tr class="${C.tr}"><td class="${C.td}">${fmtD(c.fechaReg)}</td><td class="${C.td} font-semibold">${esc(c.proveedor)}</td><td class="${C.td} font-mono">${c.doc?esc(c.doc):'<span class="font-sans text-xs text-amber-700 font-semibold">Sin número</span>'}</td><td class="${C.td}">${fmtD(c.fechaDoc)}</td><td class="${C.td}">${L(c.local).nombre}</td><td class="${C.td} tabular-nums">${c.lineas.length}</td><td class="${C.td} tabular-nums font-semibold">${money(c.total)}</td><td class="${C.td}">${c.estado==='Activa'?badge('ok','Activa'):badge('mute','Anulada','fa-ban')}</td><td class="${C.td}"><div class="flex gap-1.5 justify-end"><button class="${C.btnS}" onclick="cargaDetalle('${c.id}')"><i class="fa-solid fa-eye"></i>Detalle</button>${c.estado==='Activa'?`<button class="${C.btnS} !text-red-600" onclick="anularCarga('${c.id}')"><i class="fa-solid fa-ban"></i>Anular</button>`:''}</div></td></tr>`))}</section>`;
}
function cargaDetalle(id){
  const c=S.cargas.find(x=>x.id===id);
  openModal(`Carga ${esc(c.proveedor)} ${esc(c.doc)||'(sin número)'}`,`<div class="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4 text-sm">${[['Local',L(c.local).nombre],['Fecha documento',fmtD(c.fechaDoc)],['Fecha registro',fmtD(c.fechaReg)],['Estado',c.estado]].map(([a,b])=>`<div class="rounded-lg bg-soft p-3"><p class="text-[11px] text-slate-500 font-semibold uppercase">${a}</p><p class="font-semibold">${b}</p></div>`).join('')}</div>${c.motivo?`<p class="mb-4 rounded-lg bg-slate-100 p-3 text-sm"><b>Motivo de anulación:</b> ${esc(c.motivo)}</p>`:''}${table(['Producto','Cantidad','Costo unit.','Subtotal'],c.lineas.map(l=>`<tr class="${C.tr}"><td class="${C.td} font-semibold">${P(l.pid)?.nombre||'—'}</td><td class="${C.td} tabular-nums">${l.cant}</td><td class="${C.td} tabular-nums">${money(l.costo)}</td><td class="${C.td} tabular-nums">${money(l.cant*l.costo)}</td></tr>`))}<p class="text-right mt-3 font-bold">Total ${money(c.total)}</p>`,'','max-w-3xl');
}
function anularCarga(id){
  const c=S.cargas.find(x=>x.id===id);
  const neg=c.lineas.filter(l=>P(l.pid).stock[c.local]-l.cant<0);
  if(neg.length){ openModal('No se puede anular esta carga',`<div class="flex items-start gap-3 rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800"><i class="fa-solid fa-ban mt-0.5"></i><p>Anular <b>${esc(c.proveedor)} ${esc(c.doc)}</b> dejaría productos con stock negativo en ${L(c.local).nombre}, porque parte de esa mercancía ya salió.</p></div><div class="mt-4">${table(['Producto','Stock actual','Cantidad de la carga','Quedaría en'],neg.map(l=>{const p=P(l.pid);return `<tr class="${C.tr}"><td class="${C.td} font-semibold">${p.nombre}</td><td class="${C.td} tabular-nums">${p.stock[c.local]}</td><td class="${C.td} tabular-nums">${l.cant}</td><td class="${C.td} tabular-nums font-bold text-red-600">${p.stock[c.local]-l.cant}</td></tr>`;}))}</div>`,`<button class="${C.btn}" onclick="closeModal()">Entendido</button>`,'max-w-2xl'); return; }
  openModal('Anular carga',`<p class="text-sm mb-4">Vas a anular <b>${esc(c.proveedor)} ${esc(c.doc)||'(sin número)'}</b> por ${money(c.total)} en ${L(c.local).nombre}. Se descontará el stock y se recalculará el costo promedio. La carga queda en el historial y el documento podrá volver a cargarse.</p>${field('Motivo de la anulación',`<textarea id="an-mot" rows="3" class="${C.inp}" placeholder="Ej. Cantidades digitadas con error"></textarea>`)}<div id="an-err" class="mt-3"></div>`,
  `<button class="${C.btn2}" onclick="closeModal()">Cancelar</button><button class="${C.btnD}" onclick="doAnularCarga('${id}')"><i class="fa-solid fa-ban"></i>Anular carga</button>`);
}
function doAnularCarga(id){
  const m=val('an-mot'); if(m.length<5){ $('an-err').innerHTML=errBox('Escribe el motivo de la anulación.'); return; }
  const c=S.cargas.find(x=>x.id===id);
  c.lineas.forEach(l=>{const p=P(l.pid);const st=stockOf(p,'all');const rest=st-l.cant;p.costo=rest>0?Math.max(0,Math.round((st*p.costo-l.cant*l.costo)/rest)):p.costo;p.stock[c.local]-=l.cant;});
  c.estado='Anulada'; c.motivo=m; log('Mercancía',`Anuló la carga ${c.proveedor} ${c.doc||'(sin número)'}: ${m}`,L(c.local).nombre);
  closeModal(); render(); toast('Carga anulada. Stock y costo promedio recalculados.','warn');
}

/* ============ RF-5 VENTAS ============ */
const vendName = id => S.vendedores.find(v=>v.id===id)?.nombre || '—';
function cart(){ if(!S.ui.cart) S.ui.cart={items:[],pago:'Efectivo',vend:'',local:myLocal()!=='all'?myLocal():'L1'}; if(isEnc()) S.ui.cart.local=me().local; return S.ui.cart; }
V.ventas = () => {
  const t=S.ui.ventaTab||'nueva';
  const tb=isEnc()?[['nueva','Nueva venta'],['hoy','Ventas de hoy',ventasDe(me().local,HOY).length],['buscar','Buscar venta']]:[['nueva','Nueva venta'],['lista','Consultar ventas']];
  const tt=tb.some(x=>x[0]===t)?t:'nueva';
  const body=tt==='nueva'?ventaNueva():tt==='buscar'?ventaBuscar():tt==='hoy'?ventaHoy():ventaLista();
  return `${pageHead('Ventas',isEnc()?`Registra las ventas de ${L(me().local).nombre}. Solo ves las ventas del día.`:'Registra y consulta ventas de todos los locales.')}${tabs('ventaTab',tb,tb.some(x=>x[0]===t)?t:'nueva')}${body}`;
};
function ventaNueva(){
  const c=cart(), q=norm(S.ui.vq);
  const vends=S.vendedores.filter(v=>v.activo&&v.local===c.local);
  const total=c.items.reduce((a,i)=>a+P(i.pid).precio*i.cant,0);
  return `<div class="grid lg:grid-cols-5 gap-6">
    <section id="pos-productos" class="${C.card} lg:col-span-3 overflow-hidden">
      <div class="p-4 border-b border-slate-200"><div class="relative"><i class="fa-solid fa-magnifying-glass absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"></i><input id="pos-q" class="${C.inp} pl-10 py-3" placeholder="Buscar producto disponible para venta…" value="${esc(S.ui.vq||'')}" oninput="S.ui.vq=this.value;refresh('pos-list',posList())"></div><p class="text-[11px] text-slate-500 mt-2"><i class="fa-solid fa-circle-info mr-1"></i>Los productos pendientes de precio no aparecen.</p></div>
      <div id="pos-list" class="max-h-[560px] overflow-y-auto">${posList()}</div>
    </section>
    <section id="pos-carrito" class="${C.card} lg:col-span-2 flex flex-col">
      <div class="px-5 py-4 border-b border-slate-200 flex items-center justify-between"><h2 class="font-bold"><i class="fa-solid fa-cart-shopping mr-2 text-brand"></i>Venta en curso</h2>${c.items.length?`<button class="text-xs font-semibold text-slate-500 hover:text-red-600" onclick="cart().items=[];render()">Vaciar</button>`:''}</div>
      <div class="flex-1 divide-y divide-slate-100">${c.items.map((i,k)=>{const p=P(i.pid);return `<div class="px-5 py-3 flex items-center gap-3"><div class="flex-1 min-w-0"><p class="text-sm font-semibold truncate">${p.nombre}</p><p class="text-xs text-slate-500">${money(p.precio)} c/u · garantía ${p.gar} días</p></div><div class="flex items-center rounded-lg border border-slate-300"><button class="w-8 h-8 text-slate-600" onclick="qty(${k},-1)" aria-label="Menos">−</button><span class="w-8 text-center text-sm font-bold tabular-nums">${i.cant}</span><button class="w-8 h-8 text-slate-600" onclick="qty(${k},1)" aria-label="Más">+</button></div><p class="w-20 text-right text-sm font-bold tabular-nums">${money(p.precio*i.cant)}</p></div>`;}).join('')||'<div class="px-5 py-12 text-center text-sm text-slate-500"><i class="fa-solid fa-basket-shopping text-3xl text-slate-300"></i><p class="mt-2">Agrega productos desde la lista</p></div>'}</div>
      <div class="p-5 border-t border-slate-200 space-y-4 bg-soft/60 rounded-b-2xl">
        ${isEnc()?'':field('Local de la venta',`<select class="${C.inp}" onchange="cart().local=this.value;cart().vend='';render()">${S.locales.filter(l=>l.activo).map(l=>`<option value="${l.id}" ${c.local===l.id?'selected':''}>${l.nombre}</option>`).join('')}</select>`)}
        ${field('Vendedor (opcional)',`<select class="${C.inp}" onchange="cart().vend=this.value"><option value="">Sin vendedor</option>${vends.map(v=>`<option value="${v.id}" ${c.vend===v.id?'selected':''}>${v.nombre}</option>`).join('')}</select>`,'Solo aparecen los vendedores activos del local.')}
        <div><span class="${C.lbl}">Forma de pago</span><div class="grid grid-cols-2 gap-2">${[['Efectivo','fa-money-bill-wave'],['Transferencia','fa-building-columns']].map(([p,i])=>`<button onclick="cart().pago='${p}';render()" class="flex items-center justify-center gap-2 rounded-lg border-2 px-3 py-2.5 text-sm font-semibold ${c.pago===p?'border-brand bg-brand-light text-brand-dark':'border-slate-200 bg-white text-slate-600'}" aria-pressed="${c.pago===p}"><i class="fa-solid ${i}"></i>${p}${c.pago===p?' <i class="fa-solid fa-check text-xs"></i>':''}</button>`).join('')}</div></div>
        <div id="pos-err"></div>
        <div class="flex items-end justify-between"><span class="text-sm text-slate-500">Total a cobrar</span><span class="text-3xl font-extrabold tabular-nums">${money(total)}</span></div>
        <button class="${C.btn} w-full py-3 text-base" ${c.items.length?'':'disabled'} onclick="registrarVenta()"><i class="fa-solid fa-check"></i>Registrar venta</button>
      </div>
    </section></div>`;
}
function posList(){
  const q=norm(S.ui.vq), loc=cart().local;
  const list=S.productos.filter(p=>vendible(p)&&(!q||norm(p.nombre).includes(q)));
  return list.map(p=>`<button onclick="addCart('${p.id}')" class="w-full flex items-center gap-3 px-4 py-3 border-b border-slate-100 text-left hover:bg-brand-light/40 transition"><span class="w-10 h-10 shrink-0 rounded-lg bg-soft grid place-items-center text-slate-500"><i class="fa-solid ${p.cat==='Fundas'?'fa-mobile':p.cat==='Audio'?'fa-headphones':p.cat==='Cargadores'?'fa-plug':p.cat==='Cables'?'fa-ethernet':p.cat==='Protectores'?'fa-shield-halved':'fa-magnet'}"></i></span><span class="flex-1 min-w-0"><span class="block text-sm font-semibold truncate">${p.nombre}</span><span class="block text-xs text-slate-500">${p.cat}${isEnc()?'':` · Disponible en ${L(loc).nombre}: ${p.stock[loc]}`}</span></span><span class="text-sm font-bold text-brand tabular-nums">${money(p.precio)}</span><i class="fa-solid fa-circle-plus text-brand text-lg"></i></button>`).join('')||'<p class="p-8 text-center text-sm text-slate-500">No encontramos productos disponibles con ese nombre.</p>';
}
function addCart(pid){ const c=cart(); const i=c.items.find(x=>x.pid===pid); if(i) i.cant++; else c.items.push({pid,cant:1}); render(); setTimeout(()=>{const q=$('pos-q');if(q){q.focus();q.setSelectionRange(q.value.length,q.value.length);}},0); }
function qty(k,d){ const c=cart(); c.items[k].cant+=d; if(c.items[k].cant<=0) c.items.splice(k,1); render(); }
function registrarVenta(){
  const c=cart();
  const short=c.items.find(i=>i.cant>P(i.pid).stock[c.local]);
  if(short){ $('pos-err').innerHTML=errBox(`No hay unidades suficientes de «${P(short.pid).nombre}» para esta venta.${isEnc()?' Consulta con el Dueño.':` Disponibles: ${P(short.pid).stock[c.local]}.`}`); return; }
  const num=++S.consecutivo;
  const v=mkVenta(num,HOY,horaNow(),c.local,c.items.map(i=>[i.pid,i.cant]),c.pago,c.vend||null);
  c.items.forEach(i=>{P(i.pid).stock[c.local]-=i.cant;});
  S.ventas.unshift(v);
  v.items.forEach(i=>{ if(i.precio<i.costo) notify('dueno','fa-arrow-trend-down','err',`Venta #${num} con ${i.nombre} por debajo del costo`); const p=P(i.pid); if(p.stock[c.local]<p.min) notify('dueno','fa-box-open','warn',`Stock bajo: ${p.nombre} (${L(c.local).nombre})`); });
  log('Venta',`Venta #${num} por ${money(v.total)} (${v.pago})`,L(c.local).nombre);
  S.ui.cart=null; S.ui.vq=''; render(); recibo(v);
}
function recibo(v,readonly){
  openModal(readonly?`Venta #${v.num}`:'Venta registrada',`<div class="text-center ${readonly?'hidden':''}"><span class="mx-auto w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 grid place-items-center text-2xl"><i class="fa-solid fa-check"></i></span></div>
    <div class="mt-4 rounded-2xl border border-slate-200 overflow-hidden"><div class="bg-ink text-white px-5 py-4 flex items-center justify-between"><div><p class="text-xs text-slate-400">Recibo de venta</p><p class="text-2xl font-extrabold font-mono">#${v.num}</p></div><div class="text-right text-xs text-slate-300"><p>${L(v.local).nombre}</p><p>${fmtD(v.fecha)} · ${v.hora}</p></div></div>
    <div class="divide-y divide-slate-100">${v.items.map(i=>`<div class="px-5 py-3 flex justify-between gap-3 text-sm"><div><p class="font-semibold">${i.cant} × ${i.nombre}</p><p class="text-xs text-slate-500">Garantía hasta ${fmtD(i.vence)} (${i.gar} días)</p></div><p class="font-semibold tabular-nums">${money(i.precio*i.cant)}</p></div>`).join('')}</div>
    <div class="px-5 py-4 bg-soft flex items-center justify-between"><div class="text-xs text-slate-600"><p>Pago: <b>${v.pago}</b></p><p>Vendedor: <b>${vendName(v.vendedor)}</b></p></div><p class="text-2xl font-extrabold tabular-nums">${money(v.total)}</p></div></div>
    ${v.estado==='Anulada'?`<p class="mt-3">${badge('mute','Venta anulada','fa-ban')}</p>`:''}`,
    readonly?`<button class="${C.btn}" onclick="closeModal()">Cerrar</button>`:`<button class="${C.btn2}" onclick="closeModal()">Cerrar</button><button class="${C.btn}" onclick="closeModal();go('ventas',{ventaTab:'nueva'})"><i class="fa-solid fa-plus"></i>Nueva venta</button>`);
}
const ventaRow = (v,owner) => `<tr class="${C.tr} ${v.estado==='Anulada'?'opacity-60':''}"><td class="${C.td} font-mono font-semibold"><button class="text-brand hover:underline" onclick="recibo(S.ventas.find(x=>x.num===${v.num}),true)">#${v.num}</button></td>${owner?`<td class="${C.td} whitespace-nowrap">${fmtD(v.fecha)}</td>`:''}<td class="${C.td} text-slate-600 whitespace-nowrap">${v.hora}</td>${owner?`<td class="${C.td}">${L(v.local).nombre}</td>`:''}<td class="${C.td}">${v.items.map(i=>`${i.cant} × ${i.nombre}`).join('<br>')}</td><td class="${C.td}">${vendName(v.vendedor)}</td><td class="${C.td}">${v.pago==='Efectivo'?badge('ok','Efectivo','fa-money-bill'):badge('info','Transferencia','fa-building-columns')}</td><td class="${C.td} font-bold tabular-nums">${money(v.total)}</td>${owner?`<td class="${C.td} tabular-nums text-emerald-700">${money(v.items.reduce((a,i)=>a+(i.precio-i.costo)*i.cant,0))}</td><td class="${C.td}">${v.estado==='Activa'?badge('ok','Activa'):badge('mute','Anulada','fa-ban')}</td><td class="${C.td} text-right">${v.estado==='Activa'?`<button class="${C.btnS} !text-red-600" onclick="anularVenta(${v.num})"><i class="fa-solid fa-ban"></i>Anular</button>`:''}</td>`:''}</tr>`;
function ventaHoy(){ const vs=S.ventas.filter(v=>v.local===me().local&&v.fecha===HOY&&v.estado==='Activa'); return `<section class="${C.card} overflow-hidden"><div class="px-5 py-4 border-b border-slate-200 flex items-center justify-between"><h2 class="font-bold">Ventas de hoy · ${L(me().local).nombre}</h2><p class="font-bold">${money(vs.reduce((a,v)=>a+v.total,0))}</p></div>${table(['N.º','Hora','Productos','Vendedor','Pago','Total'],vs.map(v=>ventaRow(v,false)),'Aún no hay ventas hoy')}<p class="px-5 py-3 text-xs text-slate-500 border-t border-slate-100"><i class="fa-solid fa-lock mr-1"></i>Las ventas no se pueden editar ni borrar. Si hay un error, el Dueño la anula con un motivo.</p></section>`; }
function ventaLista(){
  const d=S.ui.vd||addDays(HOY,-7), h=S.ui.vh||HOY;
  const vs=S.ventas.filter(v=>(S.local==='all'||v.local===S.local)&&v.fecha>=d&&v.fecha<=h);
  const act=vs.filter(v=>v.estado==='Activa');
  return `<section class="${C.card} overflow-hidden"><div class="px-5 py-4 border-b border-slate-200 flex flex-col md:flex-row md:items-end gap-3"><div class="grid grid-cols-2 gap-3 flex-1 md:max-w-md">${field('Desde',`<input type="date" class="${C.inp}" value="${d}" onchange="S.ui.vd=this.value;render()">`)}${field('Hasta',`<input type="date" class="${C.inp}" value="${h}" onchange="S.ui.vh=this.value;render()">`)}</div><div class="md:ml-auto flex gap-6 text-sm"><div><p class="text-xs text-slate-500">Ventas</p><p class="font-bold">${act.length}</p></div><div><p class="text-xs text-slate-500">Total</p><p class="font-bold">${money(act.reduce((a,v)=>a+v.total,0))}</p></div><div><p class="text-xs text-slate-500">Ganancia</p><p class="font-bold text-emerald-700">${money(act.reduce((a,v)=>a+v.items.reduce((b,i)=>b+(i.precio-i.costo)*i.cant,0),0))}</p></div></div></div>
  ${table(['N.º','Fecha','Hora','Local','Productos','Vendedor','Pago','Total','Ganancia','Estado',''],vs.map(v=>ventaRow(v,true)),'No hay ventas en ese rango')}</section>`;
}
function anularVenta(num){
  const v=S.ventas.find(x=>x.num===num);
  openModal(`Anular venta #${num}`,`<p class="text-sm mb-4">Se devolverá el stock a ${L(v.local).nombre} y se ajustará la caja por ${money(v.total)}.</p>${field('Motivo',`<textarea id="av-mot" rows="3" class="${C.inp}" placeholder="Ej. Se registró el producto equivocado"></textarea>`)}<div id="av-err" class="mt-3"></div>`,
  `<button class="${C.btn2}" onclick="closeModal()">Cancelar</button><button class="${C.btnD}" onclick="doAnularVenta(${num})">Anular venta</button>`);
}
function doAnularVenta(num){
  const m=val('av-mot'); if(m.length<5){ $('av-err').innerHTML=errBox('Escribe el motivo.'); return; }
  const v=S.ventas.find(x=>x.num===num); v.estado='Anulada'; v.motivo=m; v.items.forEach(i=>P(i.pid).stock[v.local]+=i.cant);
  log('Venta',`Anuló la venta #${num}: ${m}`,L(v.local).nombre); closeModal(); render(); toast(`Venta #${num} anulada. Stock y caja ajustados.`,'warn');
}
function ventaBuscar(){
  const n=S.ui.bq; const v=n?S.ventas.find(x=>String(x.num)===String(n).replace('#','').trim()&&(!isEnc()||x.local===me().local)):null;
  return `<section class="${C.card} p-5 max-w-3xl"><h2 class="font-bold">Buscar una venta por número</h2><p class="text-xs text-slate-500 mb-4">Verás solo el producto, la fecha y si la garantía sigue vigente.</p>
    <form class="flex gap-2" onsubmit="event.preventDefault();S.ui.bq=val('bq');render()"><div class="relative flex-1"><span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">#</span><input id="bq" inputmode="numeric" class="${C.inp} pl-8 py-3 font-mono" placeholder="Número de venta" value="${esc(n||'')}"></div><button class="${C.btn}"><i class="fa-solid fa-magnifying-glass"></i>Buscar</button></form>
    <div class="flex flex-wrap gap-2 mt-3 text-xs"><span class="text-slate-500">Prueba:</span>${[1012,987,1048].map(x=>`<button class="rounded-full bg-soft px-2.5 py-1 font-mono font-semibold hover:bg-brand-light" onclick="S.ui.bq='${x}';render()">#${x}</button>`).join('')}</div>
    ${n?(v?`<div class="mt-5 rounded-xl border border-slate-200 overflow-hidden"><div class="px-4 py-3 bg-soft flex items-center justify-between"><p class="font-bold font-mono">Venta #${v.num}</p><p class="text-sm text-slate-600">Fecha de venta: <b>${fmtD(v.fecha)}</b></p></div>${v.items.map(i=>{const left=diffDays(i.vence,HOY);return `<div class="px-4 py-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2"><div><p class="font-semibold">${i.nombre}</p><p class="text-xs text-slate-500">Garantía de ${i.gar} días · vence ${fmtD(i.vence)}</p></div>${v.estado==='Anulada'?badge('mute','Venta anulada'):left>=0?badge('ok',`Garantía vigente · ${left} días`):badge('err',`Garantía vencida hace ${-left} días`)}</div>`;}).join('')}</div>`:`<div class="mt-5">${errBox(`No encontramos la venta #${esc(n)}${isEnc()?' en tu local':''}.`)}</div>`):''}
  </section>`;
}

/* ============ CAJA ============ */
V.caja = () => {
  const loc=isEnc()?me().local:(S.ui.cajaLoc||(S.local!=='all'?S.local:'L1'));
  const c=cajaDia(loc);
  const movs=[...ventasDe(loc,HOY).map(v=>({hora:v.hora,tipo:'Ingreso',concepto:`Venta #${v.num}`,pago:v.pago,monto:v.total})),...S.movCaja.filter(m=>m.local===loc&&m.fecha===HOY)];
  const cierres=S.cierres.filter(x=>isEnc()?x.local===loc:(S.local==='all'||x.local===S.local));
  return `${pageHead('Caja',`${L(loc).nombre} · Dinero en caja = ingresos − egresos`,`${isEnc()?'':`<select class="${C.inp} w-auto" onchange="S.ui.cajaLoc=this.value;render()">${S.locales.map(l=>`<option value="${l.id}" ${loc===l.id?'selected':''}>${l.nombre}</option>`).join('')}</select>`}<button class="${C.btn2}" onclick="retiroForm('${loc}')"><i class="fa-solid fa-arrow-right-from-bracket"></i>Registrar retiro</button>`)}
  <div class="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">${kpi('fa-money-bill-wave','Ventas en efectivo',money(c.ef),'')}${kpi('fa-building-columns','Transferencias',money(c.tr),'no entran a caja física','cyan')}${kpi('fa-arrow-right-from-bracket','Egresos (retiros)',money(c.egr),'','red')}${kpi('fa-cash-register','Efectivo esperado',money(c.esperado),'debe haber en caja','violet')}</div>
  <div class="grid xl:grid-cols-3 gap-6">
    <section id="caja-movimientos" class="${C.card} xl:col-span-2 overflow-hidden"><div class="px-5 py-4 border-b border-slate-200"><h2 class="font-bold">Movimientos de hoy</h2></div>${table(['Hora','Tipo','Concepto','Forma de pago','Monto'],movs.map(m=>`<tr class="${C.tr}"><td class="${C.td} text-slate-600 whitespace-nowrap">${m.hora}</td><td class="${C.td}">${m.tipo==='Ingreso'?badge('ok','Ingreso','fa-arrow-down'):badge('err','Egreso','fa-arrow-up')}</td><td class="${C.td} font-semibold">${m.concepto}</td><td class="${C.td}">${m.pago}</td><td class="${C.td} tabular-nums font-bold ${m.tipo==='Egreso'?'text-red-600':''}">${m.tipo==='Egreso'?'−':''}${money(m.monto)}</td></tr>`),'Sin movimientos hoy')}</section>
    <section id="caja-cierre" class="${C.card} p-5">
      <h2 class="font-bold">Cierre de caja del día</h2><p class="text-xs text-slate-500 mb-4">Cuenta el efectivo y regístralo al final de la jornada.</p>
      ${c.cerrado?(()=>{const x=S.cierres.find(z=>z.local===loc&&z.fecha===HOY);return `<div class="rounded-xl ${x.dif===0?'bg-emerald-50 border-emerald-200':'bg-red-50 border-red-200'} border p-4"><p class="font-bold">${x.dif===0?'<i class="fa-solid fa-circle-check text-emerald-600 mr-2"></i>Caja cuadrada':'<i class="fa-solid fa-scale-unbalanced text-red-600 mr-2"></i>Caja con diferencia'}</p><div class="mt-3 space-y-1 text-sm"><p class="flex justify-between"><span>Esperado</span><b>${money(x.esperado)}</b></p><p class="flex justify-between"><span>Contado</span><b>${money(x.contado)}</b></p><p class="flex justify-between"><span>Diferencia</span><b class="${x.dif<0?'text-red-600':x.dif>0?'text-amber-700':''}">${x.dif>0?'+':''}${money(x.dif)}</b></p></div><p class="text-xs text-slate-500 mt-3">Cerrado por ${x.usuario}</p></div>`;})()
      :`<div class="space-y-3"><div class="flex justify-between rounded-lg bg-soft px-3 py-2.5 text-sm"><span>Total esperado en efectivo</span><b class="tabular-nums">${money(c.esperado)}</b></div>${field('Total contado',`<input id="cc-cont" type="number" min="0" class="${C.inp} text-lg font-bold" placeholder="$ 0" oninput="const d=Number(this.value||0)-${c.esperado};$('cc-dif').innerHTML=this.value===''?'—':(d===0?'<span class=&quot;text-emerald-700&quot;><i class=&quot;fa-solid fa-circle-check mr-1&quot;></i>Sin diferencia</span>':'<span class=&quot;'+(d<0?'text-red-600':'text-amber-700')+'&quot;><i class=&quot;fa-solid fa-triangle-exclamation mr-1&quot;></i>'+(d<0?'Faltan ':'Sobran ')+money(Math.abs(d))+'</span>')">`)}<div class="flex justify-between text-sm"><span>Diferencia</span><b id="cc-dif">—</b></div><button class="${C.btn} w-full" onclick="cerrarCaja('${loc}',${c.esperado})"><i class="fa-solid fa-lock"></i>Registrar cierre</button></div>`}
    </section>
    ${isEnc()?'':`<section id="historial-cierres" class="${C.card} xl:col-span-3 overflow-hidden"><div class="px-5 py-4 border-b border-slate-200"><h2 class="font-bold">Historial de cierres</h2></div>${table(['Fecha','Local','Esperado','Contado','Diferencia','Cerró','Estado'],cierres.map(x=>`<tr class="${C.tr}"><td class="${C.td}">${fmtD(x.fecha)}</td><td class="${C.td}">${L(x.local).nombre}</td><td class="${C.td} tabular-nums">${money(x.esperado)}</td><td class="${C.td} tabular-nums">${money(x.contado)}</td><td class="${C.td} tabular-nums font-bold ${x.dif<0?'text-red-600':''}">${x.dif>0?'+':''}${money(x.dif)}</td><td class="${C.td}">${x.usuario}</td><td class="${C.td}">${x.dif===0?badge('ok','Cuadrada'):badge('err','Con diferencia','fa-scale-unbalanced')}</td></tr>`))}</section>`}
  </div>`;
};
function retiroForm(loc){
  openModal('Registrar retiro de dinero',`<p class="text-sm text-slate-500 mb-4">El retiro del Dueño se registra como egreso de la caja de ${L(loc).nombre}.</p><div class="space-y-4">${field('Monto',`<input id="rt-m" type="number" min="1" class="${C.inp}" placeholder="$ 0">`)}${field('Observación',`<input id="rt-o" class="${C.inp}" placeholder="Ej. Retiro para consignación">`)}</div><div id="rt-err" class="mt-3"></div>`,
  `<button class="${C.btn2}" onclick="closeModal()">Cancelar</button><button class="${C.btn}" onclick="doRetiro('${loc}')">Registrar egreso</button>`);
}
function doRetiro(loc){ const m=Number(val('rt-m')); if(!m||m<=0){ $('rt-err').innerHTML=errBox('Escribe un monto mayor a $0.'); return; } if(m>cajaDia(loc).esperado){ $('rt-err').innerHTML=errBox('El retiro supera el efectivo esperado en caja.'); return; }
  S.movCaja.push({local:loc,fecha:HOY,hora:horaNow(),tipo:'Egreso',concepto:'Retiro del Dueño'+(val('rt-o')?' · '+val('rt-o'):''),monto:m,pago:'Efectivo',usuario:fullName(me())}); log('Caja',`Retiro del Dueño por ${money(m)}`,L(loc).nombre); closeModal(); render(); toast('Egreso registrado'); }
function cerrarCaja(loc,esp){
  const v=val('cc-cont'); if(v==='') return toast('Escribe el total contado','err');
  const cont=Number(v), dif=cont-esp;
  S.cierres.unshift({local:loc,fecha:HOY,esperado:esp,contado:cont,dif,usuario:`${me().nombre} ${me().apellidos.split(' ')[0]}`});
  if(dif!==0){ notify('dueno','fa-scale-unbalanced','err',`Cierre de caja con diferencia de ${dif>0?'+':'−'}${money(Math.abs(dif))} en ${L(loc).nombre}`); notify(loc,'fa-scale-unbalanced','err',`Tu cierre de caja de hoy tiene una diferencia de ${dif>0?'+':'−'}${money(Math.abs(dif))}`); }
  log('Caja',`Cierre de caja: esperado ${money(esp)}, contado ${money(cont)}`,L(loc).nombre); render();
  toast(dif===0?'Cierre registrado. La caja cuadra.':'Cierre registrado con diferencia. Se avisó al Dueño por panel y correo.',dif===0?'ok':'warn');
}

/* ============ RF-6 CAMBIOS Y GARANTÍAS ============ */
V.cambios = () => {
  const n=S.ui.cgq; const v=n?S.ventas.find(x=>String(x.num)===String(n).replace('#','').trim()&&x.estado==='Activa'&&(!isEnc()||x.local===me().local)):null;
  const list=S.cambios.filter(c=>isEnc()?c.local===me().local:(S.local==='all'||c.local===S.local));
  return `${pageHead('Cambios y garantías','El plazo es el tiempo de garantía del producto, contado desde la fecha de venta.')}
  <div class="grid xl:grid-cols-5 gap-6">
  <section id="buscar-venta-cg" class="${C.card} p-5 xl:col-span-3">
    <h2 class="font-bold">1. Busca la venta</h2><p class="text-xs text-slate-500 mb-4">Usa el número del recibo del cliente.</p>
    <form class="flex gap-2" onsubmit="event.preventDefault();S.ui.cgq=val('cgq');render()"><div class="relative flex-1"><span class="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">#</span><input id="cgq" inputmode="numeric" class="${C.inp} pl-8 py-3 font-mono" placeholder="Número de venta" value="${esc(n||'')}"></div><button class="${C.btn}"><i class="fa-solid fa-magnifying-glass"></i>Buscar</button></form>
    <div class="flex flex-wrap gap-2 mt-3 text-xs"><span class="text-slate-500">Prueba:</span>${[1048,1012,987].map(x=>`<button class="rounded-full bg-soft px-2.5 py-1 font-mono font-semibold hover:bg-brand-light" onclick="S.ui.cgq='${x}';render()">#${x}</button>`).join('')}</div>
    ${n?(v?`<div class="mt-5"><h3 class="font-bold mb-2">2. Elige el producto</h3><div class="rounded-xl border border-slate-200 divide-y divide-slate-100">${v.items.map((i,k)=>{const left=diffDays(i.vence,HOY);const ok=left>=0&&!i.reclamado;return `<div class="p-4 flex flex-col sm:flex-row sm:items-center gap-3"><div class="flex-1"><p class="font-semibold">${i.cant} × ${i.nombre}</p><p class="text-xs text-slate-500">Vendido el ${fmtD(v.fecha)} · ${money(i.precio)} c/u · vence ${fmtD(i.vence)}</p><div class="mt-1.5">${i.reclamado?badge('mute','Ya tuvo cambio o garantía','fa-lock'):left>=0?badge('ok',`Plazo vigente · ${left} días`):badge('err',`Plazo vencido hace ${-left} días`)}</div></div><div class="flex gap-2"><button class="${C.btnS}" ${ok?'':'disabled'} onclick="${ok?`cambioForm(${v.num},${k})`:''}" ${ok?'':'style="opacity:.4;cursor:not-allowed"'}><i class="fa-solid fa-right-left"></i>Cambio</button><button class="${C.btnS}" ${ok?'':'disabled'} onclick="${ok?`garantiaForm(${v.num},${k})`:''}" ${ok?'':'style="opacity:.4;cursor:not-allowed"'}><i class="fa-solid fa-shield-halved"></i>Garantía</button></div></div>${left<0&&!i.reclamado?`<div class="px-4 pb-4 -mt-1">${errBox('No se puede reclamar: el plazo de garantía de este producto ya venció.')}</div>`:''}`;}).join('')}</div></div>`:`<div class="mt-5">${errBox(`No encontramos una venta activa #${esc(n)}${isEnc()?' en tu local':''}.`)}</div>`):''}
  </section>
  <section class="${C.card} p-5 xl:col-span-2 bg-gradient-to-b from-white to-soft">
    <h2 class="font-bold mb-3">Cómo funciona</h2>
    <ul class="space-y-3 text-sm text-slate-600">
      <li class="flex gap-3"><i class="fa-solid fa-right-left text-brand mt-1"></i><span><b class="text-ink">Cambio:</b> si el nuevo vale más, el cliente paga la diferencia (entra a caja); si vale menos, se le devuelve (sale de caja).</span></li>
      <li class="flex gap-3"><i class="fa-solid fa-box-open text-brand mt-1"></i><span>El producto devuelto en buen estado vuelve al stock; si tiene defecto, se registra como garantía.</span></li>
      <li class="flex gap-3"><i class="fa-solid fa-shield-halved text-violet mt-1"></i><span><b class="text-ink">Garantía:</b> defecto de fábrica. Sale del stock disponible y no cuenta como dañado ni faltante.</span></li>
      <li class="flex gap-3"><i class="fa-solid fa-bell text-amber-600 mt-1"></i><span>El Dueño recibe un aviso por panel y correo de cada cambio y garantía.</span></li>
    </ul>
  </section>
  <section id="lista-cambios" class="${C.card} xl:col-span-5 overflow-hidden"><div class="px-5 py-4 border-b border-slate-200"><h2 class="font-bold">${isEnc()?'Registrados en tu local':'Cambios y garantías registrados'}</h2></div>${table(['Fecha','Tipo','Venta','Local','Devuelto','Entregado','Estado / defecto','Diferencia','Registró'],list.map(c=>`<tr class="${C.tr}"><td class="${C.td}">${fmtD(c.fecha)}</td><td class="${C.td}">${c.tipo==='Cambio'?badge('info','Cambio','fa-right-left'):badge('vio','Garantía','fa-shield-halved')}</td><td class="${C.td} font-mono">#${c.venta}</td><td class="${C.td}">${L(c.local).nombre}</td><td class="${C.td}">${c.devuelto}</td><td class="${C.td}">${c.nuevo||'—'}</td><td class="${C.td} text-slate-600">${c.estado}</td><td class="${C.td} tabular-nums font-semibold">${c.dif?(c.dif>0?'+':'−')+money(Math.abs(c.dif)):'$ 0'}</td><td class="${C.td}">${c.usuario}</td></tr>`))}</section>
  </div>`;
};
function cambioForm(num,k){
  const v=S.ventas.find(x=>x.num===num), i=v.items[k];
  window._cg={num,k};
  openModal(`Cambio · venta #${num}`,`<div class="space-y-4"><div class="rounded-lg bg-soft p-3 text-sm"><p class="text-xs text-slate-500">Producto devuelto</p><p class="font-semibold">${i.nombre} · ${money(i.precio)}</p></div>
    ${field('Estado del producto devuelto',`<select id="cb-est" class="${C.inp}"><option value="bueno">Buen estado · vuelve al stock</option><option value="defecto">Con defecto de fábrica · se registra como garantía</option></select>`)}
    ${field('Producto nuevo',`<select id="cb-new" class="${C.inp}" onchange="cbDif(${i.precio})"><option value="">Elegir producto…</option>${S.productos.filter(vendible).map(p=>`<option value="${p.id}">${p.nombre} — ${money(p.precio)}</option>`).join('')}</select>`)}
    <div id="cb-dif" class="rounded-xl border border-slate-200 p-4 text-sm text-slate-500">Elige el producto nuevo para calcular la diferencia.</div><div id="cb-err"></div></div>`,
  `<button class="${C.btn2}" onclick="closeModal()">Cancelar</button><button class="${C.btn}" onclick="doCambio()"><i class="fa-solid fa-check"></i>Registrar cambio</button>`);
}
function cbDif(prev){ const p=P(val('cb-new')); if(!p){ $('cb-dif').innerHTML='Elige el producto nuevo.'; return; } const d=p.precio-prev;
  $('cb-dif').innerHTML=d>0?`<p class="font-bold text-ink"><i class="fa-solid fa-arrow-down text-emerald-600 mr-2"></i>El cliente paga ${money(d)}</p><p class="text-xs mt-1">Entra a caja como ingreso en efectivo.</p>`:d<0?`<p class="font-bold text-ink"><i class="fa-solid fa-arrow-up text-red-600 mr-2"></i>Se devuelven ${money(-d)} al cliente</p><p class="text-xs mt-1">Sale de caja como egreso en efectivo.</p>`:`<p class="font-bold text-ink"><i class="fa-solid fa-equals mr-2"></i>Sin diferencia de precio</p>`; }
function doCambio(){
  const {num,k}=window._cg, v=S.ventas.find(x=>x.num===num), i=v.items[k], np=P(val('cb-new')), est=val('cb-est');
  if(!np){ $('cb-err').innerHTML=errBox('Elige el producto nuevo.'); return; }
  if(np.stock[v.local]<1){ $('cb-err').innerHTML=errBox(`No hay unidades disponibles de «${np.nombre}» en el local.`); return; }
  const d=np.precio-i.precio; np.stock[v.local]--; if(est==='bueno') P(i.pid).stock[v.local]++;
  if(d!==0) S.movCaja.push({local:v.local,fecha:HOY,hora:horaNow(),tipo:d>0?'Ingreso':'Egreso',concepto:`Diferencia por cambio · venta #${num}`,monto:Math.abs(d),pago:'Efectivo'});
  i.reclamado=true;
  S.cambios.unshift({tipo:'Cambio',venta:num,fecha:HOY,local:v.local,devuelto:i.nombre,nuevo:np.nombre,estado:est==='bueno'?'Buen estado':'Con defecto (garantía)',dif:d,usuario:`${me().nombre} ${me().apellidos.split(' ')[0]}`});
  notify('dueno','fa-right-left','info',`Cambio aprobado en venta #${num} (${L(v.local).nombre}): ${i.nombre} → ${np.nombre}`);
  log('Cambio',`Venta #${num}: ${i.nombre} → ${np.nombre}`,L(v.local).nombre); closeModal(); render(); toast('Cambio registrado. Se avisó al Dueño por panel y correo.');
}
function garantiaForm(num,k){
  const v=S.ventas.find(x=>x.num===num), i=v.items[k]; window._cg={num,k};
  openModal(`Garantía · venta #${num}`,`<div class="space-y-4"><div class="rounded-lg bg-soft p-3 text-sm"><p class="text-xs text-slate-500">Producto defectuoso</p><p class="font-semibold">${i.nombre}</p></div>
    ${field('Descripción del defecto',`<textarea id="gr-def" rows="3" class="${C.inp}" placeholder="Ej. No enciende, no carga, falla de fábrica…"></textarea>`)}
    <label class="flex items-start gap-3 rounded-lg border border-slate-200 p-3 text-sm"><input id="gr-rep" type="checkbox" checked class="mt-0.5 w-4 h-4 accent-brand"><span><b>Entregar reemplazo</b> (${i.nombre})<span class="block text-xs text-slate-500">Sale del stock sin generar ingreso.</span></span></label>
    <p class="text-xs text-slate-500"><i class="fa-solid fa-circle-info mr-1"></i>El producto pasa a «en garantía». El reclamo al proveedor se gestiona fuera del sistema.</p><div id="gr-err"></div></div>`,
  `<button class="${C.btn2}" onclick="closeModal()">Cancelar</button><button class="${C.btn}" onclick="doGarantia()"><i class="fa-solid fa-shield-halved"></i>Registrar garantía</button>`);
}
function doGarantia(){
  const {num,k}=window._cg, v=S.ventas.find(x=>x.num===num), i=v.items[k], def=val('gr-def'), rep=$('gr-rep').checked;
  if(def.length<4){ $('gr-err').innerHTML=errBox('Describe el defecto.'); return; }
  if(rep&&P(i.pid).stock[v.local]<1){ $('gr-err').innerHTML=errBox('No hay unidades disponibles para el reemplazo. Desmarca la opción o consulta con el Dueño.'); return; }
  if(rep) P(i.pid).stock[v.local]--; i.reclamado=true;
  S.cambios.unshift({tipo:'Garantía',venta:num,fecha:HOY,local:v.local,devuelto:i.nombre,nuevo:rep?i.nombre:'',estado:'Defecto: '+def,dif:0,usuario:`${me().nombre} ${me().apellidos.split(' ')[0]}`});
  notify('dueno','fa-shield-halved','vio',`Garantía registrada en venta #${num}: ${i.nombre} (${def})`);
  log('Garantía',`Venta #${num}: ${i.nombre} — ${def}`,L(v.local).nombre); closeModal(); render(); toast('Garantía registrada. Se avisó al Dueño.');
}

/* ============ RF-7 DAÑADOS E INVENTARIO FÍSICO ============ */
V.danados = () => {
  const t=S.ui.danTab||'danados';
  return `${pageHead('Dañados e inventario físico','Los dañados y faltantes los paga el Encargado. Las garantías no cuentan aquí.')}
  ${tabs('danTab',[['danados','Productos dañados'],['inventario','Inventario físico']],t)}${t==='danados'?danadosView():invFisicoView()}`;
};
function danadosView(){
  const loc=isEnc()?me().local:(S.ui.danLoc||(S.local!=='all'?S.local:'L1'));
  const vends=S.vendedores.filter(v=>v.activo&&v.local===loc);
  const list=S.danados.filter(d=>isEnc()?d.local===me().local:(S.local==='all'||d.local===S.local));
  return `<div class="grid xl:grid-cols-5 gap-6"><section id="form-danado" class="${C.card} p-5 xl:col-span-2"><h2 class="font-bold">Registrar producto dañado</h2><p class="text-xs text-slate-500 mb-4">Producto dañado por el personal del local.</p><div class="space-y-4">
    ${isEnc()?`<div class="rounded-lg bg-soft px-3 py-2.5 text-sm"><i class="fa-solid fa-store text-brand mr-2"></i>${L(loc).nombre}</div>`:field('Local',`<select class="${C.inp}" onchange="S.ui.danLoc=this.value;render()">${S.locales.map(l=>`<option value="${l.id}" ${loc===l.id?'selected':''}>${l.nombre}</option>`).join('')}</select>`)}
    ${field('Producto',`<select id="dn-p" class="${C.inp}"><option value="">Elegir producto…</option>${S.productos.filter(p=>p.activo).map(p=>`<option value="${p.id}">${p.nombre}</option>`).join('')}</select>`)}
    <div class="grid grid-cols-2 gap-3">${field('Cantidad',`<input id="dn-c" type="number" min="1" value="1" class="${C.inp}">`)}${field('Fecha',`<input class="${C.inp}" value="${fmtD(HOY)}" disabled>`)}</div>
    ${field('Vendedor responsable <span class="text-red-600">*</span>',`<select id="dn-v" class="${C.inp}"><option value="">Elegir vendedor…</option>${vends.map(v=>`<option>${v.nombre}</option>`).join('')}</select>`,'Obligatorio. Solo vendedores activos del local.')}
    ${field('Observación',`<textarea id="dn-o" rows="2" class="${C.inp}" placeholder="¿Qué pasó?"></textarea>`)}
    <div id="dn-err"></div><button class="${C.btn} w-full" onclick="doDanado('${loc}')"><i class="fa-solid fa-heart-crack"></i>Registrar dañado</button></div></section>
  <section id="lista-danados" class="${C.card} xl:col-span-3 overflow-hidden"><div class="px-5 py-4 border-b border-slate-200"><h2 class="font-bold">Dañados del periodo</h2><p class="text-xs text-slate-500">${isEnc()?'Tu local · sin costos':'Pérdida al costo del producto'}</p></div>${table(['Fecha','Producto','Cant.','Responsable',...(isEnc()?[]:['Local','Pérdida']),'Observación'],list.map(d=>`<tr class="${C.tr}"><td class="${C.td}">${fmtD(d.fecha)}</td><td class="${C.td} font-semibold">${d.producto}</td><td class="${C.td} tabular-nums">${d.cant}</td><td class="${C.td}">${d.vendedor}</td>${isEnc()?'':`<td class="${C.td}">${L(d.local).nombre}</td><td class="${C.td} tabular-nums text-red-600 font-semibold">${money(d.costo*d.cant)}</td>`}<td class="${C.td} text-slate-600">${d.obs||'—'}</td></tr>`),'Sin dañados en el periodo')}</section></div>`;
}
function doDanado(loc){
  const p=P(val('dn-p')), c=Number(val('dn-c')), vend=val('dn-v');
  if(!p) return $('dn-err').innerHTML=errBox('Elige el producto.');
  if(!c||c<1) return $('dn-err').innerHTML=errBox('La cantidad debe ser mayor a 0.');
  if(!vend) return $('dn-err').innerHTML=errBox('Indica el vendedor responsable. Es obligatorio.');
  if(c>p.stock[loc]) return $('dn-err').innerHTML=errBox('La cantidad supera las unidades registradas en el local.');
  p.stock[loc]-=c;
  S.danados.unshift({fecha:HOY,local:loc,producto:p.nombre,cant:c,vendedor:vend,obs:val('dn-o'),costo:p.costo,usuario:fullName(me())});
  notify('dueno','fa-heart-crack','warn',`Dañado registrado: ${c} × ${p.nombre} — responsable ${vend} (${L(loc).nombre})`);
  log('Dañado',`${c} × ${p.nombre} — ${vend}`,L(loc).nombre); render(); toast('Dañado registrado. Se avisó al Dueño.');
}
function invFisicoView(){
  if(isEnc()){ const list=S.invFisicos.filter(i=>i.local===me().local);
    return `<section class="${C.card} overflow-hidden"><div class="px-5 py-4 border-b border-slate-200"><h2 class="font-bold">Resultados de inventario físico · ${L(me().local).nombre}</h2><p class="text-xs text-slate-500">El inventario lo realiza el Dueño cada 6 meses. Próximo: ${fmtD(addDays(L(me().local).ultimoInv,180))}</p></div>${table(['Fecha','Faltantes','Sobrantes','Monto','Resultado','Observación'],list.map(i=>`<tr class="${C.tr}"><td class="${C.td}">${fmtD(i.fecha)}</td><td class="${C.td} tabular-nums">${i.faltantes}</td><td class="${C.td} tabular-nums">${i.sobrantes}</td><td class="${C.td} tabular-nums font-bold">${money(Math.abs(i.monto))}</td><td class="${C.td}">${i.monto<0?badge('err','A tu cargo'):badge('ok','A tu favor')}</td><td class="${C.td} text-slate-600">${i.obs}</td></tr>`))}</section>`; }
  const st=S.ui.inv;
  if(st) return conteoView(st);
  return `<div class="grid md:grid-cols-2 gap-4 mb-6">${S.locales.filter(l=>l.activo).map(l=>{const prox=addDays(l.ultimoInv,180),d=diffDays(prox,HOY);return `<article class="${C.card} p-5 flex flex-col sm:flex-row sm:items-center gap-4"><span class="w-12 h-12 rounded-xl bg-violet-light text-violet grid place-items-center text-lg"><i class="fa-solid fa-clipboard-list"></i></span><div class="flex-1"><h3 class="font-bold">${l.nombre}</h3><p class="text-xs text-slate-500">Último: ${fmtD(l.ultimoInv)} · Próximo: ${fmtD(prox)}</p><div class="mt-1.5">${d<=15?badge('warn',`Toca en ${d} días`,'fa-bell'):badge('mute',`Faltan ${d} días`,'fa-calendar')}</div></div><button class="${C.btn}" onclick="S.ui.inv={local:'${l.id}',counts:{},step:'conteo'};render()"><i class="fa-solid fa-plus"></i>Iniciar conteo</button></article>`;}).join('')}</div>
  <section class="${C.card} overflow-hidden"><div class="px-5 py-4 border-b border-slate-200"><h2 class="font-bold">Historial de inventarios físicos</h2></div>${table(['Fecha','Local','Faltantes','Sobrantes','Valor faltante','Monto final','Resultado','Observación'],S.invFisicos.map(i=>`<tr class="${C.tr}"><td class="${C.td}">${fmtD(i.fecha)}</td><td class="${C.td}">${L(i.local).nombre}</td><td class="${C.td} tabular-nums">${i.faltantes}</td><td class="${C.td} tabular-nums">${i.sobrantes}</td><td class="${C.td} tabular-nums">${money(i.valorFaltante)}</td><td class="${C.td} tabular-nums font-bold">${money(Math.abs(i.monto))}</td><td class="${C.td}">${i.monto<0?badge('err','A cargo del Encargado'):badge('ok','A favor del Encargado')}</td><td class="${C.td} text-slate-600">${i.obs}</td></tr>`))}</section>`;
}
function conteoView(st){
  const l=L(st.local), prods=S.productos.filter(p=>p.activo&&(p.stock[st.local]>0||p.precio!=null));
  const rows=prods.map(p=>{const c=st.counts[p.id];const d=c===undefined||c===''?null:Number(c)-p.stock[st.local];return {p,c,d};});
  const falt=rows.filter(r=>r.d<0), sobr=rows.filter(r=>r.d>0), done=rows.filter(r=>r.d!==null).length;
  const vf=falt.reduce((a,r)=>a+(-r.d)*r.p.costo,0);
  const dan=S.danados.filter(d=>d.local===st.local&&d.fecha>=l.ultimoInv);
  return `<div class="flex items-center gap-3 mb-4"><button class="${C.btnS}" onclick="S.ui.inv=null;render()"><i class="fa-solid fa-arrow-left"></i>Volver</button><h2 class="font-bold text-lg">Inventario físico · ${l.nombre}</h2>${badge('vio',`${done} de ${rows.length} contados`,'fa-list-check')}</div>
  <div class="grid xl:grid-cols-3 gap-6"><section id="hoja-conteo" class="${C.card} xl:col-span-2 overflow-hidden"><div class="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2"><p class="text-sm text-slate-600">Escribe la cantidad contada de cada producto.</p><button class="${C.btnS}" onclick="demoConteo()"><i class="fa-solid fa-wand-magic-sparkles"></i>Rellenar ejemplo</button></div>
  ${table(['Producto','Stock sistema','Contado','Diferencia'],rows.map(r=>`<tr class="${C.tr}"><td class="${C.td} font-semibold">${r.p.nombre}</td><td class="${C.td} tabular-nums">${r.p.stock[st.local]}</td><td class="${C.td}"><input type="number" min="0" class="${C.inp} w-24 py-1.5" value="${r.c??''}" onchange="S.ui.inv.counts['${r.p.id}']=this.value;render()"></td><td class="${C.td}">${r.d===null?'<span class="text-slate-400 text-sm">Sin contar</span>':r.d<0?badge('err',`Faltan ${-r.d}`):r.d>0?badge('warn',`Sobran ${r.d}`):badge('ok','Cuadra')}</td></tr>`))}</section>
  <section id="resultado-conteo" class="${C.card} p-5 h-max"><h3 class="font-bold mb-3">Resultado</h3><div class="space-y-2 text-sm"><p class="flex justify-between"><span>Productos con faltante</span><b>${falt.length}</b></p><p class="flex justify-between"><span>Productos con sobrante</span><b>${sobr.length}</b></p><p class="flex justify-between"><span>Valor de faltantes (costo)</span><b class="text-red-600">${money(vf)}</b></p><p class="flex justify-between"><span>Dañados del periodo</span><b>${dan.length} · ${money(dan.reduce((a,d)=>a+d.costo*d.cant,0))}</b></p></div>
  <div class="mt-4 space-y-3 border-t border-slate-200 pt-4">${field('Monto final',`<input id="if-m" type="number" min="0" class="${C.inp}" placeholder="$ 0">`,'El sistema no calcula el cobro ni el porcentaje: escríbelo tú.')}${field('Tipo',`<select id="if-t" class="${C.inp}"><option value="cargo">A cargo del Encargado</option><option value="favor">A favor del Encargado (porcentaje pactado)</option></select>`)}${field('Observación',`<textarea id="if-o" rows="2" class="${C.inp}"></textarea>`)}<button class="${C.btn} w-full" ${done<rows.length?'disabled':''} onclick="cerrarInv(${falt.length},${sobr.length},${vf})"><i class="fa-solid fa-lock"></i>Cerrar inventario</button>${done<rows.length?'<p class="text-xs text-slate-500 text-center">Cuenta todos los productos para cerrar.</p>':''}</div></section></div>`;
}
function demoConteo(){ const st=S.ui.inv; S.productos.filter(p=>p.activo).forEach((p,i)=>{st.counts[p.id]=String(Math.max(0,p.stock[st.local]-(i===1?2:i===4?1:0)+(i===6?1:0)));}); render(); }
function cerrarInv(f,s,vf){
  const st=S.ui.inv, m=Number(val('if-m')||0), t=val('if-t');
  S.invFisicos.unshift({id:'IF'+Date.now(),local:st.local,fecha:HOY,estado:'Cerrado',faltantes:f,sobrantes:s,valorFaltante:vf,monto:t==='cargo'?-m:m,obs:val('if-o')||'—'});
  S.productos.forEach(p=>{const c=st.counts[p.id];if(c!==undefined&&c!=='') p.stock[st.local]=Number(c);});
  L(st.local).ultimoInv=HOY; log('Inventario físico',`Cerró inventario: ${f} faltantes, ${s} sobrantes, monto ${money(m)}`,L(st.local).nombre);
  S.ui.inv=null; render(); toast('Inventario cerrado. El Encargado ya puede ver el resultado.');
}

/* ============ RF-8 REPORTES ============ */
V.reportes = () => {
  const d=S.ui.rd||addDays(HOY,-30), h=S.ui.rh||HOY, locs=S.locales.filter(l=>S.local==='all'||l.id===S.local);
  const vs=S.ventas.filter(v=>v.estado==='Activa'&&v.fecha>=d&&v.fecha<=h&&locs.some(l=>l.id===v.local));
  const stats=loc=>{const x=vs.filter(v=>v.local===loc);const ing=x.reduce((a,v)=>a+v.total,0);const cost=x.reduce((a,v)=>a+v.items.reduce((b,i)=>b+i.costo*i.cant,0),0);const dn=S.danados.filter(z=>z.local===loc&&z.fecha>=d&&z.fecha<=h).reduce((a,z)=>a+z.costo*z.cant,0);return {ing,cost,gan:ing-cost,dn,n:x.length};};
  const tot=locs.map(l=>stats(l.id)).reduce((a,b)=>({ing:a.ing+b.ing,cost:a.cost+b.cost,gan:a.gan+b.gan,dn:a.dn+b.dn,n:a.n+b.n}),{ing:0,cost:0,gan:0,dn:0,n:0});
  const byP={}; vs.forEach(v=>v.items.forEach(i=>{const k=i.nombre;byP[k]=byP[k]||{n:k,q:0,ing:0,gan:0};byP[k].q+=i.cant;byP[k].ing+=i.precio*i.cant;byP[k].gan+=(i.precio-i.costo)*i.cant;}));
  const top=Object.values(byP).sort((a,b)=>b.q-a.q); window._rep=top;
  const sinMov=S.productos.filter(p=>vendible(p)&&!byP[p.nombre]);
  const porVend={}; S.danados.filter(z=>z.fecha>=d&&z.fecha<=h).forEach(z=>{porVend[z.vendedor]=porVend[z.vendedor]||{q:0,v:0};porVend[z.vendedor].q+=z.cant;porVend[z.vendedor].v+=z.costo*z.cant;});
  const gars=S.cambios.filter(c=>c.fecha>=d&&c.fecha<=h);
  const maxIng=Math.max(1,...locs.map(l=>stats(l.id).ing));
  return `${pageHead('Reportes','Ganancias y pérdidas por producto y por local.',`<button class="${C.btn2}" onclick="exportRep()"><i class="fa-solid fa-file-csv"></i>Exportar CSV</button>`)}
  <div class="${C.card} p-4 mb-6 grid grid-cols-2 md:grid-cols-4 gap-3 items-end">${field('Desde',`<input type="date" class="${C.inp}" value="${d}" onchange="S.ui.rd=this.value;render()">`)}${field('Hasta',`<input type="date" class="${C.inp}" value="${h}" onchange="S.ui.rh=this.value;render()">`)}<div class="col-span-2 text-xs text-slate-500"><i class="fa-solid fa-store mr-1"></i>Local: <b class="text-ink">${S.local==='all'?'Todos (cámbialo en la barra superior)':L(S.local).nombre}</b></div></div>
  <div class="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-6">${kpi('fa-cash-register','Ventas',money(tot.ing),`${tot.n} ventas`)}${kpi('fa-chart-line','Ganancia',money(tot.gan),'precio − costo del momento','cyan')}${kpi('fa-percent','Margen real',tot.cost?Math.round(tot.gan/tot.cost*100)+' %':'—','sobre el costo','violet')}${kpi('fa-heart-crack','Pérdidas',money(tot.dn),'dañados + faltantes, al costo','red')}</div>
  <div class="grid xl:grid-cols-2 gap-6">
    <section id="rep-locales" class="${C.card} p-5"><h2 class="font-bold mb-1">Comparativo entre locales</h2><p class="text-xs text-slate-500 mb-5">Margen real que dejó cada local</p><div class="space-y-5">${locs.map(l=>{const s=stats(l.id);return `<div><div class="flex justify-between text-sm mb-1.5"><span class="font-semibold">${l.nombre}</span><span class="tabular-nums"><b>${money(s.ing)}</b> · margen ${s.cost?Math.round(s.gan/s.cost*100):0} %</span></div><div class="h-3 rounded-full bg-soft overflow-hidden"><div class="h-full rounded-full ${l.id==='L1'?'bg-brand':'bg-cyan'}" style="width:${Math.round(s.ing/maxIng*100)}%"></div></div><div class="flex justify-between text-xs text-slate-500 mt-1"><span>Ganancia ${money(s.gan)}</span><span>Pérdidas ${money(s.dn)}</span></div></div>`;}).join('')}</div></section>
    <section id="rep-productos" class="${C.card} overflow-hidden"><div class="px-5 py-4 border-b border-slate-200"><h2 class="font-bold">Más vendidos y ganancia por producto</h2></div>${table(['Producto','Unidades','Ventas','Ganancia'],top.slice(0,6).map(r=>`<tr class="${C.tr}"><td class="${C.td} font-semibold">${r.n}</td><td class="${C.td} tabular-nums">${r.q}</td><td class="${C.td} tabular-nums">${money(r.ing)}</td><td class="${C.td} tabular-nums text-emerald-700 font-semibold">${money(r.gan)}</td></tr>`),'Sin ventas en el rango')}</section>
    <section id="rep-sinmov" class="${C.card} p-5"><h2 class="font-bold mb-3">Productos sin movimiento</h2><div class="flex flex-wrap gap-2">${sinMov.map(p=>`<span class="rounded-lg bg-soft px-3 py-1.5 text-sm">${p.nombre}</span>`).join('')||'<p class="text-sm text-slate-500">Todos tuvieron ventas.</p>'}</div></section>
    <section id="rep-danados" class="${C.card} overflow-hidden"><div class="px-5 py-4 border-b border-slate-200"><h2 class="font-bold">Dañados por vendedor</h2></div>${table(['Vendedor','Unidades','Pérdida al costo'],Object.entries(porVend).map(([n,x])=>`<tr class="${C.tr}"><td class="${C.td} font-semibold">${n}</td><td class="${C.td} tabular-nums">${x.q}</td><td class="${C.td} tabular-nums text-red-600 font-semibold">${money(x.v)}</td></tr>`))}</section>
    <section id="rep-garantias" class="${C.card} overflow-hidden xl:col-span-2"><div class="px-5 py-4 border-b border-slate-200"><h2 class="font-bold">Cambios y garantías</h2><p class="text-xs text-slate-500">Las garantías se muestran por separado y no cuentan como pérdida del local.</p></div>${table(['Fecha','Tipo','Venta','Local','Producto','Detalle'],gars.map(c=>`<tr class="${C.tr}"><td class="${C.td}">${fmtD(c.fecha)}</td><td class="${C.td}">${c.tipo==='Cambio'?badge('info','Cambio','fa-right-left'):badge('vio','Garantía','fa-shield-halved')}</td><td class="${C.td} font-mono">#${c.venta}</td><td class="${C.td}">${L(c.local).nombre}</td><td class="${C.td}">${c.devuelto}</td><td class="${C.td} text-slate-600">${c.estado}</td></tr>`))}</section>
  </div>`;
};
function exportRep(){ const rows=['producto,unidades,ventas,ganancia',...(window._rep||[]).map(r=>`${r.n},${r.q},${r.ing},${r.gan}`)].join('\n'); const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([rows],{type:'text/csv'})); a.download='reporte_ganancias_mycell.csv'; a.click(); toast('Reporte exportado a CSV','info'); }

/* ============ RF-9 NOTIFICACIONES Y BITÁCORA ============ */
V.bitacora = () => {
  const t=S.ui.bitTab||'notifs';
  let body='';
  if(t==='notifs') body=`<section class="${C.card} overflow-hidden"><div class="px-5 py-4 border-b border-slate-200 flex items-center justify-between"><h2 class="font-bold">Panel de notificaciones</h2><button class="${C.btnS}" onclick="myNotifs().forEach(n=>n.leida=true);render();toast('Todas marcadas como leídas')"><i class="fa-solid fa-check-double"></i>Marcar todas como leídas</button></div><div class="divide-y divide-slate-100">${myNotifs().map(n=>`<div class="px-5 py-4 flex items-start gap-3 ${n.leida?'':'bg-brand-light/30'}"><span class="w-10 h-10 shrink-0 rounded-xl grid place-items-center ring-1 ring-inset ${TONES[n.tone]}"><i class="fa-solid ${n.icon}"></i></span><div class="flex-1 min-w-0"><p class="text-sm ${n.leida?'':'font-semibold'}">${n.txt}</p><p class="text-xs text-slate-500 mt-0.5">${fmtD(n.fecha)} · ${n.hora} · <i class="fa-regular fa-envelope"></i> Enviado por correo</p></div>${n.leida?badge('mute','Leída','fa-envelope-open'):`<button class="${C.btnS}" onclick="S.notifs.find(x=>x.id===${n.id}).leida=true;render()">Marcar leída</button>`}</div>`).join('')}</div></section>`;
  else if(t==='log'){ const f=S.ui.bf||{}; const acts=[...new Set(S.bitacora.map(b=>b.accion))], users=[...new Set(S.bitacora.map(b=>b.usuario))];
    const list=S.bitacora.filter(b=>(!f.u||b.usuario===f.u)&&(!f.a||b.accion===f.a)&&(!f.l||b.local===f.l));
    const sel=(k,opts,ph)=>`<select class="${C.inp}" onchange="S.ui.bf={...(S.ui.bf||{}),${k}:this.value};render()"><option value="">${ph}</option>${opts.map(o=>`<option ${f[k]===o?'selected':''}>${o}</option>`).join('')}</select>`;
    body=`<section class="${C.card} overflow-hidden"><div class="px-5 py-4 border-b border-slate-200 grid sm:grid-cols-3 gap-3">${sel('u',users,'Todos los usuarios')}${sel('a',acts,'Todas las acciones')}${sel('l',S.locales.map(l=>l.nombre),'Todos los locales')}</div>${table(['Fecha y hora','Usuario','Local','Acción','Detalle'],list.map(b=>`<tr class="${C.tr}"><td class="${C.td} whitespace-nowrap">${fmtD(b.fecha)} · ${b.hora}</td><td class="${C.td} font-semibold">${b.usuario}</td><td class="${C.td}">${b.local}</td><td class="${C.td}">${badge('mute',b.accion,'fa-tag')}</td><td class="${C.td} text-slate-600">${esc(b.detalle)}</td></tr>`))}</section>`; }
  else body=`<section class="${C.card} p-5 max-w-2xl"><h2 class="font-bold">Correo de avisos (SMTP)</h2><p class="text-xs text-slate-500 mb-5">Si el correo falla, la alerta igual queda en el panel. No se usa WhatsApp en el MVP.</p><div class="grid sm:grid-cols-2 gap-4">${field('Correo destinatario',`<input class="${C.inp}" value="marcela@mycell.co">`)}${field('Servidor SMTP',`<input class="${C.inp}" value="smtp.mycell.co">`)}${field('Puerto',`<input class="${C.inp}" value="587">`)}${field('Usuario SMTP',`<input class="${C.inp}" value="avisos@mycell.co">`)}</div><div class="flex flex-wrap gap-2 mt-5"><button class="${C.btn}" onclick="toast('Configuración guardada')">Guardar</button><button class="${C.btn2}" onclick="toast('Correo de prueba enviado a marcela@mycell.co (simulado)','info')"><i class="fa-regular fa-paper-plane"></i>Enviar correo de prueba</button></div></section>`;
  return `${pageHead('Notificaciones y bitácora','Avisos importantes y registro de quién hizo qué, en qué local y cuándo.')}${tabs('bitTab',[['notifs','Notificaciones',unread()],['log','Bitácora',S.bitacora.length],['smtp','Configuración de correo']],t)}${body}`;
};

// @@MODULES@@

render();
