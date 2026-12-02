export const syncCurrentUser = async (api) => {
  const response = await api.post("/auth/register");
  return response.data;
};

export const getCurrentUser = async (api) => {
  const response = await api.get("/auth/me");
  return response.data;
};
