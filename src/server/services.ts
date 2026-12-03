import { createServerFn } from '@tanstack/react-start'
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import contract from '../prisma/contract.json' with { type: 'json' }
import type { Contract } from '../prisma/contract'

function requireDatabaseUrl(): string {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL is required')
  return url
}

const connectionString = requireDatabaseUrl()

const db = postgres({
  contract: contractFromJson<Contract>(contract),
});

let connectionPromise: Promise<unknown> | undefined

function connectOnce() {
  return (connectionPromise ??= db.connect({url: connectionString}))
}


export const getServices = createServerFn({ method: 'GET'})
.handler(async () => {
  await connectOnce()
  const services = await db.orm.public.Service.all()
  return services.map(({ id, name, description, centPrice}) => ({
    id,
    name,
    description,
    centPrice
  }))

})