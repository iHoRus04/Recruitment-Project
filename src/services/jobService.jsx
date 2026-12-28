import {
  backendDelete,
  backendGet,
  backendPatch,
  backendPost,
} from "../utils/request";

export const getJobs = async () => backendGet("jobs");

export const isJobAcceptingApplications = (job) =>
  Boolean(job.status) &&
  (!job.expiryAt || new Date(job.expiryAt).getTime() > Date.now());

async function getUniqueJobValues(field) {
  const jobs = await getJobs();
  const values = jobs.flatMap((job) =>
    Array.isArray(job[field]) ? job[field] : [],
  );

  return [...new Set(values.filter((value) => typeof value === "string"))];
}

export const getListCity = () => getUniqueJobValues("city");

export const findJobs = async (id) => backendGet(`jobs/${id}`);

export const getCompanyJobs = async (id) =>
  backendGet(`jobs?idCompany=${id}`);

export const createJob = async (data) => backendPost("jobs", data);

export const updateJob = async (id, data) =>
  backendPatch(`jobs/${id}`, data);

export const deleteJob = async (id) => backendDelete(`jobs/${id}`);