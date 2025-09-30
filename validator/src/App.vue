<script setup lang="ts">
import FormProvider from "@/components/FormProvider.vue";
import FieldInput from "@/components/FieldInput.vue";
import FormSubmit from "@/components/FormSubmit.vue";
import type { FormConfig } from "@/composables/useFormValidation";

const config = {
  username: {
    value: "",
    rules: [
      { regex: /^[a-zA-Z0-9]+$/, message: "Только латиница и цифры" },
      { regex: /^.{4,12}$/, message: "Длина 4–12 символов" },
    ],
  },
  password: {
    value: "",
    rules: [
      {
        regex: /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,32}$/,
        message: "Пароль: A/a/0-9/символ, длина 8–32",
      },
    ],
  },
  confirm: {
    value: "",
    rules: [
      { test: (_v, all) => all.confirm === all.password, message: "Пароли не совпадают" },
    ],
  },
  bio:      { value: "", rules: [
    { test: v => v.length <= 500, message: "Не длиннее 500 символов" },
  ]},
  agree:    { value: false, rules: [
    { test: (v) => v === true, message: "Нужно согласиться" },
  ]},
};

function onSubmit(values: Record<string, any>) {
  console.log("submit", values);
}
</script>

<template>
  <FormProvider :config="config" @submit="onSubmit">
    <FieldInput name="username" label="Username" control="input"  placeholder="Nickname"/>
    <FieldInput name="password" label="Password" control="input" type="password" />
    <FieldInput name="confirm" label="Confirm" control="input" type="password" />
    <FieldInput name="bio"      label="О себе"   control="textarea" rows="5" placeholder="Коротко о себе..." />
    <FieldInput name="agree"    label="Согласен с условиями" control="checkbox" />
    <FormSubmit label="Отправить" />
  </FormProvider>
</template>