// nap094: test poprawki z audytu w app/www/handover-core.js – statystyki nie licza nieznanych statusow jako NaN
'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const PLIK=require.resolve('../www/handover-core.js');
const {statistics}=require(PLIK);

test('statystyki nie liczaja nieznanych statusow jako NaN',()=>{
  const dane={shifts:[{id:'s1',jobIds:['j1','j2','j3'],start:'2026-12-15',end:'2026-12-15'}],
    jobs:[{id:'j1',status:'reported',entryId:'e1'},{id:'j2',status:'watch'},{id:'j3',status:'nieznany'}],
    entries:[]};
  const s=statistics(dane,'s1');
  assert.equal(s.reported,1);
  assert.equal(s.fixed,0);
  assert.equal(s.outstanding,0);
  assert.equal(s.watch,1);
  assert.equal(s.nieznany,undefined);
  assert.ok(Object.values(s).every(v=>Number.isFinite(v)));
});

test('statystyki dla znanych statusow dzialaja bez zmian',()=>{
  const dane={shifts:[{id:'s1',jobIds:['j1','j2'],start:'2026-12-15',end:'2026-12-15'}],
    jobs:[{id:'j1',status:'reported',entryId:'e1'},{id:'j2',status:'fixed',entryId:'e2'}],
    entries:[]};
  const s=statistics(dane,'s1');
  assert.equal(s.reported,1);
  assert.equal(s.fixed,1);
  assert.equal(s.outstanding,0);
  assert.equal(s.watch,0);
});