import MarkdownIt from 'markdown-it'
import texmath from 'markdown-it-texmath'
import katex from 'katex'
import 'katex/dist/katex.min.css'

const md = new MarkdownIt({
  html: false,
  linkify: true,
  breaks: true
})

md.use(texmath, {
  engine: katex,
  delimiters: 'dollars',
  katexOptions: {
    throwOnError: false,
    strict: false
  }
})

/**
 * Rewrite relative image URLs like `img/foo.png` to full base URL path.
 */
export function resolveAssetPath(path, courseId, chapterId) {
  if (!path) return ''
  if (/^(https?:|data:|\/)/.test(path)) return path
  const base = import.meta.env.BASE_URL || '/'
  if (courseId && chapterId) {
    return `${base}content/${courseId}/${chapterId}/${path.replace(/^\.\//, '')}`
  }
  return `${base}${path.replace(/^\.\//, '')}`
}

export function renderMarkdown(text, courseId = '', chapterId = '') {
  if (!text) return ''
  let processed = String(text)
  if (courseId && chapterId) {
    const base = import.meta.env.BASE_URL || '/'
    const prefix = `${base}content/${courseId}/${chapterId}/`
    processed = processed.replace(/!\[([^\]]*)\]\((?!https?:|data:|\/)([^)]+)\)/g, (_, alt, src) => {
      return `![${alt}](${prefix}${src.replace(/^\.\//, '')})`
    })
  }
  return md.render(processed)
}

export function renderInline(text, courseId = '', chapterId = '') {
  if (!text) return ''
  // For inline rendering with texmath support, render full markdown and strip outer single <p> if applicable
  const html = renderMarkdown(text, courseId, chapterId).trim()
  if (html.startsWith('<p>') && html.endsWith('</p>') && html.indexOf('<p>', 3) === -1) {
    return html.slice(3, -4)
  }
  return html
}
