import React from 'react';

interface Props { resetKey: string; children: React.ReactNode }

/** Stops one broken page from blanking the whole site. */
export class ErrorBoundary extends React.Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() { return { failed: true }; }

  componentDidCatch(error: Error) {
    console.error(error);
    // After a deploy, open tabs ask for page files that no longer exist. Reload once to get the new ones.
    if (/dynamically imported module|Importing a module script|preload CSS/i.test(error.message)) {
      try {
        const last = Number(sessionStorage.getItem('chunk-reload') ?? 0);
        if (Date.now() - last > 30_000) {
          sessionStorage.setItem('chunk-reload', String(Date.now()));
          window.location.reload();
        }
      } catch { /* storage blocked: the Reload button still works */ }
    }
  }

  componentDidUpdate(previous: Props) {
    if (this.state.failed && previous.resetKey !== this.props.resetKey) this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="state-screen" role="alert">
        <h1>This page didn’t load</h1>
        <p>Check your connection, then reload to try again.</p>
        <button type="button" onClick={() => window.location.reload()}>Reload page</button>
      </div>
    );
  }
}
