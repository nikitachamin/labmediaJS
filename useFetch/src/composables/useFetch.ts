import { ref, computed, isRef, unref, watchEffect, MaybeRef } from "vue";

type Method = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type UseFetchOptions = {
  method?: Method;
  headers?: Record<string, string>;
  body?: unknown;
  immediate?: boolean;
};

export function useFetch<T = unknown>(
  url: string | MaybeRef<string>,
  opts: UseFetchOptions = {}
) {
  const data = ref<T | null>(null);
  const error = ref<string | null>(null);
  const status = ref<number | null>(null);
  const loading = ref(false);

  const ok = computed(
    () => status.value != null && status.value >= 200 && status.value < 300
  );
  const success = computed(() => ok.value && !loading.value && !error.value);

  let controller: AbortController | null = null;

  function cancel() {
    controller?.abort();
    controller = null;
  }

  async function execute(override?: UseFetchOptions): Promise<T | null> {
    const method = (
      override?.method ??
      opts.method ??
      "GET"
    ).toUpperCase() as Method;
    const headers: Record<string, string> = {
      ...(opts.headers || {}),
      ...(override?.headers || {}),
    };
    const body = override?.body ?? opts.body;

    const init: RequestInit = { method, headers };

    if (method !== "GET" && body != null) {
      if (body instanceof FormData || body instanceof Blob) {
        init.body = body as any;
      } else {
        init.body = JSON.stringify(body);
        if (!headers["Content-Type"])
          headers["Content-Type"] = "application/json";
      }
      if (!headers["Accept"]) headers["Accept"] = "application/json";
    }

    cancel();
    controller = new AbortController();
    init.signal = controller.signal;

    loading.value = true;
    data.value = null;
    error.value = null;
    status.value = null;

    try {
      const res = await fetch(unref(url), init);
      status.value = res.status;

      const text = await res.text();
      let payload: any = null;
      try {
        payload = text ? JSON.parse(text) : null;
      } catch {
        payload = text;
      }

      if (!res.ok) {
        error.value =
          (payload && (payload.message || payload.error)) ||
          `HTTP ${res.status}`;
        return null;
      }

      data.value = payload as T;
      return data.value;
    } catch (e: any) {
      if (e?.name === "AbortError") {
        error.value = null;
        return null;
      }
      error.value = e?.message ?? "Сетевая ошибка";
      return null;
    } finally {
      loading.value = false;
      controller = null;
    }
  }

  const retry = () => execute();

  if (opts.immediate ?? true) {
    if (isRef(url)) {
      watchEffect((onCleanup) => {
        onCleanup(() => cancel());
        execute();
      });
    } else {
      execute();
    }
  }

  return {
    data,
    error,
    status,
    loading,
    ok,
    success,
    execute,
    retry,
  };
}
