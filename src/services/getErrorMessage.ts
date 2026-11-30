export function getErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null) {
    if ("status" in error) {
      if (error.status === 401) {
        return "Сессия истекла, войдите заново";
      }
      return `Ошибка сервера: ${String(error.status)}`;
    }

    if ("message" in error && typeof error.message === "string") {
      return error.message;
    }
  }

  return "Неизвестная ошибка";
}
