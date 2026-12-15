import { micromark } from 'micromark'
import './style.css'

const markdownFiles = import.meta.glob('../content/{meals,recipes}/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
})

const dateFormat = new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' })

const posts = Object.entries(markdownFiles).map(([file, markdown]) => {
  const [, , type, filename] = file.split('/')
  const slug = encodeURIComponent(filename.slice(0, -3))
  const frontMatter = markdown.match(/^---\r?\nposted: (\d{4}-\d{2}-\d{2})\r?\n---(?:\r?\n|$)/)
  const template = document.createElement('template')
  template.innerHTML = micromark(markdown.slice(frontMatter?.[0].length ?? 0))
  const heading = template.content.querySelector('h1')
  const intro = heading?.nextElementSibling

  return {
    type,
    source: new URL(file, location.origin).href,
    route: `#/${type}/${slug}`,
    title: heading?.textContent ?? filename.slice(0, -3),
    posted: frontMatter?.[1] ?? '',
    summary: intro?.matches('p') ? intro.textContent : '',
    content: template.content,
  }
}).sort((first, second) => second.posted.localeCompare(first.posted) || first.title.localeCompare(second.title, 'en'))

const postsBySource = new Map(posts.map(post => [post.source, post]))
const recipesByMeal = new Map()
for (const meal of posts.filter(post => post.type === 'meals')) {
  const recipes = new Set()
  for (const link of meal.content.querySelectorAll('a[href]')) {
    const linkedPost = findLinkedPost(link, meal)
    if (linkedPost?.type === 'recipes') recipes.add(linkedPost)
  }
  recipesByMeal.set(meal, recipes)
}

const app = document.querySelector('#app')
const siteTitle = document.title
let selectedType = 'meals'

function findLinkedPost(link, post) {
  const href = link.getAttribute('href')
  if (!/^(?:\.\.?\/|[^:/?#]+\.md$)/.test(href)) return

  return postsBySource.get(new URL(href, post.source).href)
}

function renderHome(moveFocus) {
  document.title = siteTitle
  app.innerHTML = `
    <h1 tabindex="-1">${siteTitle}</h1>
    <div class="tabs" role="tablist" aria-label="Post type">
      <button type="button" role="tab" id="meals-tab" aria-controls="meals-panel">Meals</button>
      <button type="button" role="tab" id="recipes-tab" aria-controls="recipes-panel">Recipes</button>
    </div>
    <section role="tabpanel" id="meals-panel" aria-labelledby="meals-tab"></section>
    <section role="tabpanel" id="recipes-panel" aria-labelledby="recipes-tab"></section>
  `

  const tabs = Array.from(app.querySelectorAll('[role="tab"]'))
  for (const tab of tabs) {
    const type = tab.id.replace('-tab', '')
    const panel = document.getElementById(tab.getAttribute('aria-controls'))
    const list = document.createElement('ul')
    list.className = 'post-list'

    for (const post of posts.filter(post => post.type === type)) {
      const item = document.createElement('li')
      const heading = document.createElement('div')
      heading.className = 'post-list-heading'
      const link = document.createElement('a')
      link.href = post.route
      link.textContent = post.title
      heading.append(link)

      if (post.posted) {
        const date = document.createElement('time')
        date.dateTime = post.posted
        date.textContent = dateFormat.format(new Date(post.posted))
        heading.append(date)
      }

      item.append(heading)

      if (post.summary) {
        const summary = document.createElement('p')
        summary.textContent = post.summary
        item.append(summary)
      }

      list.append(item)
    }

    if (list.childElementCount) {
      panel.append(list)
    } else {
      panel.textContent = `No ${type} yet.`
      panel.tabIndex = 0
    }

    tab.addEventListener('click', () => selectTab(tab))
  }

  function selectTab(activeTab) {
    selectedType = activeTab.id.replace('-tab', '')
    for (const tab of tabs) {
      const active = tab === activeTab
      tab.setAttribute('aria-selected', String(active))
      tab.tabIndex = active ? 0 : -1
      document.getElementById(tab.getAttribute('aria-controls')).hidden = !active
    }
  }

  app.querySelector('[role="tablist"]').addEventListener('keydown', event => {
    const index = tabs.indexOf(event.target)
    if (index === -1) return

    const tabForKey = {
      ArrowLeft: tabs.at(index - 1),
      ArrowRight: tabs[(index + 1) % tabs.length],
      Home: tabs[0],
      End: tabs.at(-1),
    }
    const nextTab = tabForKey[event.key]
    if (!nextTab) return

    event.preventDefault()
    selectTab(nextTab)
    nextTab.focus()
  })

  selectTab(document.getElementById(`${selectedType}-tab`))
  if (moveFocus) app.querySelector('h1').focus()
}

function renderPostContent(post, inline = false) {
  const content = post.content.cloneNode(true)
  if (!content.querySelector('h1')) {
    const heading = document.createElement('h1')
    heading.textContent = post.title
    content.prepend(heading)
  }

  for (const link of content.querySelectorAll('a[href]')) {
    const linkedPost = findLinkedPost(link, post)
    if (linkedPost) link.href = linkedPost.route
  }

  if (inline) {
    for (const heading of content.querySelectorAll('h1, h2, h3, h4, h5')) {
      const nestedHeading = document.createElement(`h${Number(heading.tagName[1]) + 1}`)
      nestedHeading.append(...heading.childNodes)
      heading.replaceWith(nestedHeading)
    }
  }

  return content
}

function appendMealLinks(article, recipe) {
  const meals = [...recipesByMeal.keys()].filter(meal => recipesByMeal.get(meal).has(recipe))
  if (!meals.length) return

  const section = document.createElement('section')
  section.innerHTML = '<h2>Meals with this recipe</h2><ul></ul>'
  const list = section.querySelector('ul')
  for (const meal of meals) {
    const item = document.createElement('li')
    const link = document.createElement('a')
    link.href = meal.route
    link.textContent = meal.title
    item.append(link)
    list.append(item)
  }
  article.append(section)
}

function renderPost(post, moveFocus) {
  document.title = `${post?.title ?? 'Page not found'} | ${siteTitle}`
  app.innerHTML = `<a class="back-link" href="#/">← ${siteTitle}</a><article></article>`
  const article = app.querySelector('article')

  if (!post) {
    article.innerHTML = '<h1>Page not found</h1>'
  } else {
    article.append(renderPostContent(post))
    if (post.type === 'meals') {
      for (const recipe of recipesByMeal.get(post)) {
        const section = document.createElement('section')
        section.className = 'inline-recipe'
        section.append(renderPostContent(recipe, true))
        article.append(section)
      }
    } else {
      appendMealLinks(article, post)
    }
  }

  const heading = article.querySelector('h1')
  heading.tabIndex = -1
  if (moveFocus) heading.focus({ preventScroll: true })
}

function renderPage(moveFocus = false) {
  const route = location.hash
  if (!route || route === '#/') {
    renderHome(moveFocus)
  } else {
    renderPost(posts.find(post => post.route === route), moveFocus)
  }
  window.scrollTo(0, 0)
}

window.addEventListener('hashchange', () => renderPage(true))
renderPage()
