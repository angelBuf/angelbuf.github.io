import { useEffect } from 'react'

const NAME = 'Anhelina Buftiak'

/** Sets the document title and meta description for the current page. */
export function useMeta(title, description) {
  useEffect(() => {
    document.title = title ? `${title} | ${NAME}` : `${NAME} | Graphic & brand designer`
    if (description) document.querySelector('meta[name="description"]')?.setAttribute('content', description)
  }, [title, description])
}
