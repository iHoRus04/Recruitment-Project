import { backendPost } from "../utils/request";

export const registerUser = async (data) => {
  // const res = await post("companies",data);
  return await backendPost("auth/register", data, null);
};

export const loginUser = async (data) => {
  // const res = await get(`companies?email=${data.email}&password=${data.password}`);
  return await backendPost("auth/login", data, null);
};

export const logoutUser = () => backendPost("auth/logout", {}, null);