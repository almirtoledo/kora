export async function apiRequest<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options?.body ? { "content-type": "application/json" } : {}),
      ...options?.headers,
    },
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error ?? "Não foi possível concluir a ação.");
  }

  return data as T;
}

export const colorNames: Record<string, string> = {
  clay: "Terracota",
  moss: "Musgo",
  ochre: "Ocre",
  sage: "Sálvia",
  plum: "Ameixa",
  lagoon: "Lagoa",
  coffee: "Café",
  rose: "Rosé",
};
