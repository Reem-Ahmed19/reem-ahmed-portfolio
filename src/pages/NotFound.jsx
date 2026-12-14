import { Link } from 'react-router-dom'
import { Script } from '../components/ui/Script'

export default function NotFound({ what = 'page' }) {
  return (
    <div className="page notfound">
      <div className="nf-disc" aria-hidden>
        <span>404</span>
      </div>
      <div className="has-script">
        <h1 className="nf-title" data-text="DISC NOT FOUND">DISC NOT FOUND</h1>
        <Script text="oops, scratched" immediate delay={0.6} className="script-title" />
      </div>
      <p className="page-intro">This {what} isn’t in the drive. Maybe it got scratched.</p>
      <div className="about-links">
        <Link to="/" className="btn btn-pink">Back to the desk</Link>
        <Link to="/work" className="btn">Browse all work</Link>
      </div>
    </div>
  )
}
