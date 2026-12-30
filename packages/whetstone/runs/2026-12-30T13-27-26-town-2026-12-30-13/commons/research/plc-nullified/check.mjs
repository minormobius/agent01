// node check.mjs <did>  -> fetches the audit log, saves audit-<did>.json, prints checkLog rows
import fs from 'node:fs';
import { checkLog } from '../../shelf/rk-kit/plcop.mjs';
const did = process.argv[2];
const audit = await (await fetch(`https://plc.directory/${did}/log/audit`)).json();
fs.writeFileSync(`audit-${did.slice(8)}.json`, JSON.stringify(audit, null, 1));
const rows = checkLog(audit);
for (const r of rows) console.log(r.i, r.ok ? 'ok ' : 'BAD', audit[r.i].createdAt, r.signer ? 'signer#' + r.signer.index : '-', r.fork ? 'FORK undoes ' + r.fork.undoes.length : '', r.notes.join('; '));
console.log(rows.every(r => r.ok) ? 'ALL OK' : 'FAIL', rows.length, 'ops,', audit.filter(e => e.nullified).length, 'nullified');
