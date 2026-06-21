// Quick manual test harness for the rule-based parser.
// Run with: npm run test:parser
import { ruleBasedParse } from '../src/lib/parser/ruleBasedParser';
import { SAMPLE_REQUESTS } from '../src/lib/demo/sampleRequests';
import { FIELD_DEFS } from '../src/lib/types';

let failures = 0;

function expect(name: string, cond: boolean) {
  const ok = cond;
  if (!ok) failures++;
  console.log(`   ${ok ? '✓' : '✗ FAIL'} ${name}`);
}

for (const sample of SAMPLE_REQUESTS) {
  const result = ruleBasedParse(sample.text);
  console.log(`\n──────────────────────────────────────────────`);
  console.log(`▶ ${sample.title}  [confidence ${result.confidenceScore}%]`);
  for (const def of FIELD_DEFS) {
    const v = result.fields[def.key];
    if (v) console.log(`   ${def.label.padEnd(16)} : ${v}`);
  }
  if (result.missingFields.length) {
    console.log(`   fehlende Pflichtfelder: ${result.missingFields.join(', ')}`);
  }

  // Lightweight sanity assertions per sample.
  switch (sample.key) {
    case 'metallrohr':
      expect('email erkannt', result.fields.email === 't.berger@mustermann-anlagenbau.de');
      expect('material enthält 1.4571', !!result.fields.material?.includes('1.4571'));
      expect('durchmesser erkannt', !!result.fields.diameter?.includes('42,4'));
      expect('wandstärke erkannt', !!result.fields.wallThickness?.includes('2,6'));
      expect('menge erkannt', !!result.fields.quantity?.includes('120'));
      expect('norm erkannt', !!result.fields.standard?.includes('EN 10216-5'));
      expect('liefertermin erkannt', result.fields.deliveryDate === '15.08.2026');
      expect('firma erkannt', !!result.fields.companyName?.includes('Mustermann'));
      break;
    case 'handwerker':
      expect('contact erkannt', !!result.fields.contactName?.includes('Jürgen'));
      expect('material S235', !!result.fields.material?.includes('S235'));
      expect('telefon erkannt', !!result.fields.phone);
      break;
    case 'maschinenbau':
      expect('firma AG erkannt', !!result.fields.companyName?.includes('Hoffmann'));
      expect('material Alu', !!result.fields.material?.toLowerCase().includes('alu'));
      expect('menge 500', !!result.fields.quantity?.includes('500'));
      expect('KW erkannt', !!result.fields.deliveryDate?.includes('KW 32'));
      break;
    case 'unvollstaendig':
      expect('hat fehlende felder', result.missingFields.length >= 3);
      break;
    case 'chaotisch':
      expect('email erkannt', result.fields.email === 'bauer-soehne@gmx.de');
      expect('firma KG erkannt', !!result.fields.companyName?.includes('Bauer'));
      expect('material v2a/1.4301', !!result.fields.material);
      break;
  }
}

// Regression: a bare date must not be captured as a phone number.
console.log(`\n──────────────────────────────────────────────`);
console.log('▶ Regression: Datum ist keine Telefonnummer');
{
  const r = ruleBasedParse(
    'Firma Test GmbH, Material Edelstahl 1.4301, Ø 40 x 2 mm, 50 Stück, Liefertermin 01.09.2026, t.test@test.de',
  );
  expect('telefon ist NICHT das Datum', r.fields.phone === null);
  expect('menge 50 Stück erkannt', !!r.fields.quantity?.includes('50'));
  expect('liefertermin 01.09.2026', r.fields.deliveryDate === '01.09.2026');
  expect('echte Nummer wird erkannt', ruleBasedParse('Tel: 0711 123456').fields.phone === '0711 123456');
}

console.log(`\n──────────────────────────────────────────────`);
if (failures === 0) {
  console.log('✅ Alle Parser-Checks bestanden.');
} else {
  console.log(`❌ ${failures} Check(s) fehlgeschlagen.`);
  process.exit(1);
}
