import { createFileRoute } from "@tanstack/react-router"
import { getServices } from '../server/services'

type ServiceSearch = {
  serviceId?: number
}

export const Route = createFileRoute("/")({ 
  validateSearch: (search: Record<string, unknown>): ServiceSearch => {
    const serviceId = Number(search.serviceId)

    return Number.isInteger(serviceId) && serviceId > 0 ? {serviceId} : {}
  }, 
  loader: async () => {
    const services = await getServices()
    return services
  },
  component: Home 
  })

function Home() {
  const services = Route.useLoaderData()
  const { serviceId } = Route.useSearch()
  const selectedService = services.find((service) => serviceId === service.id)
  const navigate = Route.useNavigate()


  return (
    <main>
      <label htmlFor='services' className='sr-only'>Choose a service</label>
      <select 
        id='services'
        value={serviceId ?? '' }
        onChange={(event) => navigate({
          search: (prev) => ({
            ...prev,
            serviceId: Number(event.currentTarget.value)
          }),
        })}
        className='m-4 p-4 border border-black rounded-2xl'
      >
        <option value='' disabled>Choose a service</option>
        {services.map((service) => (
          <option key={service.id} value={service.id}>{service.name}</option>
        ))}
      </select>
      <div className='flex flex-wrap'>
        {services.map((service) => (
          <article key={service.id} className={`flex flex-col ${selectedService?.id === service.id ? 'border-2 border-black' : 'border border-gray-200'} rounded-xl w-60 h-fit m-4 p-4`}>
            <h2>{service.name}</h2>
            <p>{service.description}</p>
            <p>{(service.centPrice /100).toLocaleString('en-US', {
              style: 'currency',
              currency: 'USD',
            })}{' '}
            · 30 minutes
            </p>
          </article>
        ))}
      </div>
    </main>
  )
}
