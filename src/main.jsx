import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'

const posts = [
  ['a-slow-saturday', 'A slow Saturday', 'A quiet morning and a walk through the neighborhood.', 'I left my phone at home and walked to the bakery before the streets got busy.'],
  ['rainy-day-reading', 'Rainy day reading', 'A few pages and a cup of tea.', 'I spent the afternoon reading by the window while the rain kept time.'],
  ['the-window-garden', 'The window garden', 'Three pots are enough to get started.', 'Basil, mint, and thyme make the kitchen smell a little like summer.'],
]

function Post({ post: [id, title, excerpt, body] }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <article aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <p>{excerpt}</p>
      <p id={id + '-body'} hidden={!expanded}>{body}</p>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={id + '-body'}
        onClick={import.meta.env.VITE_DEMO_REGRESSION === '1' ? undefined : () => setExpanded(value => !value)}
      >
        {expanded ? 'Read less' : 'Read more'}
      </button>
    </article>
  )
}

createRoot(document.getElementById('root')).render(
  <main>
    <h1>Weekend Notes</h1>
    {posts.map(post => <Post key={post[0]} post={post} />)}
  </main>,
)
