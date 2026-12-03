#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/0932368fb6b248253cf86f3b1950bbab6955e382feefb9ef25e012bc386cc279/contract';
import endContract from '../../snapshots/0932368fb6b248253cf86f3b1950bbab6955e382feefb9ef25e012bc386cc279/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/b2e19bb3f5b406c2f4d5f3a3ae0998d2e30e2289de6d10f01b3eaa5c2791f9ed/contract';
import startContract from '../../snapshots/b2e19bb3f5b406c2f4d5f3a3ae0998d2e30e2289de6d10f01b3eaa5c2791f9ed/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, placeholder } from '@prisma/orm-postgres/migration';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
 
const { sql: db, contract } = postgres({ contract: contractFromJson<End>(endContract) });

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.addColumn({
        schema: 'public',
        table: 'Service',
        column: col('centPrice', 'int4', { codecRef: { codecId: 'pg/int4@1' } }),
      }),
      this.dataTransform(contract, 'backfill-Service-centPrice', {
        backfillsColumn: { schema: 'public', table: 'Service', column: 'centPrice' },
        check: () => db.public.Service.select('id').where((f, fns) => fns.eq(f.centPrice, null)).limit(1),
        run: () => db.public.Service.update({centPrice: 10000}),
      }),
      this.setNotNull({ schema: 'public', table: 'Service', column: 'centPrice' }),
      this.addColumn({
        schema: 'public',
        table: 'Service',
        column: col('description', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.dataTransform(contract, 'backfill-Service-description', {
        backfillsColumn: { schema: 'public', table: 'Service', column: 'description' },
        check: () => db.public.Service.select('id').where((f, fns) => fns.eq(f.description, null)).limit(1),
        run: () => db.public.Service.update({description: 'Placeholder'}),
      }),
      this.setNotNull({ schema: 'public', table: 'Service', column: 'description' }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
