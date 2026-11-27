import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

/**
 * Common Export Utility — exports ALL dashboard sections
 *
 * @param {string} type       - 'csv' or 'pdf'
 * @param {object} payload    - { itemsData, kpiCards, systemRevenue, sellers, userList, vehicleList }
 * @param {string} fileName   - Base name for the downloaded file
 */
export const exportDashboardData = (
  type,
  payload = {},
  fileName = 'Dashboard-Report',
) => {
  const {
    itemsData = [],
    kpiCards = [],
    systemRevenue = null,
    sellers = [],
    userList = [],
    vehicleList = [],
  } = payload

  if (type === 'csv') {
    const lines = []

    const addSection = (title, headers, rows) => {
      lines.push(title)
      if (headers && headers.length) lines.push(headers.join(','))
      rows.forEach((row) =>
        lines.push(
          row
            .map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`)
            .join(','),
        ),
      )
      lines.push('') // blank line between sections
    }

    // 1. KPI Cards
    addSection(
      'KPI Cards',
      [],
      kpiCards.map((c) => [c.label, c.value]),
    )

    // 2. System Revenue
    if (systemRevenue) {
      addSection(
        'System Revenue',
        ['Period', 'Gross', 'Net', 'Fees', 'Transactions'],
        [
          [
            'All-Time',
            `$${systemRevenue.allTime.gross.toFixed(2)}`,
            `$${systemRevenue.allTime.net.toFixed(2)}`,
            `$${systemRevenue.allTime.fees.toFixed(2)}`,
            systemRevenue.allTime.transactions,
          ],
          [
            'This Month',
            `$${systemRevenue.thisMonth.gross.toFixed(2)}`,
            '-',
            '-',
            systemRevenue.thisMonth.transactions,
          ],
        ],
      )
    }

    // 3. Vehicle & User Stats
    addSection(
      'Vehicle & User Stats',
      [],
      itemsData.map((i) => [i.label, i.value]),
    )

    // 4. Top Sellers
    if (sellers.length) {
      addSection(
        'Top Sellers',
        ['Rank', 'Name', 'Vehicles Sold', 'Revenue'],
        sellers.map((s) => [s.rank, s.name, s.count, s.revenue]),
      )
    }

    // 5. Latest Pending Users
    if (userList.length) {
      addSection(
        'Latest Pending Users',
        ['Email', 'Phone', 'Date', 'Verified'],
        userList.map((u) => [
          u.email,
          u.phone,
          u.created_at
            ? new Date(u.created_at).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })
            : '',
          u.is_admin_verified ? 'Yes' : 'No',
        ]),
      )
    }

    // 6. Latest Vehicles
    if (vehicleList.length) {
      addSection(
        'Latest Vehicles',
        ['VIN', 'Make', 'Model', 'Year', 'Status'],
        vehicleList.map((v) => [
          v.vin_number,
          v.make,
          v.model,
          v.year,
          v.status,
        ]),
      )
    }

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

    // ── Title ──────────────────────────────────────────────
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

    // 1. KPI Cards
    addTable(
      'KPI Cards',
      [],
      kpiCards.map((c) => [c.label, c.value]),
    )

    // 2. System Revenue
    if (systemRevenue) {
      addTable(
        'System Revenue',
        ['Period', 'Gross', 'Net', 'Fees', 'Transactions'],
        [
          [
            'All-Time',
            `$${systemRevenue.allTime.gross.toFixed(2)}`,
            `$${systemRevenue.allTime.net.toFixed(2)}`,
            `$${systemRevenue.allTime.fees.toFixed(2)}`,
            systemRevenue.allTime.transactions,
          ],
          [
            'This Month',
            `$${systemRevenue.thisMonth.gross.toFixed(2)}`,
            '—',
            '—',
            systemRevenue.thisMonth.transactions,
          ],
        ],
      )
    }

    // 3. Vehicle & User Stats
    addTable(
      'Vehicle & User Stats',
      [],
      itemsData.map((i) => [i.label, i.value]),
    )

    // 4. Top Sellers
    if (sellers.length) {
      addTable(
        'Top Sellers',
        ['Rank', 'Name', 'Vehicles Sold', 'Revenue'],
        sellers.map((s) => [s.rank, s.name, s.count, s.revenue]),
      )
    }

    // 5. Latest Pending Users
    if (userList.length) {
      addTable(
        'Latest Pending Users',
        ['Email', 'Phone', 'Date', 'Verified'],
        userList.map((u) => [
          u.email,
          u.phone,
          u.created_at
            ? new Date(u.created_at).toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })
            : '',
          u.is_admin_verified ? 'Yes' : 'No',
        ]),
      )
    }

    // 6. Latest Vehicles
    if (vehicleList.length) {
      addTable(
        'Latest Vehicles',
        ['VIN', 'Make', 'Model', 'Year', 'Status'],
        vehicleList.map((v) => [
          v.vin_number,
          v.make,
          v.model,
          v.year,
          v.status,
        ]),
      )
    }

    doc.save(`${fileName}.pdf`)
  }
}
