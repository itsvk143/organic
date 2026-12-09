import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="mx-auto my-16 max-w-md text-center">
      <h1 className="text-4xl font-black text-[#0F2557]">404</h1>
      <p className="mt-2 text-sm text-slate-600">Page not found.</p>
      <Link
        to="/"
        className="mt-4 inline-block rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white"
      >
        Go Home
      </Link>
    </div>
  );
}
