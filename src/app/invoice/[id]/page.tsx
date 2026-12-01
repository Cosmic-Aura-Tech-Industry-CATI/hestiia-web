import InvoicePage from '../../../views/InvoicePage'

export default async function CustomerInvoiceRoute({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return <InvoicePage identifier={id} />
}
