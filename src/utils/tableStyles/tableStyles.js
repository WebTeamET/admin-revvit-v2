export const tableStyles = {
  table: {
    style: {
      backgroundColor: '#ffffff',
      borderTopLeftRadius: '12px',
      borderTopRightRadius: '12px',
    },
  },
  header: {
    style: {
      display: 'none',
    },
  },
  headRow: {
    style: {
      backgroundColor: 'transparent',
      borderBottomWidth: '1px',
      borderBottomColor: '#e2e8f0',
      minHeight: '48px',
    },
  },
  headCells: {
    style: {
      paddingLeft: '16px',
      paddingRight: '16px',
      fontSize: '14px',
      fontWeight: '600',
      color: '#64748b',
    },
  },
  rows: {
    style: {
      backgroundColor: 'transparent',
      borderBottomWidth: '1px',
      borderBottomColor: '#e2e8f0',
      minHeight: '56px',
      transitionProperty: 'background-color',
      transitionDuration: '150ms',
      '&:hover': {
        backgroundColor: '#f1f5f9',
        cursor: 'pointer',
      },
    },
  },
  cells: {
    style: {
      paddingLeft: '16px',
      paddingRight: '16px',
      color: '#0f172a',
      fontSize: '14px',
    },
  },
  pagination: {
    style: {
      backgroundColor: 'transparent',
      borderTopWidth: '1px',
      borderTopColor: '#e2e8f0',
      color: '#64748b',
      fontSize: '13px',
    },
    pageButtonsStyle: {
      color: '#64748b',
      fill: '#64748b',
      '&:hover:not(:disabled)': {
        backgroundColor: '#f1f5f9',
      },
      '&:focus': {
        outline: 'none',
        backgroundColor: '#f1f5f9',
      },
    },
  },
}
