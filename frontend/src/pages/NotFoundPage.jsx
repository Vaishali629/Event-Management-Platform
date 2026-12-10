import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="empty-state">
      <h1>That page wandered off</h1>
      <p>Let's get you back to the events.</p>
      <Link className="button button-primary" to="/">Explore events</Link>
    </div>
  )
}
