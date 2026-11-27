import { useEffect, useRef } from 'react'
import Quill from 'quill'
import 'quill/dist/quill.snow.css'
import PropTypes from 'prop-types'

const QuillEditor = ({ value, onChange, className = '' }) => {
  const containerRef = useRef(null)
  const quillRef = useRef(null)

  useEffect(() => {
    const container = containerRef.current
    const editorEl = document.createElement('div')
    container.appendChild(editorEl)

    const quill = new Quill(editorEl, {
      theme: 'snow',
      modules: {
        toolbar: [
          [{ header: [1, 2, 3, false] }],
          ['bold', 'italic', 'underline', 'strike'],
          [{ list: 'ordered' }, { list: 'bullet' }],
          ['link'],
          ['clean'],
        ],
      },
    })

    quillRef.current = quill
    quill.root.style.minHeight = '300px'

    quill.on('text-change', (_delta, _oldDelta, source) => {
      if (source === 'user') {
        onChange?.(quill.root.innerHTML)
      }
    })

    return () => {
      quillRef.current = null
      container.innerHTML = ''
    }
  }, [])

  useEffect(() => {
    if (!quillRef.current) return
    const quill = quillRef.current
    const current = quill.root.innerHTML
    const next = value || ''
    if (next !== current) {
      quill.clipboard.dangerouslyPasteHTML(next)
    }
  }, [value])

  return <div ref={containerRef} className={className} />
}

QuillEditor.propTypes = {
  value: PropTypes.string,
  onChange: PropTypes.func,
  className: PropTypes.string,
}

export default QuillEditor
