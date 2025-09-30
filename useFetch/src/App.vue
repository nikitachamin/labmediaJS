<script setup lang="ts">
import { ref, computed } from "vue";
import { useFetch } from "@/composables/useFetch";

const baseUrl = "https://jsonplaceholder.typicode.com/todos/";
const id = ref(1);
const url = computed(() => baseUrl + id.value);

const { data, error, status, loading, ok, retry } = useFetch<any>(url);

type CreateTodoResp = { id: number; title: string; userId: number; completed?: boolean };
const newTitle = ref("");
const { 
  data: created, 
  error: createError, 
  status: createStatus, 
  loading: creating, 
  execute: createTodo 
} = useFetch<CreateTodoResp>("https://jsonplaceholder.typicode.com/posts", {
  method: "POST",
  immediate: false,
});


async function submitCreate() {
  if (!newTitle.value.trim()) return;
  await createTodo({
    body: { title: newTitle.value.trim(), userId: 1, completed: false },
  });
}

const { 
  error: deleteError, 
  status: deleteStatus, 
  loading: deleting, 
  execute: deleteTodo 
} = useFetch<unknown>(computed(() => baseUrl + id.value), {
  method: "DELETE",
  immediate: false,
});

async function removeCurrent() {
  await deleteTodo();
}
</script>

<template>
  <div class="demo">
    <section class="card">
      <div class="row row--space">
        <span class="muted">Load post id:</span>
        <div class="btn-group">
          <button class="btn btn--ghost" v-for="i in 5" :key="i" @click="id = i">
            {{ i }}
          </button>
        </div>
      </div>

      <div v-if="loading" class="muted">Loading...</div>

      <div v-else-if="error" class="alert alert--error">
        Oops! Error: {{ error }} (status: {{ status ?? '—' }})
        <div class="row">
          <button class="btn btn--primary" @click="retry">Retry</button>
        </div>
      </div>

      <div v-else-if="ok">
        <p class="title">Data loaded:</p>
        <pre class="code">{{ JSON.stringify(data, null, 2) }}</pre>
      </div>

      <div v-else class="muted">Нет данных</div>
    </section>

    <section class="card">
      <h3 class="h3">Create (POST)</h3>
      <div class="row">
        <input class="input" v-model="newTitle" placeholder="Todo title..." />
        <button class="btn btn--primary" @click="submitCreate" :disabled="creating || !newTitle.trim()">
          Create
        </button>
      </div>

      <div v-if="creating" class="muted">Creating…</div>
      <div v-else-if="createError" class="alert alert--error">
        Error: {{ createError }} (status: {{ createStatus ?? '—' }})
      </div>
      <div v-else-if="created">
        <strong>Created:</strong>
        <pre class="code">{{ JSON.stringify(created, null, 2) }}</pre>
      </div>
    </section>

    <section class="card">
      <h3 class="h3">Delete (DELETE)</h3>
      <p class="muted">Удалить текущий todo с id = {{ id }}</p>
      <div class="row">
        <button class="btn btn--danger" @click="removeCurrent" :disabled="deleting">Delete</button>
      </div>

      <div v-if="deleting" class="muted">Deleting…</div>
      <div v-else-if="deleteError" class="alert alert--error">
        Error: {{ deleteError }} (status: {{ deleteStatus ?? '—' }})
      </div>
      <div v-else-if="deleteStatus" class="alert alert--ok">
        Удалено. HTTP status: {{ deleteStatus }}
      </div>
    </section>
  </div>
</template>


<style scoped>
.demo {
  width: 700px;
  margin: 24px auto;
  display: grid;
  gap: 16px;
}


.card {
  width: 100%;
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 14px;
  padding: 14px;
  box-shadow: 0 6px 18px rgba(2, 6, 23, 0.04);
}

.h3 {
  margin: 0 0 10px;
  font-size: 16px;
  line-height: 1.2;
  color: #0f172a;
}
.muted {
  color: #64748b;
  font-size: 14px;
}

.row {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: wrap;
}
.row--space {
  justify-content: space-between;
}
.btn-group {
  display: flex;
  gap: 6px;
}


.btn {
  appearance: none;
  border: 1px solid transparent;
  border-radius: 10px;
  padding: 8px 12px;
  font-size: 14px;
  line-height: 1.2;
  cursor: pointer;
  transition: transform .06s ease, box-shadow .15s ease, background .15s ease, border-color .15s ease;
}
.btn:disabled { opacity: .6; cursor: not-allowed; transform: none; }

.btn--primary {
  background: #2563eb;
  color: #fff;
  box-shadow: 0 6px 16px rgba(37, 99, 235, .18);
}
.btn--primary:hover:not(:disabled) { filter: brightness(1.03); transform: translateY(-1px); }

.btn--danger {
  background: #ef4444;
  color: #fff;
  box-shadow: 0 6px 16px rgba(239, 68, 68, .18);
}
.btn--danger:hover:not(:disabled) { filter: brightness(1.03); transform: translateY(-1px); }

.btn--ghost {
  background: #f8fafc;
  color: #0f172a;
  border-color: #e5e7eb;
}
.btn--ghost:hover:not(:disabled) { background: #eef2f7; }


.input {
  flex: 1 1 auto;
  min-width: 180px;
  padding: 10px 12px;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  background: #f8fafc;
  color: #0f172a;
  font-size: 14px;
  transition: border-color .15s ease, box-shadow .15s ease, background .15s ease;
}
.input::placeholder { color: #94a3b8; }
.input:focus {
  outline: none;
  border-color: #2563eb;
  box-shadow: 0 0 0 3px rgba(37,99,235,.15);
  background: #fff;
}

.alert {
  border: 1px solid transparent;
  border-radius: 10px;
  padding: 10px 12px;
  font-size: 14px;
}
.alert--error {
  color: #b91c1c;
  background: #fef2f2;
  border-color: #fecaca;
}
.alert--ok {
  color: #166534;
  background: #f0fdf4;
  border-color: #bbf7d0;
}

.title { margin: 6px 0; font-weight: 600; }

.code {
  margin: 8px 0 0;
  padding: 10px 12px;
  background: #f8fafc;
  border: 1px solid #e5e7eb;
  border-radius: 10px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace;
  font-size: 12px;
  line-height: 1.5;
  max-height: 260px;
  overflow: auto;
}
</style>