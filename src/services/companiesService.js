import { backendGet, backendPatch } from "@/utils/request";

export const getCompany = async () => {
//   const res = await get(`companies`);
  return backendGet(`companies`);
};
export const findCompany = async (id) => {
  //  const res = await get(`companies/${id}`);
  return await backendGet(`companies/${id}`);
};
export const editCompany = async (id, data) => {
  //   const res = update(`companies/${id}`, data);
  return await backendPatch(`companies/${id}`, data);
};
