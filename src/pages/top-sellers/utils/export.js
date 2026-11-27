import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

export const exportdData = (
  type,
  data,
  fileName = 'Dashboard-Report',
  customHeaders,
  customKeys,
) => {
  // 1. Determine Headers and Body
  // If customHeaders are provided, use them. Otherwise, default to your original "Metric/Value"
  const tableHeaders = customHeaders
    ? [customHeaders]
    : [['Metric Label', 'Value']]

  const body = data.map((item) => {
    if (customKeys) {
      // Map based on provided keys (for multi-column tables)
      return customKeys.map((key) => item[key])
    }
    // Default fallback (for your KPI cards)
    return [item.label, item.value]
  })

  if (type === 'csv') {
    const csvContent = [
      tableHeaders[0].join(','),
      ...body.map((row) => row.join(',')),
    ].join('\n')

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    const url = URL.createObjectURL(blob)
    link.setAttribute('href', url)
    link.setAttribute('download', `${fileName}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  } else if (type === 'pdf') {
    const doc = new jsPDF()
    doc.setFontSize(18)
    doc.text(fileName.replace(/-/g, ' '), 14, 22)
    doc.setFontSize(11)
    doc.setTextColor(100)
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30)

    autoTable(doc, {
      startY: 35,
      head: tableHeaders,
      body: body,
      theme: 'grid',
      headStyles: { fillColor: [233, 32, 99] }, // Revvit Pink
      styles: { fontSize: 10, cellPadding: 4 },
      margin: { left: 14, right: 14 },
    })

    doc.save(`${fileName}.pdf`)
  }
}
