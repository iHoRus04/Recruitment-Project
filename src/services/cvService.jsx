import {
  backendDelete,
  backendDownload,
  backendGet,
  backendPatch,
  backendPost,
} from "../utils/request";
export const applyCv = async (data) => {
  return await backendPost("cv", data);
};
export const findCV = async (id) => {
  return await backendGet(`cv/${id}`);
};
export const statusCV = async (id, data) => {
  return await backendPatch(`cv/${id}`, data);
};
export const getCompanyCV = async () => {
  return await backendGet(`cv`);
};
export const deleteCV = async (id) => {
  return await backendDelete(`cv/${id}`);
};
export const downloadCvResume = async (id) => {
  return await backendDownload(`cv/${id}/resume`);
};
