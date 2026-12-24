import { Link } from 'react-router-dom';

export const NotFoundPage = () => (
  <div className="state-screen">
    <h1>Page not found</h1>
    <p>The link may be old or mistyped.</p>
    <Link to="/">Go to home</Link>
  </div>
);
