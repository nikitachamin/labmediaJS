<script setup lang="ts">
import { inject, computed } from "vue";
import { FormContextKey } from "./form-context";

const props = defineProps<{
  name: string;
  label: string;
  control?: "input" | "textarea" | "checkbox";
  type?: string;
  placeholder?: string;
  rows?: number;
}>();

const ctrl = computed(() => props.control ?? "input");

const ctx = inject(FormContextKey);
if (!ctx) throw new Error("FieldInput must be inside <FormProvider>.");

const state = computed(() => ctx.fields[props.name]);

function updateFromEvent(e: Event) {
  const el = e.target as HTMLInputElement | HTMLTextAreaElement;
  const v =
    ctrl.value === "checkbox"
      ? (el as HTMLInputElement).checked
      : el.value;
  ctx.setValue(props.name, v);
}

async function onBlur() {
  ctx.touch(props.name);
  await ctx.validateField(props.name);
}
</script>

<template>
  <label
    class="field"
    :class="{
      'field--invalid': !!state?.errors?.length,
      'field--touched': !!state?.touched,
      'field--checkbox': ctrl === 'checkbox'
    }"
  >
    <template v-if="ctrl === 'checkbox'">
      <input
        class="field__checkbox"
        type="checkbox"
        :checked="Boolean(state?.value)"
        :aria-invalid="!!state?.errors?.length"
        :aria-describedby="state?.errors?.length ? `err-${name}` : undefined"
        @change="updateFromEvent"
        @blur="onBlur"
      />
      <span class="field__label field__label--inline">{{ label }}</span>
    </template>

    <template v-else-if="ctrl === 'textarea'">
      <span class="field__label">{{ label }}</span>
      <textarea
        class="field__input field__textarea"
        :rows="rows ?? 4"
        :placeholder="placeholder"
        :value="state?.value ?? ''"
        :aria-invalid="!!state?.errors?.length"
        :aria-describedby="state?.errors?.length ? `err-${name}` : undefined"
        @input="updateFromEvent"
        @blur="onBlur"
      />
    </template>

    <template v-else>
      <span class="field__label">{{ label }}</span>
      <input
        class="field__input"
        :type="type || 'text'"
        :value="state?.value ?? ''"
        :placeholder="placeholder"
        :aria-invalid="!!state?.errors?.length"
        :aria-describedby="state?.errors?.length ? `err-${name}` : undefined"
        @input="updateFromEvent"
        @blur="onBlur"
      />
    </template>

    <small
      v-if="state?.errors?.[0]"
      :id="`err-${name}`"
      class="field__error"
      role="alert"
    >
      {{ state.errors[0] }}
    </small>
  </label>
</template>

<style scoped>
 .field {
  width: 100%;
  max-width: 360px;
  margin: 12px auto;
  display: grid;
  gap: 6px;
  align-items: start;
  font-size: 14px;
  line-height: 1.4;
}

.field__label {
  color: #475569;
  font-weight: 500;
}

.field__input,
.field__textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  background: #f8fafc;
  color: #0f172a;
  transition: border-color .15s ease, box-shadow .15s ease, background .15s ease;
}

.field__textarea {
  min-height: 96px;
  resize: vertical;
}

.field__input::placeholder,
.field__textarea::placeholder {
  color: #94a3b8;
}

.field__input:focus,
.field__textarea:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37,99,235,.15);
  background: #ffffff;
}

.field--checkbox {
  grid-template-columns: auto 1fr;
  column-gap: 10px;
}

.field__label--inline { align-self: center; }

.field__checkbox {
  width: 18px;
  height: 18px;
  margin-top: 2px;
  accent-color: #2563eb;
}

.field__error {
  color: #dc2626;
  font-size: 13px;
  margin-top: 2px;
}

.field--invalid .field__input,
.field--invalid .field__textarea {
  border-color: #dc2626;
  box-shadow: 0 0 0 3px rgba(220,38,38,.12);
}
</style>
