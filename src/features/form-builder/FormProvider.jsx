import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
} from "react";
import {
  createHistoryState,
  fieldTypes,
  reduceFormHistory,
  validateForm,
} from "./formReducer.js";

const FormContext = createContext(null);
let fallbackId = 0;
const newFieldId = () =>
  `field-${globalThis.crypto?.randomUUID?.() ?? `local-${++fallbackId}`}`;

export default function FormProvider({ children, reducer, initialFields }) {
  const historyReducer = useCallback(
    (history, action) => reduceFormHistory(history, action, reducer),
    [reducer],
  );
  const [history, dispatch] = useReducer(
    historyReducer,
    initialFields,
    createHistoryState,
  );
  const state = history.present;
  const addField = useCallback((type = "text") => {
    const id = newFieldId();
    const resolvedType = fieldTypes.includes(type) ? type : "text";
    dispatch({
      type: "ADD_FIELD",
      field: {
        id,
        label: "Новое поле",
        type: resolvedType,
        required: false,
        options: resolvedType === "select" ? ["Вариант 1", "Вариант 2"] : [],
      },
    });
    return id;
  }, []);
  const updateField = useCallback(
    (id, patch) => dispatch({ type: "UPDATE_FIELD", id, patch }),
    [],
  );
  const removeField = useCallback(
    (id) => dispatch({ type: "REMOVE_FIELD", id }),
    [],
  );
  const updateValue = useCallback(
    (id, value, inputError) =>
      dispatch({ type: "UPDATE_VALUE", id, value, inputError }),
    [],
  );
  const resetForm = useCallback(() => dispatch({ type: "RESET_FORM" }), []);
  const undo = useCallback(() => dispatch({ type: "UNDO" }), []);
  const redo = useCallback(() => dispatch({ type: "REDO" }), []);
  const submitForm = useCallback(
    (additionalErrors = {}) => {
      const errors = {
        ...validateForm(state.fields, state.values),
        ...additionalErrors,
      };
      const valid = Object.keys(errors).length === 0;
      dispatch(
        valid ? { type: "SUBMIT_FORM" } : { type: "SET_ERRORS", errors },
      );
      return valid;
    },
    [state.fields, state.values],
  );
  const value = useMemo(
    () => ({
      ...state,
      addField,
      updateField,
      removeField,
      updateValue,
      resetForm,
      submitForm,
      undo,
      redo,
      canUndo: history.past.length > 0,
      canRedo: history.future.length > 0,
      historyCounts: {
        past: history.past.length,
        future: history.future.length,
      },
    }),
    [
      state,
      addField,
      updateField,
      removeField,
      updateValue,
      resetForm,
      submitForm,
      undo,
      redo,
      history.past.length,
      history.future.length,
    ],
  );
  return <FormContext.Provider value={value}>{children}</FormContext.Provider>;
}

export function useForm() {
  const context = useContext(FormContext);
  if (!context)
    throw new Error("useForm необходимо использовать внутри FormProvider.");
  return context;
}
