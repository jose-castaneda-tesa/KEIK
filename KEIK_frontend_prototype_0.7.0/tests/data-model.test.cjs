const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const source = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8')
  .replace("window.addEventListener('hashchange',route);route();", '');

function runWithLegacy(legacy) {
  const store = new Map([['keik-v060', JSON.stringify(legacy)]]);
  const localStorage = {
    getItem: key => store.has(key) ? store.get(key) : null,
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: key => store.delete(key)
  };
  const context = {
    localStorage,
    sessionStorage: { getItem: () => '1', setItem: () => {} },
    window: {},
    document: {},
    console,
    structuredClone,
    URL,
    Map,
    Date,
    setTimeout,
    clearTimeout
  };
  vm.createContext(context);
  const result = vm.runInContext(`${source}\n;({data:db(),backup:localStorage.getItem(BACKUP_KEY),legacy:localStorage.getItem(LEGACY_KEY),stored:localStorage.getItem(KEY),quantity:validateProductQuantity(24,12,240,12),badQuantity:validateProductQuantity(25,12,240,12),validDistribution:validateBocaditoDistribution('salados',[{typeId:db().settings.bocaditoCategories.salados[0]?.id,qty:24}],24,db().settings),invalidDistribution:validateBocaditoDistribution('salados',[{typeId:db().settings.bocaditoCategories.salados[0]?.id,qty:12}],24,db().settings),adminHTML:admin(),campaignHTML:campaignDetail('promociones','promo-a'),campaignProductHTML:campaignProductDetail('promociones','promo-a','cp-a')});`, context);
  return result;
}

test('migra tipos antiguos a Salados y conserva el respaldo original', () => {
  const legacy = {
    products: [{ id: 'boc-1', name: 'Bocaditos', cat: 'Bocaditos', min: 12, max: 120, step: 12, variants: [], custom: [], photos: [], active: true }],
    settings: { bocaditoTypes: ['Carne', 'Pollo', 'Queso', 'Salchicha'], categories: ['Bocaditos'] },
    campaigns: { promociones: [{ id: 'promo-a', name: 'Promo', desc: 'Desc', active: true, products: [{id:'cp-a',name:'Cupcake campaña',cat:'Campaña',desc:'Producto de prueba',min:1,max:12,step:1,variants:['Estándar'],custom:[],photos:[],active:true}] }], temporadas: [] }
  };
  const original = JSON.stringify(legacy);
  const result = runWithLegacy(legacy);
  assert.equal(result.data.schemaVersion, 7);
  assert.deepEqual(Array.from(result.data.settings.bocaditoCategories.salados, x => x.name), ['Carne', 'Pollo', 'Queso', 'Salchicha']);
  assert.equal(result.data.settings.bocaditoCategories.dulces.length, 0);
  assert.equal(result.data.products[0].classificationPending, true);
  assert.equal(result.data.campaigns.promociones[0].products.length, 1);
  assert.match(result.adminHTML, /Tipos de bocaditos/);
  assert.match(result.adminHTML, /Productos de esta publicación/);
  assert.match(result.campaignHTML, /Cupcake campaña/);
  assert.match(result.campaignProductHTML, /Preparar solicitud por WhatsApp/);
  assert.equal(result.backup, original);
  assert.equal(result.legacy, original);
  assert.ok(result.stored);
  assert.equal(Object.hasOwn(result.data.settings, 'bocaditoTypes'), false);
});

test('valida cantidades con mínimo, máximo e incremento', () => {
  const result = runWithLegacy({ settings: { bocaditoTypes: [] }, products: [], campaigns: { promociones: [], temporadas: [] } });
  assert.equal(result.quantity.valid, true);
  assert.equal(result.badQuantity.valid, false);
});

test('valida que la distribución de bocaditos sume el total', () => {
  const result = runWithLegacy({ settings: { bocaditoTypes: ['Carne'] }, products: [], campaigns: { promociones: [], temporadas: [] } });
  assert.equal(result.validDistribution.valid, true);
  assert.equal(result.invalidDistribution.valid, false);
});
