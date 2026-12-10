import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import EventCard from '../components/events/EventCard'
import PageMessage from '../components/ui/PageMessage'
import { getErrorMessage } from '../api'
import { listEvents } from '../services/eventService'

export default function HomePage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [form, setForm] = useState({
    q: searchParams.get('q') || '',
    location: searchParams.get('location') || '',
    from: searchParams.get('from') || '',
    to: searchParams.get('to') || '',
  })
  const [events, setEvents] = useState([])
  const [pagination, setPagination] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadEvents = useCallback(async (params = Object.fromEntries(searchParams.entries())) => {
    try {
      const { data } = await listEvents(params)
      setEvents(data.data.events)
      setPagination(data.data.pagination)
      setError('')
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }, [searchParams])

  useEffect(() => {
    loadEvents()
  }, [loadEvents])

  const submitSearch = (event) => {
    event.preventDefault()
    const values = Object.fromEntries(Object.entries(form).filter(([, value]) => value))
    setLoading(true)
    setError('')
    setSearchParams(values)
  }

  const changePage = (page) => {
    setLoading(true)
    setSearchParams({ ...Object.fromEntries(searchParams.entries()), page: String(page) })
  }

  return (
    <>
      <section className="hero-panel">
        <div className="hero-copy">
          <span className="eyebrow eyebrow-light">Make room for a good time</span>
          <h1>Find your next<br /><span>favorite thing.</span></h1>
          <p>Discover local gatherings, inspiring talks, and experiences worth sharing.</p>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="hero-ticket"><span>YOUR<br />NEXT<br />EVENT</span><i>✦</i></div>
          <span className="hero-spark spark-one">✦</span>
          <span className="hero-spark spark-two">✳</span>
        </div>
      </section>

      <section className="discover-section">
        <div className="section-heading">
          <div>
            <span className="eyebrow">The good stuff</span>
            <h2>Explore events</h2>
          </div>
          <p>Find the right plan for your calendar.</p>
        </div>
        <form className="search-panel" onSubmit={submitSearch}>
          <label>
            <span>Search events</span>
            <input
              value={form.q}
              onChange={(event) => setForm({ ...form, q: event.target.value })}
              placeholder="Try a title or keyword"
            />
          </label>
          <label>
            <span>Location</span>
            <input
              value={form.location}
              onChange={(event) => setForm({ ...form, location: event.target.value })}
              placeholder="City or online"
            />
          </label>
          <label>
            <span>From</span>
            <input
              type="date"
              value={form.from}
              onChange={(event) => setForm({ ...form, from: event.target.value })}
            />
          </label>
          <label>
            <span>To</span>
            <input
              type="date"
              value={form.to}
              onChange={(event) => setForm({ ...form, to: event.target.value })}
            />
          </label>
          <button className="button button-primary" type="submit">Search</button>
        </form>

        {error && <PageMessage error>{error}</PageMessage>}
        {loading ? <PageMessage>Finding events…</PageMessage> : (
          <>
            <div className="event-grid">
              {events.map((event) => <EventCard key={event._id} event={event} />)}
            </div>
            {events.length === 0 && (
              <div className="empty-state">
                <h3>No events found just yet</h3>
                <p>Try a different search or check back soon.</p>
              </div>
            )}
            {pagination?.pages > 1 && (
              <div className="pagination">
                <button
                  className="button button-outline"
                  disabled={pagination.page <= 1}
                  onClick={() => changePage(pagination.page - 1)}
                >
                  Previous
                </button>
                <span>Page {pagination.page} of {pagination.pages}</span>
                <button
                  className="button button-outline"
                  disabled={pagination.page >= pagination.pages}
                  onClick={() => changePage(pagination.page + 1)}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}
      </section>
    </>
  )
}
