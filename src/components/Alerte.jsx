export default function Alerte({ type = 'succes', children }) {
  if (!children) return null

  return (
    <p className={`alerte alerte--${type}`} role={type === 'erreur' ? 'alert' : 'status'}>
      {children}
    </p>
  )
}