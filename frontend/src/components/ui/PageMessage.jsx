export default function PageMessage({ children, error = false }) {
  return (
    <p className={error ? 'notice notice-error' : 'notice'} role={error ? 'alert' : 'status'}>
      {children}
    </p>
  )
}
