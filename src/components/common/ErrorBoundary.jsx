import { Component } from "react";

export default class ErrorBoundary extends Component {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError)
      return (
        <main className="empty-state" role="alert">
          <h1>Не получилось открыть страницу</h1>
          <p>Попробуй загрузить магазин ещё раз.</p>
          <a href="/" className="button button--primary">
            Открыть NOVA заново
          </a>
        </main>
      );
    return this.props.children;
  }
}
