import { useContext } from "react";
export default function useRequiredContext(context, hookName) {
  const value = useContext(context);
  if (value === null)
    throw new Error(
      `${hookName} необходимо использовать внутри StoreProviders.`,
    );
  return value;
}
