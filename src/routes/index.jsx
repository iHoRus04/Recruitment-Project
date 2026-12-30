import { Suspense, lazy } from "react";
import { useRoutes } from "react-router-dom";
import PublicLayout from "@/layouts/PublicLayout";
import PrivateRoute from "@/layouts/PrivateRoute";
import RouteFallback from "@/components/common/RouteFallback";

const AdminLayout = lazy(() => import("@/layouts/AdminLayout"));

const HomePage = lazy(() => import("@/pages/public/HomePage"));
const SearchJobsPage = lazy(() => import("@/pages/public/SearchJobsPage"));
const JobDetailPage = lazy(() => import("@/pages/public/JobDetailPage"));
const CompaniesPage = lazy(() => import("@/pages/public/CompaniesPage"));
const CompanyDetailPage = lazy(
  () => import("@/pages/public/CompanyDetailPage"),
);
const SavedJobsPage = lazy(() => import("@/pages/public/SavedJobsPage"));
const NotFoundPage = lazy(() => import("@/pages/public/NotFoundPage"));

const DashboardPage = lazy(() => import("@/pages/admin/DashboardPage"));
const CompanyProfilePage = lazy(
  () => import("@/pages/admin/CompanyProfilePage"),
);
const ManageCVsPage = lazy(() => import("@/pages/admin/ManageCVsPage"));
const CVDetailPage = lazy(() => import("@/pages/admin/CVDetailPage"));
const ManageJobsPage = lazy(() => import("@/pages/admin/ManageJobsPage"));
const JobDetailAdminPage = lazy(
  () => import("@/pages/admin/JobDetailAdminPage"),
);
const CreateJobPage = lazy(() => import("@/pages/admin/CreateJobPage"));

function withSuspense(element) {
  return <Suspense fallback={<RouteFallback />}>{element}</Suspense>;
}

function RouterObject() {
  return useRoutes([
    {
      path: "/",
      element: <PublicLayout />,
      children: [
        {
          index: true,
          element: withSuspense(<HomePage />),
        },
        {
          path: "search",
          element: withSuspense(<SearchJobsPage />),
        },
        {
          path: "jobs/:id",
          element: withSuspense(<JobDetailPage />),
        },
        {
          path: "companies",
          element: withSuspense(<CompaniesPage />),
        },
        {
          path: "companies/:id",
          element: withSuspense(<CompanyDetailPage />),
        },
        {
          path: "saved-jobs",
          element: withSuspense(<SavedJobsPage />),
        },
        {
          path: "*",
          element: withSuspense(<NotFoundPage />),
        },
      ],
    },
    {
      element: <PrivateRoute />,
      children: [
        {
          path: "admin",
          element: withSuspense(<AdminLayout />),
          children: [
            {
              index: true,
              element: withSuspense(<DashboardPage />),
            },
            {
              path: "info-company",
              element: withSuspense(<CompanyProfilePage />),
            },
            {
              path: "manage-cv",
              element: withSuspense(<ManageCVsPage />),
            },
            {
              path: "manage-cv/:id",
              element: withSuspense(<CVDetailPage />),
            },
            {
              path: "manage-jobs",
              element: withSuspense(<ManageJobsPage />),
            },
            {
              path: "manage-jobs/:id",
              element: withSuspense(<JobDetailAdminPage />),
            },
            {
              path: "create-job",
              element: withSuspense(<CreateJobPage />),
            },
            {
              path: "*",
              element: withSuspense(<NotFoundPage />),
            },
          ],
        },
      ],
    },
  ]);
}

export default RouterObject;
