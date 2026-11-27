import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

/**
 * Sales Report Export Utility
 *
 * @param {string} type           - 'csv' or 'pdf'
 * @param {Array}  data           - Monthly report rows
 * @param {string} fileName       - Base file name
 * @param {Array}  customHeaders  - Column headers for the monthly table
 * @param {Array}  customKeys     - Keys to extract from each monthly row
 * @param {Array}  salesData      - KPI summary cards [{ label, value, trend }]
 */
export const exportdData = (
  type,
  data,
  fileName = 'Dashboard-Report',
  customHeaders,
  customKeys,
  salesData = [],
) => {
  const monthlyHeaders = customHeaders || ['Metric Label', 'Value']
  const monthlyBody = data.map((item) =>
    customKeys ? customKeys.map((key) => item[key]) : [item.label, item.value],
  )

  if (type === 'csv') {
    const lines = []
    const escape = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`

    // Section 1: Sales Summary Cards
    if (salesData.length) {
      lines.push('Sales Summary')
      salesData.forEach((item) =>
        lines.push([escape(item.label), escape(item.value)].join(',')),
      )
      lines.push('')
    }

    // Section 2: Monthly Performance
    lines.push('Monthly Performance')
    lines.push(monthlyHeaders.join(','))
    monthlyBody.forEach((row) => lines.push(row.map(escape).join(',')))

    const blob = new Blob([lines.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    })
    const link = document.createElement('a')
    link.setAttribute('href', URL.createObjectURL(blob))
    link.setAttribute('download', `${fileName}.csv`)
    link.style.visibility = 'hidden'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  } else if (type === 'pdf') {
    const doc = new jsPDF()
    const PINK = [234, 53, 112]
    const GRAY = [100, 116, 139]

    let cursor = 22

    // Title
    doc.setFontSize(20)
    doc.setTextColor(...PINK)
    doc.text(fileName.replace(/-/g, ' '), 14, cursor)
    cursor += 8

    doc.setFontSize(10)
    doc.setTextColor(...GRAY)
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, cursor)
    cursor += 8

    const addTable = (title, head, body) => {
      doc.setFontSize(13)
      doc.setTextColor(...PINK)
      doc.text(title, 14, cursor)
      cursor += 4

      autoTable(doc, {
        startY: cursor,
        head: head && head.length ? [head] : [],
        body,
        theme: 'grid',
        headStyles: {
          fillColor: PINK,
          textColor: 255,
          fontStyle: 'bold',
          halign: 'right',
        },
        styles: { fontSize: 9, cellPadding: 3, halign: 'right' },
        columnStyles: { 0: { halign: 'right' } },
        alternateRowStyles: { fillColor: [253, 247, 249] },
        margin: { left: 14, right: 14 },
      })

      cursor = doc.lastAutoTable.finalY + 10
    }

    // Section 1: Sales Summary Cards
    if (salesData.length) {
      addTable(
        'Sales Summary',
        [],
        salesData.map((item) => [item.label, item.value]),
      )
    }

    // Section 2: Monthly Performance
    addTable('Monthly Performance', monthlyHeaders, monthlyBody)

    doc.save(`${fileName}.pdf`)
  }
}
