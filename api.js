const BASE_URL = "https://fakestoreapi.com";

export async function fetchProducts() {
  const response = await fetch(`${BASE_URL}/products`);
  if (!response.ok) {
    throw new Error(`Products load karta aale nahit (Status: ${response.status})`);
  }
  return await response.json();
}

export async function fetchCategories() {
  const response = await fetch(`${BASE_URL}/products/categories`);
  if (!response.ok) {
    throw new Error(`Categories load karta aalya nahit (Status: ${response.status})`);
  }
  return await response.json();
}
