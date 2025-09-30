<script setup lang="ts">
import { inject, computed } from "vue";
import { FormContextKey } from "./form-context";

const { label = "Отправить" } = defineProps<{ label?: string }>();

const ctx = inject(FormContextKey);
if (!ctx) {
  throw new Error("FormSubmit must be inside <FormProvider>.");
}

const disabled = computed(() => !ctx.isFormValid.value);
</script>

<template>
  <button type="submit" :disabled="disabled">
    {{ label }}
  </button>
</template>

<style scoped>

</style>