function task() { return publicTask || { title, group, n: refs.length, values: refs.map(r => Object.fromEntries(fields.filter(([k]) => given[k]).map(([k]) => [k, r[k]]))), graded, given, strict: cfg.strict, id: 'DEMO' }; }
function empty() { return Array.from({ length: task().n }, (_, i) => Object.fromEntries(fields.map(([k]) => [k, task().values[i]?.[k] ?? '']))); }
function demo() { let a = refs.map(r => Object.fromEntries(fields.map(([k]) => [k, r[k]]))); a[0].from = '02178934'; a[0].to = '02298899'; a[0].angle = '343'; a[0].distance = '120'; a[1].angle = '55'; a[2].from = '02458913'; a[3].mark = 'RC99'; return a; }
answers = empty();
subs = [{ name: 'Izglītojamais A', group: 'VAM-1', answers: demo(), id: 'DEMO-01', events: [] }];
