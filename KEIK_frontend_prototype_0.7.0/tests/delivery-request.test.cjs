const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const source = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8')
  .replace("window.addEventListener('hashchange',route);route();", '');
function boot(settings = {}) {
  const data = { schemaVersion: 7, products: [], campaigns: { promociones: [], temporadas: [] }, settings: {
    advanceOn: true, advance: 2, blocked: [], msgLimit: 500, promo:true, season:true, categories:[], options:{}, bocaditoCategories:{salados:[],dulces:[]},
    delivery: { enabled: true, startTime: '09:00', endTime: '17:00', intervalMinutes: 30, blockedSlots: {} },
    ...settings
  }};
  const store = new Map([['keik-v070', JSON.stringify(data)]]);
  const storage = { getItem:k=>store.has(k)?store.get(k):null, setItem:(k,v)=>store.set(k,String(v)), removeItem:k=>store.delete(k) };
  const session = new Map();
  const context = { localStorage:storage, sessionStorage:{getItem:k=>session.get(k)||null,setItem:(k,v)=>session.set(k,String(v)),removeItem:k=>session.delete(k)},
    window:{open:(url)=>{context.opened=url}}, document:{}, location:{hash:''}, console, structuredClone, URL, Map, Date, setTimeout, clearTimeout };
  vm.createContext(context);
  return { context, result: vm.runInContext(`${source}\n;({slots:generateDeliverySlots('2030-01-10'),validDate:validateDeliveryDate('2030-01-10'),validSlot:validateDeliverySlot('2030-01-10','09:00'),badSlot:validateDeliverySlot('2030-01-10','17:00'),requestHTML:request()})`, context), store, session };
}
test('genera intervalos desde el inicio e incluye hasta antes de la hora final',()=>{
  const {result}=boot(); assert.equal(result.slots.length,16); assert.equal(result.slots[0],'09:00'); assert.equal(result.slots.at(-1),'16:30'); assert.ok(!result.slots.includes('17:00'));
});
test('omite horarios bloqueados y rechaza una selección que ya no está disponible',()=>{
  const {context}=boot({delivery:{enabled:true,startTime:'09:00',endTime:'10:00',intervalMinutes:30,blockedSlots:{'2030-01-10':['09:30']}}});
  const result=vm.runInContext("({slots:generateDeliverySlots('2030-01-10'),check:validateDeliverySlot('2030-01-10','09:30')})",context);
  assert.deepEqual(Array.from(result.slots),['09:00']); assert.equal(result.check.valid,false);
});
test('rechaza fechas pasadas, bloqueadas y anteriores a la anticipación mínima',()=>{
  const {context}=boot({blocked:['2030-01-12']});
  const result=vm.runInContext("({past:validateDeliveryDate('2030-01-09',settingsForTest,new Date(2030,0,10)),lead:validateDeliveryDate('2030-01-11',settingsForTest,new Date(2030,0,10)),blocked:validateDeliveryDate('2030-01-12',settingsForTest,new Date(2030,0,10)),valid:validateDeliveryDate('2030-01-12',{...settingsForTest,blocked:[]},new Date(2030,0,10))})",vm.createContext({...context,settingsForTest:JSON.parse(context.localStorage.getItem('keik-v070')).settings}));
  assert.equal(result.past.valid,false); assert.equal(result.lead.valid,false); assert.equal(result.blocked.valid,false); assert.equal(result.valid.valid,true);
});
test('la solicitud presenta fecha, horario y observaciones y conserva el flujo manual',()=>{
  const {result}=boot(); assert.match(result.requestHTML,/id="deliveryDate"/); assert.match(result.requestHTML,/id="deliveryTime"/); assert.match(result.requestHTML,/id="requestNotes"/); assert.match(result.requestHTML,/no confirma una reserva/i);
});
test('la administración expone horario general y bloqueo de intervalos',()=>{
  const {context,session}=boot(); session.set('keik-admin-v05','1');
  const html=vm.runInContext('admin()',context);
  assert.match(html,/Horario general de entregas/);
  assert.match(html,/deliveryStart/);
  assert.match(html,/deliveryEnd/);
  assert.match(html,/deliveryInterval/);
  assert.match(html,/slotBlockDate/);
});
test('revalida el producto y la cantidad antes de preparar WhatsApp',()=>{
  const {context,store,session}=boot();
  const data=JSON.parse(store.get('keik-v070'));
  data.products=[{id:'cake-1',name:'Torta de prueba',cat:'Tortas',min:1,max:5,step:1,active:true,variants:['Estándar']}];
  store.set('keik-v070',JSON.stringify(data));
  const draft={kind:'product',productId:'cake-1',productName:'Torta de prueba',variant:'Estándar',quantity:2,distribution:[]};
  session.set('keik-request-draft',JSON.stringify(draft));
  const check=vm.runInContext('validateRequestDraft(readRequestDraft())',context);
  assert.equal(check.valid,true);
  data.products[0].active=false; store.set('keik-v070',JSON.stringify(data));
  const stale=vm.runInContext('validateRequestDraft(readRequestDraft())',context);
  assert.equal(stale.valid,false);
});
test('el mensaje final incluye producto, fecha, hora y observaciones',()=>{
  const {context,store,session}=boot();
  const data=JSON.parse(store.get('keik-v070'));
  data.products=[{id:'cake-1',name:'Torta de prueba',cat:'Tortas',min:1,max:5,step:1,active:true,variants:['Estándar']}];
  data.settings.advanceOn=false; data.settings.delivery={enabled:true,startTime:'00:00',endTime:'23:59',intervalMinutes:30,blockedSlots:{}};
  store.set('keik-v070',JSON.stringify(data));
  const draft={kind:'product',productId:'cake-1',productName:'Torta de prueba',variant:'Estándar',quantity:2,distribution:[]};
  session.set('keik-request-draft',JSON.stringify(draft));
  const tomorrow=new Date(); tomorrow.setDate(tomorrow.getDate()+2);
  const date=`${tomorrow.getFullYear()}-${String(tomorrow.getMonth()+1).padStart(2,'0')}-${String(tomorrow.getDate()).padStart(2,'0')}`;
  const fields={deliveryDate:{value:date},deliveryTime:{value:'09:00'},requestNotes:{value:'Sin nueces, por favor.'}};
  context.document={getElementById:id=>fields[id]||null}; context.alert=()=>{};
  vm.runInContext('submitRequest()',context);
  assert.ok(context.opened);
  const message=decodeURIComponent(context.opened.split('?text=')[1]);
  assert.match(message,/Torta de prueba/); assert.match(message,new RegExp(date)); assert.match(message,/09:00/); assert.match(message,/Sin nueces, por favor/); assert.match(message,/no constituye una reserva/i);
});
