import type { TenantInvoice } from '@/modules/superadmin/types'

const MONTHS = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]

export const formatCurrency = (
  value: number,
  currency: 'USD' | 'PEN' = 'USD',
) => {
  const amount = Number.isFinite(value) ? value : 0
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

export const formatNumber = (value: number) =>
  new Intl.NumberFormat('en-US').format(Number.isFinite(value) ? value : 0)

export const formatPercent = (value: number, digits = 1) =>
  `${Number.isFinite(value) ? value.toFixed(digits) : '0.0'}%`

export const formatDate = (value?: string | Date | null) => {
  if (!value) return '—'
  const date = typeof value === 'string' ? new Date(`${value.slice(0, 10)}T12:00:00`) : value
  if (Number.isNaN(date.getTime())) return '—'
  return `${String(date.getDate()).padStart(2, '0')} ${MONTHS[date.getMonth()]?.slice(0, 3)} ${date.getFullYear()}`
}

export const formatDateTime = (value?: string | null) => {
  if (!value) return 'Sin acceso'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Sin acceso'
  const time = date.toLocaleTimeString('es-PE', { hour: '2-digit', minute: '2-digit' })
  return `${formatDate(date)} · ${time}`
}

export const monthLabel = (period: string) => {
  const [year, month] = period.split('-').map(Number)
  if (!year || !month) return period
  return `${MONTHS[month - 1]} ${year}`
}

export const monthOptions = (count = 12) => {
  const options: { value: string; label: string }[] = []
  const now = new Date()
  for (let index = 0; index < count; index += 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - index, 1)
    const value = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
    options.push({ value, label: monthLabel(value) })
  }
  return options
}

export const initials = (name: string) => {
  const parts = name
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean)
  return `${parts[0]?.[0] ?? ''}${parts[1]?.[0] ?? ''}`.toUpperCase() || '??'
}

export const variationLabel = (value: number) =>
  `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`

export const downloadCsv = (
  filename: string,
  headers: string[],
  rows: (string | number)[][],
) => {
  const escape = (value: string | number) => {
    const text = String(value ?? '')
    return `"${text.replace(/"/g, '""')}"`
  }
  const content = [headers, ...rows]
    .map((row) => row.map(escape).join(','))
    .join('\r\n')
  const blob = new Blob([`\uFEFF${content}`], {
    type: 'text/csv;charset=utf-8;',
  })
  triggerDownload(blob, filename)
}

export const downloadXlsx = async (
  filename: string,
  sheetName: string,
  headers: string[],
  rows: (string | number)[][],
) => {
  const XLSX = await import('xlsx')
  const sheet = XLSX.utils.aoa_to_sheet([headers, ...rows])
  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, sheet, sheetName)
  XLSX.writeFile(workbook, filename)
}

export const downloadInvoicePdf = async (invoice: TenantInvoice) => {
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const primary = '#00236f'
  doc.setFillColor(primary)
  doc.rect(0, 0, 595, 90, 'F')
  doc.setTextColor('#ffffff')
  doc.setFontSize(20)
  doc.text('EduAgenda', 40, 42)
  doc.setFontSize(10)
  doc.text('Comprobante de facturación SaaS', 40, 62)

  doc.setTextColor('#0b1c30')
  doc.setFontSize(16)
  doc.text('Factura de servicios', 40, 130)
  doc.setFontSize(10)
  doc.text(`N° ${invoice.documentNumber ?? '—'}`, 40, 150)
  doc.text(`Periodo: ${monthLabel(invoice.period)}`, 40, 166)

  doc.setFontSize(12)
  doc.text('Institución', 40, 210)
  doc.setFontSize(10)
  doc.text(invoice.tenantName, 40, 228)
  doc.text(invoice.subdomain, 40, 244)

  const rows: [string, string][] = [
    ['Alumnos facturados', String(invoice.students)],
    ['Tarifa por alumno', formatCurrency(invoice.rate)],
    ['Monto facturado', formatCurrency(invoice.amount)],
    ['Estado', invoice.status === 'paid' ? 'Pagado' : invoice.status === 'overdue' ? 'Vencido' : 'Pendiente'],
    ['Emitida', formatDate(invoice.issuedAt)],
    ['Vencimiento', formatDate(invoice.dueAt)],
    ['Fecha de pago', invoice.paidAt ? formatDate(invoice.paidAt) : '—'],
    ['Método', invoice.method ?? '—'],
    ['Referencia', invoice.reference ?? '—'],
  ]

  let y = 290
  for (const [label, value] of rows) {
    doc.setTextColor('#444651')
    doc.text(label, 40, y)
    doc.setTextColor('#0b1c30')
    doc.text(value, 260, y)
    doc.setDrawColor('#e5eeff')
    doc.line(40, y + 8, 555, y + 8)
    y += 26
  }

  doc.setTextColor('#444651')
  doc.setFontSize(8)
  doc.text(
    'Documento generado desde la consola de superadministración de EduAgenda.',
    40,
    790,
  )
  doc.save(`factura-${invoice.tenantId}-${invoice.period}.pdf`)
}

const triggerDownload = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}
