const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8')
  .replace("window.addEventListener('hashchange',route);route();", '');
function contextFor(data = {}) {
  const base = {schemaVersion:7,products:[],campaigns:{promociones:[],temporadas:[]},settings:{advanceOn:true,advance:2,blocked:[],msgLimit:500,promo:true,season:true,categories:[],options:{},bocaditoCategories:{salados:[],dulces:[]},delivery:{enabled:true,startTime:'09:00',endTime:'17:00',intervalMinutes:30,blockedSlots:{}},...data.settings},...data};
  const store = new Map([['keik-v070',JSON.stringify(base)]]), session = new Map();
  const context = {localStorage:{getItem:k=>store.get(k)||null,setItem:(k,v)=>store.set(k,String(v)),removeItem:k=>store.delete(k)},sessionStorage:{getItem:k=>session.get(k)||null,setItem:(k,v)=>session.set(k,String(v)),removeItem:k=>session.delete(k)},window:{addEventListener:()=>{}},document:{title:''},location:{hash:''},console,structuredClone,URL,Map,Date,setTimeout,clearTimeout};
  vm.createContext(context); vm.runInContext(source,context); return {context,store,session};
}
test('el título del navegador identifica la sección y el detalle',()=>{
  const {context}=contextFor({products:[{id:'cake-1',name:'Torta de vainilla',active:true}],campaigns:{promociones:[],temporadas:[]}});
  vm.runInContext("updateDocumentTitle('inicio',['inicio'])",context); assert.equal(context.document.title,'KEIK · Inicio');
  vm.runInContext("updateDocumentTitle('productos',['productos'])",context); assert.equal(context.document.title,'KEIK · Productos');
  vm.runInContext("updateDocumentTitle('producto',['producto','cake-1'])",context); assert.equal(context.document.title,'KEIK · Torta de vainilla');
  vm.runInContext("updateDocumentTitle('admin',['admin'])",context); assert.equal(context.document.title,'KEIK · Administración');
});
test('WhatsApp oficial está centralizado y el envío dirige al número ecuatoriano',()=>{
  const {context,store,session}=contextFor({products:[{id:'cake-1',name:'Torta de prueba',cat:'Tortas',min:1,max:5,step:1,active:true,variants:['Estándar']}],settings:{advanceOn:false,delivery:{enabled:true,startTime:'00:00',endTime:'23:59',intervalMinutes:30,blockedSlots:{}}}});
  session.set('keik-request-draft',JSON.stringify({kind:'product',productId:'cake-1',productName:'Torta de prueba',variant:'Estándar',quantity:1}));
  const tomorrow=new Date();tomorrow.setDate(tomorrow.getDate()+2);const date=`${tomorrow.getFullYear()}-${String(tomorrow.getMonth()+1).padStart(2,'0')}-${String(tomorrow.getDate()).padStart(2,'0')}`;
  const fields={deliveryDate:{value:date},deliveryTime:{value:'09:00'},requestNotes:{value:''}};context.document.getElementById=id=>fields[id]||null;context.opened=null;context.window.open=url=>{context.opened=url};context.alert=()=>{};
  vm.runInContext('submitRequest()',context);assert.ok(context.opened.startsWith('https://wa.me/593980644224?text='));
  assert.equal(vm.runInContext('KEIK_WHATSAPP',context),'593980644224');
});
test('panel administrativo incorpora portada de Personalizados y navegación por secciones',()=>{
  const {context,session}=contextFor();session.set('keik-admin-v05','1');
  const html=vm.runInContext('admin()',context);
  assert.match(html,/id="personalizados-admin"/);assert.match(html,/uploadCustomCover/);assert.match(html,/customMinW/);assert.match(html,/admin-nav/);
  assert.doesNotMatch(html,/Fotos provisionales/);assert.doesNotMatch(html,/Logotipos SVG/);
});
test('eliminaciones de productos y campañas solicitan confirmación y limpian fotografías',()=>{
  const src=source;
  assert.match(src,/async function delProduct\(id\).*photoKeys\(`product:\$\{id\}:`\).*photoDeleteMany/);
  assert.match(src,/function delCampaign\(t,id\).*confirm\(/);
  assert.match(src,/function removeBocaditoType\(kind,id\).*confirm\(/);
});
test('la carga de fotos de producto valida todos los archivos antes de escribir en una transacción',()=>{
  const start=source.indexOf('async function uploadProductPhotos');const end=source.indexOf('\n',start);const fn=source.slice(start,end);
  assert.ok(fn.indexOf('validatePhoto')<fn.indexOf('photoPutMany'));
  assert.match(fn,/photoPutMany\(records\)/);
  assert.match(source,/async function photoPutMany\(records\).*transaction\(PHOTO_STORE,'readwrite'\)/);
});
