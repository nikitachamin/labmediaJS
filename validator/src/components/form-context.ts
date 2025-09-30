import type { InjectionKey, ComputedRef } from "vue";
import type { FieldState, FormConfig } from "@/composables/useFormValidation";

export type FormContext = {
  fields: Record<string, FieldState>;
  isFormValid: ComputedRef<boolean>;
  setValue: (name: string, value: any) => void;
  touch: (name: string) => void;
  validateField: (name: string) => Promise<boolean>;
  validateForm: () => Promise<boolean>;
};

export const FormContextKey: InjectionKey<FormContext> = Symbol("FormContext");
