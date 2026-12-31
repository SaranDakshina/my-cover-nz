import { Link } from 'react-router-dom'
import { Kaka } from '../ui/Brand'
export default function NotFound() { return <div className="wrap page"><Kaka size={96} mood="wow" /><h1>That page isn’t here</h1><p>The link may be old. <Link to="/">Go to the calculators</Link>.</p></div> }
