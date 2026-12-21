import { shallowRef, ref } from "vue";
import { ApiError, http } from "@/services/http";

type METHOD = "GET" | "POST" | "PUT" | "DELETE" | "PATCH";

/*
  Composable reutilizable basado en el del profesor (reusable-components).
  Cambios para este proyecto:
  - Usa http() de services/http.ts: URL del .env, credentials "include" (cookie HttpOnly) y ApiError.
  - Guarda los errores por campo (fieldErrors) que devuelve el backend en un 400.
  - Cada método acepta un "path" extra, por ejemplo `/${uuid}` o `?date=2026-12-19`.
  - request() devuelve true/false para saber si la operación salió bien.
*/
export function useFetch<T>(url: string) {
  // shallowRef: guarda la respuesta tal cual, sin hacerla reactiva por dentro
  const data = shallowRef<T | null>(null);
  const loading = ref(false);
  const error = ref<string | null>(null);
  const fieldErrors = ref<Record<string, string[]>>({});

  const request = async (method: METHOD, body?: unknown, path = ""): Promise<boolean> => {
    loading.value = true;
    error.value = null;
    fieldErrors.value = {};

    try {
      data.value = await http<T>(`${url}${path}`, {
        method,
        body: body !== undefined ? JSON.stringify(body) : undefined,
      });
      return true;
    } catch (err) {
      if (err instanceof ApiError) {
        error.value = err.message;
        fieldErrors.value = err.fieldErrors;
      } else {
        error.value = "No se pudo conectar con el servidor";
      }
      return false;
    } finally {
      loading.value = false;
    }
  };

  const httpClient = {
    get: (path?: string) => request("GET", undefined, path),
    post: (body: unknown, path?: string) => request("POST", body, path),
    put: (body: unknown, path?: string) => request("PUT", body, path),
    patch: (body: unknown, path?: string) => request("PATCH", body, path),
    delete: (path?: string) => request("DELETE", undefined, path),
  };

  return {
    data,
    loading,
    error,
    fieldErrors,
    httpClient,
  };
}
