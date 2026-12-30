import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import useAuth from '../hooks/useAuth';
import AuthLayout from '../components/AuthLayout';
import PasswordField from '../components/PasswordField';

export default function Signup() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(name, email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  const footer = (
    <>
      <div className="flex items-center gap-3 text-sm text-ink-muted">
        <span className="h-px flex-1 bg-line" />
        Already have an account?
        <span className="h-px flex-1 bg-line" />
      </div>
      <Link to="/login" className="mt-4 flex h-12 items-center justify-center rounded-lg border-2 border-sage-700 font-semibold text-sage-700 transition-colors hover:bg-sage-50">
        Sign in instead
      </Link>
    </>
  );

  return (
    <AuthLayout
      eyebrow="Join Leafnote"
      title="Create your account"
      subtitle="It only takes a minute."
      footer={footer}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="name" className="text-sm font-medium">
            Full name <span className="text-danger">*</span>
          </label>
          <input
            id="name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Ayesha Khan"
            autoComplete="name"
            maxLength={50}
            required
            className="h-12 w-full rounded-lg border border-line bg-white px-4 focus:border-sage-500 focus:ring-2 focus:ring-sage-300 focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="email" className="text-sm font-medium">
            Email <span className="text-danger">*</span>
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
            className="h-12 w-full rounded-lg border border-line bg-white px-4 focus:border-sage-500 focus:ring-2 focus:ring-sage-300 focus:outline-none"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="password" className="text-sm font-medium">
            Password <span className="text-danger">*</span>
          </label>
          <PasswordField
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            minLength={6}
            autoComplete="new-password"
          />
          <p className="text-xs text-ink-muted">Use 6 or more characters.</p>
        </div>
        {error && (
          <p role="alert" className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
            {error}
          </p>
        )}
        <button type="submit" disabled={submitting} className="mt-1 h-12 rounded-lg bg-sage-700 font-semibold text-white transition-colors hover:bg-sage-800 disabled:opacity-60">
          {submitting ? 'Creating account...' : 'Create account'}
        </button>
      </form>
    </AuthLayout>
  );
}
