import {
  backendDelete,
  backendGet,
  backendPatch,
  backendPost,
} from "@/utils/request";

export const getJobs = async () => backendGet("jobs");

export const isJobAcceptingApplications = (job) =>
  Boolean(job?.status) &&
  (!job?.expiryAt || new Date(job.expiryAt).getTime() > Date.now());

function buildCountedOptions(jobs, field) {
  const counts = new Map();

  (Array.isArray(jobs) ? jobs : []).forEach((job) => {
    const values = Array.isArray(job?.[field]) ? job[field] : [];
    const uniqueInJob = new Set();

    values.forEach((raw) => {
      const value = typeof raw === "string" ? raw.trim() : "";
      if (value && !uniqueInJob.has(value)) {
        uniqueInJob.add(value);
        counts.set(value, (counts.get(value) || 0) + 1);
      }
    });
  });

  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "vi"))
    .map(([value, count]) => ({
      value,
      label: `${value} (${count})`,
    }));
}

export const buildJobCityOptions = (jobs) => buildCountedOptions(jobs, "city");

export const buildJobTagOptions = (jobs) => buildCountedOptions(jobs, "tags");

export const getListCity = async () => {
  const jobs = await getJobs();
  const activeJobs = Array.isArray(jobs)
    ? jobs.filter(isJobAcceptingApplications)
    : [];
  return buildJobCityOptions(activeJobs);
};

export const findJobs = async (id) => backendGet(`jobs/${id}`);

export const getCompanyJobs = async (id) =>
  backendGet(`jobs?idCompany=${id}`);

export const createJob = async (data) => backendPost("jobs", data);

export const updateJob = async (id, data) =>
  backendPatch(`jobs/${id}`, data);

export const deleteJob = async (id) => backendDelete(`jobs/${id}`);
