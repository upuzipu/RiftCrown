// Select the requested page before HTML reaches the browser, including preview.
export function renderPage(html, pathname) {
  const route = pathname.replace(/\/$/, '')
  if (route !== '/account' && route !== '/tournaments') return html
  const page = route.slice(1)
  const content = html.match(new RegExp(`<template id="${page}-page">([\\s\\S]*?)</template>`))?.[1]
  if (!content) throw new Error('Missing page template: ' + page)
  const title = page === 'account' ? 'Личный кабинет' : 'Турниры'
  return html
    .replace('<body>', `<body class="hub ${page}">`)
    .replace(/<main>[\s\S]*?<\/main>/, () => '<main>' + content + '</main>')
    .replace(/<title>.*?<\/title>/, `<title>${title} · Rift Crown</title>`)
    .replace(/href="#(home|about|schedule|prizes|faq|join)"/g, 'href="/#$1"')
    .replace(`href="${route}"`, `href="${route}" aria-current="page"`)
}
