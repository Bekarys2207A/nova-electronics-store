export default function withLoading(WrappedComponent) {
  function WithLoading({ loading, ...props }) {
    if (loading)
      return (
        <p className="kit-loading" role="status">
          Loading...
        </p>
      );
    return <WrappedComponent {...props} />;
  }
  WithLoading.displayName = `withLoading(${WrappedComponent.displayName || WrappedComponent.name || "Component"})`;
  return WithLoading;
}
