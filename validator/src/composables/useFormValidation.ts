import { reactive, computed } from "vue";

export type Rule =
  | { regex: RegExp; message: string; stopOnFail?: boolean }
  | {
      test: (
        value: any,
        allValues: Record<string, any>
      ) => boolean | Promise<boolean>;
      message: string;
      stopOnFail?: boolean;
    };

export interface FieldConfig<T = any> {
  value: T;
  rules?: Rule[];
}

export type FormConfig = Record<string, FieldConfig>;

export interface FieldState<T = any> {
  value: T;
  errors: string[];
  valid: boolean;
  touched: boolean;
  dirty: boolean;
}

export function useFormValidation(formConfig: FormConfig) {
  const fields = reactive<Record<string, FieldState>>({});

  for (const name of Object.keys(formConfig)) {
    const f = formConfig[name];
    fields[name] = reactive<FieldState>({
      value: f.value,
      errors: [],
      valid: true,
      touched: false,
      dirty: false,
    });
  }

  function setValue(name: string, value: any) {
    if (!fields[name]) return;
    fields[name].value = value;
    fields[name].dirty = true;
  }

  function touch(name: string) {
    if (!fields[name]) return;
    fields[name].touched = true;
  }

  const allValues = () =>
    Object.fromEntries(Object.entries(fields).map(([k, st]) => [k, st.value]));

  async function runRule(
    rule: Rule,
    value: any
  ): Promise<{ ok: boolean; message?: string }> {
    if ("regex" in rule) {
      const ok = rule.regex.test(String(value ?? ""));
      return ok ? { ok } : { ok: false, message: rule.message };
    } else {
      const ok = await rule.test(value, allValues());
      return ok ? { ok } : { ok: false, message: rule.message };
    }
  }

  async function validateField(
    name: string,
    { stopOnFirst = true } = {}
  ): Promise<boolean> {
    const cfg = formConfig[name];
    const st = fields[name];
    if (!cfg || !st) return true;

    st.errors = [];
    st.valid = true;

    if (!cfg.rules?.length) return true;

    for (const rule of cfg.rules) {
      const res = await runRule(rule, st.value);
      if (!res.ok) {
        st.errors.push(res.message || "Invalid");
        st.valid = false;
        if (stopOnFirst || (rule as any).stopOnFail) break;
      }
    }
    return st.valid;
  }

  async function validateForm(options?: { stopOnFirst?: boolean }) {
    const names = Object.keys(formConfig);
    const results = await Promise.all(
      names.map((n) => validateField(n, options))
    );
    return results.every(Boolean);
  }

  function resetForm() {
    for (const name of Object.keys(formConfig)) {
      fields[name].value = formConfig[name].value;
      fields[name].errors = [];
      fields[name].valid = true;
      fields[name].touched = false;
      fields[name].dirty = false;
    }
  }

  const isFormValid = computed(() =>
    Object.values(fields).every((f) => f.valid)
  );

  return {
    fields,
    isFormValid,
    setValue,
    touch,
    validateField,
    validateForm,
    resetForm,
  };
}
