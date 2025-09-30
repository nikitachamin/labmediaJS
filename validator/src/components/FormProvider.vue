<script setup lang="ts">
import { provide } from "vue";
import { useFormValidation } from "@/composables/useFormValidation";
import type { FormConfig } from "@/composables/useFormValidation";
import { FormContextKey } from "./form-context";

const props = defineProps<{ config: FormConfig }>();
const emit = defineEmits<{ (e: "submit", values: Record<string, any>): void }>();

const { fields, isFormValid, setValue, touch, validateField, validateForm } =
  useFormValidation(props.config);

provide(FormContextKey, { fields, isFormValid, setValue, touch, validateField, validateForm });

function currentValues() {
  return Object.fromEntries(Object.entries(fields).map(([k, st]) => [k, st.value]));
}

async function onSubmit() {
  const ok = await validateForm();
  if (!ok) return;
  emit("submit", currentValues());
}
</script>

<template>
  <form @submit.prevent="onSubmit">
    <slot />
  </form>
</template>

<style scoped>
 form {
  max-width: 500px;
  margin: 100px auto;
  padding: 8px 0;
}
</style>