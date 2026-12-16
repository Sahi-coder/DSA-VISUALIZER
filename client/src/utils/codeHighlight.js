const COMMON_KEYWORDS = new Set([
  'for',
  'while',
  'if',
  'elif',
  'else',
  'return',
  'break',
  'continue',
  'class',
  'public',
  'private',
  'static',
  'def',
  'import',
  'from',
  'using',
  'namespace',
  'const',
  'new',
  'true',
  'false',
  'True',
  'False',
  'None',
  'null',
  'nullptr',
  'and',
  'or',
  'not',
  'in',
  'range',
  'len',
  'auto',
  'void',
  'swap',
  'throw',
  'struct',
])

const TYPE_WORDS = new Set([
  'int',
  'long',
  'double',
  'float',
  'bool',
  'boolean',
  'char',
  'String',
  'string',
  'vector',
  'size_t',
  'std',
  'List',
  'ArrayList',
  'HashMap',
  'Map',
  'Set',
  'HashSet',
  'Queue',
  'PriorityQueue',
  'ArrayDeque',
  'Arrays',
  'Math',
  'Collections',
  'System',
  'deque',
  'queue',
  'stack',
  'set',
  'unordered_map',
  'unordered_set',
  'Deque',
  'Node',
])

export const CODE_TOKEN_CLASSES = {
  comment: 'italic text-slate-600 dark:text-slate-400',
  string: 'text-emerald-800 dark:text-emerald-300',
  number: 'text-amber-800 dark:text-amber-300',
  keyword: 'font-semibold text-indigo-700 dark:text-indigo-300',
  type: 'text-teal-800 dark:text-teal-300',
  plain: 'text-slate-800 dark:text-slate-200',
}

/**
 * Splits a single line of C++, Java, or Python code into calm syntax-highlight tokens.
 */
export function tokenizeCodeLine(line = '', language = 'cpp') {
  if (!line) {
    return [{ text: '', type: 'plain' }]
  }

  const tokens = []
  const commentPrefix = language === 'python' ? '#' : '//'
  let index = 0

  while (index < line.length) {
    if (line.startsWith(commentPrefix, index)) {
      tokens.push({ text: line.slice(index), type: 'comment' })
      break
    }

    const ch = line[index]

    // Quoted strings ("..." or '...')
    if (ch === '"' || ch === "'") {
      const quote = ch
      let end = index + 1
      while (end < line.length) {
        if (line[end] === '\\' && end + 1 < line.length) {
          end += 2
          continue
        }
        if (line[end] === quote) {
          end += 1
          break
        }
        end += 1
      }
      tokens.push({ text: line.slice(index, end), type: 'string' })
      index = end
      continue
    }

    // Numbers
    if (/[0-9]/.test(ch) && (index === 0 || !/[A-Za-z0-9_]/.test(line[index - 1]))) {
      let end = index + 1
      while (end < line.length && /[0-9._]/.test(line[end])) {
        end += 1
      }
      tokens.push({ text: line.slice(index, end), type: 'number' })
      index = end
      continue
    }

    // Identifiers, keywords, and types
    if (/[A-Za-z_]/.test(ch)) {
      let end = index + 1
      while (end < line.length && /[A-Za-z0-9_]/.test(line[end])) {
        end += 1
      }
      const word = line.slice(index, end)
      let type = 'plain'
      if (COMMON_KEYWORDS.has(word)) {
        type = 'keyword'
      } else if (TYPE_WORDS.has(word)) {
        type = 'type'
      }
      tokens.push({ text: word, type })
      index = end
      continue
    }

    // Punctuation or whitespace batch
    let end = index + 1
    while (
      end < line.length &&
      !line.startsWith(commentPrefix, end) &&
      line[end] !== '"' &&
      line[end] !== "'" &&
      !/[A-Za-z0-9_]/.test(line[end])
    ) {
      end += 1
    }
    tokens.push({ text: line.slice(index, end), type: 'plain' })
    index = end
  }

  return tokens
}
