// Keep reusable display text and executable Python separate. Each authored
// example is also the first case in its test set.
export function pair(value) {
  const parts = value.split(' | ')
  if (parts.length !== 2 || parts.some(s => !s.trim())) throw Error('Incomplete translation: ' + value)
  return parts
}

export function chapter(n, title, intro, lessons, quiz) {
  return { n, title: pair(title), intro: pair(intro), lessons, quiz }
}
export function unit(title, body, example, ...tasks) {
  return { title: pair(title), body: pair(body), example, tasks }
}

export function exercise(title, prompt, starter, solution, tests, wrong, hint1, hint2, setup='') {
  return { title: pair(title), prompt: pair(prompt), starter, solution, tests, wrong,
    hints: [pair(hint1), pair(hint2)], ...(setup ? {setup} : {}) }
}

export function checks(cases) {
  return cases.map(([expr, expected, kind]) => {
    const condition = kind === 'near'
      ? 'abs(_got - (' + expected + ')) <= 1e-8'
      : kind === 'bool' ? '_got is ' + expected : '_got == ' + expected
    const message = JSON.stringify(expr + ' 應得 / expected ' + expected + '，實得 / got ')
    return '_got = ' + expr + '\nassert ' + condition + ', ' + message + ' + repr(_got)'
  }).join('\n')
}

const indent = code => code.split('\n').map(line => line ? '    ' + line : '').join('\n')

export function fn(title, signature, brief, solution, wrong, cases, hint1, hint2, scaffold='') {
  const name = signature.split('(')[0]
  const tests = cases.map(([args, expected, kind]) => [name + '(' + args + ')', expected, kind])
  const [zh,en] = pair(brief)
  const example = tests[0][0] + ' → ' + tests[0][1]
  const tolerance = cases.some(c => c[2] === 'near')
  const prompt = '寫出函數 ' + signature + '。' + zh + (tolerance ? '容許絕對誤差 1e-8。' : '') +
    '\n例　' + example + ' | Write ' + signature + '. ' + en +
    (tolerance ? ' Absolute tolerance is 1e-8.' : '') + '\nExample  ' + example
  const define = body => 'def ' + signature + ':\n' + indent(body)
  return exercise(title, prompt, define(scaffold || 'return ...'), define(solution),
    checks(tests), define(wrong), hint1, hint2)
}
