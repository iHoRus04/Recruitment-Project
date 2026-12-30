import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Button, Empty, Popconfirm, Segmented, Skeleton } from "antd";
import {
  ArrowRightOutlined,
  BookOutlined,
  DeleteOutlined,
  HistoryOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { getJobs, isJobAcceptingApplications } from "@/services/jobService";
import { getCompany } from "@/services/companiesService";
import { getJobLifecycle } from "@/theme/antdTheme";
import { useSavedJobs } from "@/hooks/useSavedJobs";
import { useRecentJobs } from "@/hooks/useRecentJobs";
import HeroFoldBackdrop from "@/components/public/HeroFoldBackdrop";
import JobItem from "@/components/public/JobItem";

function SavedJobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const bannerRef = useRef(null);

  const initialTab =
    searchParams.get("tab") === "recent" ? "recent" : "saved";
  const [activeTab, setActiveTab] = useState(initialTab);

  const [jobsMap, setJobsMap] = useState({});
  const [companiesMap, setCompaniesMap] = useState({});
  const [loading, setLoading] = useState(true);

  const { savedEntries, savedCount, removeSaved, clearSaved } = useSavedJobs();
  const { recentEntries, recentCount, clearRecent } = useRecentJobs();

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (tabParam === "recent" || tabParam === "saved") {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [jobRes, companyRes] = await Promise.all([
          getJobs(),
          getCompany(),
        ]);

        const nextJobsMap = Object.fromEntries(
          (Array.isArray(jobRes) ? jobRes : []).map((j) => [String(j.id), j]),
        );
        const nextCompaniesMap = Object.fromEntries(
          (Array.isArray(companyRes) ? companyRes : []).map((c) => [c.id, c]),
        );
        setJobsMap(nextJobsMap);
        setCompaniesMap(nextCompaniesMap);
      } catch (error) {
        console.error("Không thể tải danh sách việc làm đã lưu:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const savedItems = useMemo(
    () =>
      savedEntries
        .map((entry) => ({
          entry,
          job: jobsMap[entry.id] || null,
        }))
        .filter((item) => item.job !== null),
    [savedEntries, jobsMap],
  );

  const recentItems = useMemo(
    () =>
      recentEntries
        .map((entry) => ({
          entry,
          job: jobsMap[entry.id] || null,
        }))
        .filter((item) => item.job !== null),
    [recentEntries, jobsMap],
  );

  const handleTabChange = (nextTab) => {
    setActiveTab(nextTab);
    if (nextTab === "saved") {
      setSearchParams({}, { replace: true });
    } else {
      setSearchParams({ tab: "recent" }, { replace: true });
    }
  };

  const currentItems = activeTab === "saved" ? savedItems : recentItems;
  const openItems = currentItems.filter((item) =>
    isJobAcceptingApplications(item.job),
  );
  const closedItems = currentItems.filter(
    (item) => !isJobAcceptingApplications(item.job),
  );

  return (
    <div>
      <section className="ed-page-banner ed-page-banner--blue" ref={bannerRef}>
        <HeroFoldBackdrop containerRef={bannerRef} variant="banner" />
        <div
          className="editorial-container"
          style={{ position: "relative", zIndex: 1 }}
        >
          <div className="ed-eyebrow ed-eyebrow--light">
            <span className="ed-eyebrow__mark">+</span>
            <span>Không gian ứng viên</span>
          </div>
          <h1 className="ed-page-banner__title">
            {activeTab === "saved"
              ? "Việc làm đã lưu"
              : "Việc làm đã xem gần đây"}
          </h1>
          <p className="ed-page-banner__sub tabular-nums">
            Lưu lại những vị trí công nghệ bạn quan tâm để so sánh mức lương,
            yêu cầu và ứng tuyển đúng thời điểm. Hiện có {savedCount} tin đã lưu
            và {recentCount} tin xem gần đây.
          </p>
        </div>
      </section>

      <div
        className="editorial-container"
        style={{ paddingTop: 28, paddingBottom: 64 }}
      >
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            marginBottom: 24,
          }}
        >
          <Segmented
            size="large"
            value={activeTab}
            onChange={handleTabChange}
            options={[
              {
                value: "saved",
                icon: <BookOutlined />,
                label: `Đã lưu (${savedCount})`,
              },
              {
                value: "recent",
                icon: <HistoryOutlined />,
                label: `Đã xem gần đây (${recentCount})`,
              },
            ]}
          />

          {activeTab === "saved" && savedCount > 0 && (
            <Popconfirm
              title="Xóa tất cả việc làm đã lưu?"
              description="Danh sách lưu trên trình duyệt này sẽ được làm trống."
              okText="Xóa tất cả"
              cancelText="Hủy"
              okButtonProps={{ danger: true }}
              onConfirm={clearSaved}
            >
              <Button icon={<DeleteOutlined />}>Xóa danh sách lưu</Button>
            </Popconfirm>
          )}

          {activeTab === "recent" && recentCount > 0 && (
            <Button icon={<DeleteOutlined />} onClick={clearRecent}>
              Xóa lịch sử xem
            </Button>
          )}
        </div>

        {loading ? (
          <div className="ed-box">
            <Skeleton active paragraph={{ rows: 6 }} />
          </div>
        ) : currentItems.length === 0 ? (
          <div className="ed-box" style={{ padding: 56 }}>
            <Empty
              description={
                activeTab === "saved"
                  ? "Bạn chưa lưu vị trí tuyển dụng nào"
                  : "Bạn chưa xem chi tiết vị trí nào gần đây"
              }
            >
              <Button
                type="primary"
                icon={<ArrowRightOutlined />}
                onClick={() => navigate("/search")}
              >
                Khám phá việc làm IT
              </Button>
            </Empty>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
            {openItems.length > 0 && (
              <div>
                <div className="ed-eyebrow" style={{ marginBottom: 12 }}>
                  <span className="ed-eyebrow__mark">+</span>
                  <span className="tabular-nums">
                    Đang mở tuyển ({openItems.length})
                  </span>
                </div>

                <div className="ed-job-list">
                  <div className="ed-job-list__head">
                    <span>Vị trí & Doanh nghiệp</span>
                    <span>Kỹ năng</span>
                    <span>Mức lương</span>
                    <span>Địa điểm</span>
                    <span>Ngày đăng</span>
                    <span className="sr-only">Thao tác</span>
                  </div>
                  {openItems.map(({ job }) => (
                    <JobItem
                      key={job.id}
                      item={job}
                      company={companiesMap[job.idCompany]}
                      variant="row"
                    />
                  ))}
                </div>
              </div>
            )}

            {closedItems.length > 0 && (
              <div>
                <div className="ed-eyebrow" style={{ marginBottom: 12 }}>
                  <span className="ed-eyebrow__mark">+</span>
                  <span className="tabular-nums">
                    Đã đóng hoặc hết hạn ({closedItems.length})
                  </span>
                </div>

                <div className="ed-box" style={{ padding: 0 }}>
                  {closedItems.map(({ job }) => {
                    const lifecycle = getJobLifecycle(job);
                    const companyName =
                      companiesMap[job.idCompany]?.companyName ||
                      "Doanh nghiệp tuyển dụng";
                    return (
                      <div
                        key={job.id}
                        style={{
                          display: "flex",
                          flexWrap: "wrap",
                          alignItems: "center",
                          justifyContent: "space-between",
                          gap: 12,
                          padding: "16px 20px",
                          borderBottom: "1px dotted #D4D7DF",
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <Link
                            to={`/jobs/${job.id}`}
                            style={{
                              fontWeight: 600,
                              fontSize: 15,
                              color: "#52525B",
                            }}
                          >
                            {job.name}
                          </Link>
                          <div
                            className="tabular-nums"
                            style={{ fontSize: 13, color: "#6B6F7A" }}
                          >
                            {companyName} • Đăng{" "}
                            {dayjs(job.createdAt).format("DD/MM/YYYY")}
                          </div>
                        </div>

                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                          }}
                        >
                          <span
                            className={`status-pill status-pill--${lifecycle.tone}`}
                          >
                            <span className="status-pill__dot" />
                            {lifecycle.label}
                          </span>
                          {activeTab === "saved" && (
                            <Button
                              size="small"
                              onClick={() => removeSaved(job.id)}
                            >
                              Bỏ lưu
                            </Button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default SavedJobsPage;
