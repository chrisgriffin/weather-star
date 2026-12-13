/** The words broken into lines of at most `columns`, a longer word split. */
export function wrap(words: string, columns: number) {
  const lines: string[] = []
  let line = ""
  for (let word of words.split(/\s+/).filter(Boolean)) {
    while (word.length > columns) {
      if (line) lines.push(line)
      lines.push(word.slice(0, columns))
      word = word.slice(columns)
      line = ""
    }
    if (line && line.length + 1 + word.length > columns) {
      lines.push(line)
      line = word
    } else line = line ? `${line} ${word}` : word
  }
  if (line) lines.push(line)
  return lines
}
