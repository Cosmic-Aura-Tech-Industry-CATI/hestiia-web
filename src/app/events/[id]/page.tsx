import EventDetail from '../../../views/EventDetail'

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <EventDetail eventId={id} />
}
