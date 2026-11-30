import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3001",
});

export const fetchRecipes = async () => {
  const response = await api.get("/recipes");
  return response.data;
};

export const createRecipe = async (recipe) => {
  const response = await api.post("/recipes", recipe);
  return response.data;
};

export const updateRecipe = async (recipe) => {
  const response = await api.put(`/recipes/${recipe.id}`, recipe);
  return response.data;
};

export const deleteRecipe = async (id) => {
  await api.delete(`/recipes/${id}`);
};
