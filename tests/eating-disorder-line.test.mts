// The eating-disorder helpline in the Emergency Exit list. Number and hours read on allianceforeatingdisorders.com on 2026-12-02. NEDA's old number is not to be listed.
import { readFileSync } from 'node:fs';
import { ok } from './helpers.mts';

const exit = readFileSync(new URL('../src/app/components/EmergencyExit.tsx', import.meta.url), 'utf8');
ok('the Emergency Exit list has the National Alliance for Eating Disorders helpline', /National Alliance for Eating Disorders/.test(exit) && /1-866-662-1235/.test(exit));
ok('it says the hours and does not present itself as a crisis line', /weekdays/.test(exit) && /not a crisis line/.test(exit));
ok('the old NEDA number is not listed', !/931-?2237/.test(exit));
