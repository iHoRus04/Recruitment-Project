import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import dayjs from "dayjs";
import { Button, Empty, Select, Skeleton, Tag, Tooltip } from "antd";
import {
  AppstoreOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FilePdfOutlined,
  FileTextOutlined,
  GlobalOutlined,
  MailOutlined,
  PlusOutlined,
  ReloadOutlined,
  RightOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { getCompanyJobs } from "@/services/jobService";
import { getCompanyCV } from "@/services/cvService";
import { findCompany } from "@/services/companiesService";
import { getJobLifecycle } from "@/theme/antdTheme";
import JobsSummaryDonut from "@/components/admin/JobsSummaryDonut";

function CompanyStatistic() {
  const [jobs, setJobs] = useState([]);
  const [cvs, setCvs] = useState([]);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [matrixFilter, setMatrixFilter] = useState("all");

  const companyId = Cookies.get("companyId");
  const navigate = useNavigate();

  const fetchAPI = useCallback(async () => {
    if (!companyId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [jobsRes, cvsRes, companyRes] = await Promise.all([
        getCompanyJobs(companyId),
        getCompanyCV(),
        findCompany(companyId),
      ]);
      setJobs(Array.isArray(jobsRes) ? [...jobsRes].reverse() : []);
      setCvs(Array.isArray(cvsRes) ? cvsRes : []);
      setCompany(companyRes || null);
    } catch (error) {
      console.error("Lỗi khi tải dữ liệu thống kê:", error);
    } finally {
      setLoading(false);
    }
  }, [companyId]);

  useEffect(() => {
    fetchAPI();
  }, [fetchAPI]);

  const metrics = useMemo(() => {
    const jobLifecycleCounts = {
      open: 0,
      expiring: 0,
      expired: 0,
      closed: 0,
      total: jobs.length,
    };

    jobs.forEach((job) => {
      const lifecycle = getJobLifecycle(job);
      if (jobLifecycleCounts[lifecycle.key] !== undefined) {
        jobLifecycleCounts[lifecycle.key] += 1;
      }
    });

    const unreadCVs = cvs.filter((cv) => !cv.statusRead);
    const readCVs = cvs.filter((cv) => cv.statusRead);
    const responseRate =
      cvs.length > 0 ? Math.round((readCVs.length / cvs.length) * 100) : 0;

    const cvStatsByJob = cvs.reduce((map, cv) => {
      const jobId = String(cv.idJob ?? cv.job?.id ?? "");
      if (!jobId) return map;
      if (!map[jobId]) {
        map[jobId] = { total: 0, unread: 0, read: 0 };
      }
      map[jobId].total += 1;
      if (cv.statusRead) {
        map[jobId].read += 1;
      } else {
        map[jobId].unread += 1;
      }
      return map;
    }, {});

    return {
      jobLifecycleCounts,
      activeJobsCount: jobLifecycleCounts.open + jobLifecycleCounts.expiring,
      totalCV: cvs.length,
      unreadCount: unreadCVs.length,
      readCount: readCVs.length,
      responseRate,
      cvStatsByJob,
      unreadCVs,
    };
  }, [jobs, cvs]);

  const matrixJobs = useMemo(() => {
    return jobs
      .filter((job) => {
        if (matrixFilter === "all") return true;
        const lifecycle = getJobLifecycle(job);
        if (matrixFilter === "open") {
          return lifecycle.key === "open" || lifecycle.key === "expiring";
        }
        return lifecycle.key === "closed" || lifecycle.key === "expired";
      })
      .slice(0, 6);
  }, [jobs, matrixFilter]);

  const queueItems = useMemo(() => {
    const source =
      metrics.unreadCVs.length > 0 ? metrics.unreadCVs : cvs;
    return [...source]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
      .slice(0, 5);
  }, [metrics.unreadCVs, cvs]);

  const todayFormatted = dayjs().format("dddd, DD/MM/YYYY");

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-header__title">Bảng điều khiển</h1>
          <p className="admin-page-header__subtitle" style={{ textTransform: "capitalize" }}>
            Hôm nay là {todayFormatted}
          </p>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <Button icon={<ReloadOutlined />} onClick={fetchAPI} loading={loading}>
            Làm mới
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => navigate("/admin/create-job")}
          >
            Đăng tin mới
          </Button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="bento-kpi-strip">
        <div
          className="kpi-mini-card kpi-mini-card--clickable"
          role="button"
          tabIndex={0}
          onClick={() => navigate("/admin/manage-jobs?status=open")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              navigate("/admin/manage-jobs?status=open");
            }
          }}
        >
          <div>
            <div className="kpi-mini-card__label">Tin đang tuyển</div>
            <div className="kpi-mini-card__value tabular-nums">
              {loading ? "—" : metrics.activeJobsCount}
            </div>
          </div>
          <div
            className="kpi-mini-card__icon"
            style={{
              background: "var(--status-open-bg)",
              color: "var(--status-open-fg)",
            }}
          >
            <AppstoreOutlined />
          </div>
        </div>

        <div
          className="kpi-mini-card kpi-mini-card--clickable"
          role="button"
          tabIndex={0}
          onClick={() => navigate("/admin/manage-cv")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              navigate("/admin/manage-cv");
            }
          }}
        >
          <div>
            <div className="kpi-mini-card__label">Tổng hồ sơ tiếp nhận</div>
            <div className="kpi-mini-card__value tabular-nums">
              {loading ? "—" : metrics.totalCV}
            </div>
          </div>
          <div
            className="kpi-mini-card__icon"
            style={{
              background: "var(--status-info-bg)",
              color: "var(--status-info-fg)",
            }}
          >
            <FileTextOutlined />
          </div>
        </div>

        <div
          className="kpi-mini-card kpi-mini-card--clickable"
          role="button"
          tabIndex={0}
          onClick={() => navigate("/admin/manage-cv?status=unread")}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              navigate("/admin/manage-cv?status=unread");
            }
          }}
        >
          <div>
            <div className="kpi-mini-card__label">Hồ sơ chưa đọc</div>
            <div
              className="kpi-mini-card__value tabular-nums"
              style={{
                color:
                  metrics.unreadCount > 0 ? "var(--status-warn-fg)" : undefined,
              }}
            >
              {loading ? "—" : metrics.unreadCount}
            </div>
          </div>
          <div
            className="kpi-mini-card__icon"
            style={{
              background: "var(--status-warn-bg)",
              color: "var(--status-warn-fg)",
            }}
          >
            <ClockCircleOutlined />
          </div>
        </div>

        <div className="kpi-mini-card">
          <div>
            <div className="kpi-mini-card__label">Tỷ lệ đã xem CV</div>
            <div className="kpi-mini-card__value tabular-nums">
              {loading ? "—" : `${metrics.responseRate}%`}
            </div>
          </div>
          <div
            className="kpi-mini-card__icon"
            style={{
              background: "var(--status-purple-bg)",
              color: "var(--status-purple-fg)",
            }}
          >
            <CheckCircleOutlined />
          </div>
        </div>
      </div>

      {/* Main Bento Grid */}
      <div className="bento-grid">
        {/* Top-Left: Hiring Matrix */}
        <section className="bento-card">
          <div className="bento-card__head">
            <div>
              <h2 className="bento-card__title">Hiệu suất tuyển dụng</h2>
              <div className="bento-card__subtitle">
                Tổng hợp hồ sơ theo từng vị trí đang đăng tuyển
              </div>
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <Select
                size="middle"
                value={matrixFilter}
                onChange={setMatrixFilter}
                style={{ width: 150 }}
                options={[
                  { value: "all", label: "Tất cả tin" },
                  { value: "open", label: "Đang tuyển" },
                  { value: "closed", label: "Đóng / Hết hạn" },
                ]}
              />
              <Button
                size="middle"
                onClick={() => navigate("/admin/manage-jobs")}
              >
                Xem tất cả <RightOutlined style={{ fontSize: 11 }} />
              </Button>
            </div>
          </div>

          {loading ? (
            <Skeleton active paragraph={{ rows: 5 }} />
          ) : matrixJobs.length === 0 ? (
            <Empty
              description="Chưa có tin tuyển dụng nào trong nhóm này"
              style={{ margin: "24px 0" }}
            >
              <Button
                type="primary"
                icon={<PlusOutlined />}
                onClick={() => navigate("/admin/create-job")}
              >
                Tạo tin đầu tiên
              </Button>
            </Empty>
          ) : (
            <div className="matrix-table">
              <div className="matrix-table__head">
                <span>Vị trí tuyển dụng</span>
                <span style={{ textAlign: "center" }}>Tổng CV</span>
                <span style={{ textAlign: "center" }}>Chưa đọc</span>
                <span style={{ textAlign: "center" }}>Đã đọc</span>
                <span style={{ textAlign: "center" }}>Trạng thái</span>
              </div>

              <div className="matrix-table__body">
                {matrixJobs.map((job) => {
                  const stat = metrics.cvStatsByJob[String(job.id)] || {
                    total: 0,
                    unread: 0,
                    read: 0,
                  };
                  const lifecycle = getJobLifecycle(job);

                  return (
                    <div className="matrix-table__row" key={job.id}>
                      <div style={{ minWidth: 0 }}>
                        <Link
                          to={`/admin/manage-jobs/${job.id}`}
                          state={{ record: job }}
                          className="matrix-table__job-name"
                          title={job.name}
                        >
                          {job.name}
                        </Link>
                        <div className="matrix-table__job-sub tabular-nums">
                          Hạn nộp:{" "}
                          {job.expiryAt
                            ? dayjs(job.expiryAt).format("DD/MM/YYYY")
                            : "Không giới hạn"}
                        </div>
                      </div>

                      <Tooltip title={`Xem toàn bộ CV của ${job.name}`}>
                        <button
                          type="button"
                          className={`matrix-table__cell tabular-nums ${
                            stat.total > 0
                              ? "matrix-table__cell--info matrix-table__cell--clickable"
                              : "matrix-table__cell--empty"
                          }`}
                          onClick={() =>
                            stat.total > 0 &&
                            navigate(`/admin/manage-cv?job=${job.id}`)
                          }
                        >
                          {stat.total > 0 ? `${stat.total} ứng viên` : "0"}
                        </button>
                      </Tooltip>

                      <Tooltip title="Lọc hồ sơ chưa đọc của vị trí này">
                        <button
                          type="button"
                          className={`matrix-table__cell tabular-nums ${
                            stat.unread > 0
                              ? "matrix-table__cell--warn matrix-table__cell--clickable"
                              : "matrix-table__cell--empty"
                          }`}
                          onClick={() =>
                            stat.unread > 0 &&
                            navigate(
                              `/admin/manage-cv?job=${job.id}&status=unread`,
                            )
                          }
                        >
                          {stat.unread > 0 ? `${stat.unread} chờ xem` : "—"}
                        </button>
                      </Tooltip>

                      <Tooltip title="Lọc hồ sơ đã đọc của vị trí này">
                        <button
                          type="button"
                          className={`matrix-table__cell tabular-nums ${
                            stat.read > 0
                              ? "matrix-table__cell--open matrix-table__cell--clickable"
                              : "matrix-table__cell--empty"
                          }`}
                          onClick={() =>
                            stat.read > 0 &&
                            navigate(
                              `/admin/manage-cv?job=${job.id}&status=read`,
                            )
                          }
                        >
                          {stat.read > 0 ? `${stat.read} đã xem` : "—"}
                        </button>
                      </Tooltip>

                      <div style={{ textAlign: "center" }}>
                        <span
                          className={`status-pill status-pill--${lifecycle.tone}`}
                        >
                          <span className="status-pill__dot" />
                          {lifecycle.shortLabel || lifecycle.label}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Top-Right: Jobs Summary Donut */}
        <section className="bento-card">
          <div className="bento-card__head">
            <div>
              <h2 className="bento-card__title">Tổng quan tin tuyển</h2>
              <div className="bento-card__subtitle">
                Phân bổ theo tình trạng hiệu lực
              </div>
            </div>
          </div>

          {loading ? (
            <Skeleton active paragraph={{ rows: 5 }} />
          ) : (
            <JobsSummaryDonut
              counts={metrics.jobLifecycleCounts}
              onSelectFilter={(status) =>
                navigate(
                  status === "all"
                    ? "/admin/manage-jobs"
                    : `/admin/manage-jobs?status=${status}`,
                )
              }
            />
          )}
        </section>

        {/* Bottom-Left: Action Queue (Unread CVs) */}
        <section className="bento-card">
          <div className="bento-card__head">
            <div>
              <h2 className="bento-card__title">
                {metrics.unreadCount > 0
                  ? "Hồ sơ mới chờ duyệt"
                  : "Hồ sơ ứng tuyển gần đây"}
              </h2>
              <div className="bento-card__subtitle">
                {metrics.unreadCount > 0
                  ? `Có ${metrics.unreadCount} CV mới đang chờ bạn phản hồi`
                  : "Tất cả hồ sơ hiện tại đã được xem"}
              </div>
            </div>
            <Button
              size="middle"
              onClick={() =>
                navigate(
                  metrics.unreadCount > 0
                    ? "/admin/manage-cv?status=unread"
                    : "/admin/manage-cv",
                )
              }
            >
              Mở danh sách <RightOutlined style={{ fontSize: 11 }} />
            </Button>
          </div>

          {loading ? (
            <Skeleton active paragraph={{ rows: 4 }} />
          ) : queueItems.length === 0 ? (
            <Empty
              description="Chưa có hồ sơ ứng tuyển nào"
              style={{ margin: "20px 0" }}
            />
          ) : (
            <div className="queue-list">
              {queueItems.map((cv) => (
                <div
                  key={cv.id}
                  className="queue-item"
                  style={{
                    "--queue-accent": cv.statusRead
                      ? "var(--status-open-dot)"
                      : "var(--status-warn-dot)",
                  }}
                >
                  <div className="queue-item__main">
                    <span className="queue-item__time tabular-nums">
                      <ClockCircleOutlined />
                      {dayjs(cv.createdAt).format("DD/MM • HH:mm")}
                    </span>
                    <div>
                      <span className="queue-item__title">{cv.fullName}</span>
                      <span className="queue-item__sub">
                        {" "}
                        ứng tuyển{" "}
                        <strong>{cv.job?.name || "vị trí đã xóa"}</strong>
                      </span>
                    </div>
                    {cv.resumeFileKey && (
                      <Tag
                        icon={<FilePdfOutlined />}
                        color="blue"
                        style={{ margin: 0 }}
                      >
                        PDF
                      </Tag>
                    )}
                  </div>
                  <Button
                    size="small"
                    onClick={() => navigate(`/admin/manage-cv/${cv.id}`)}
                  >
                    Xem CV
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Bottom-Right: Company Snapshot */}
        <section className="bento-card">
          <div className="bento-card__head">
            <div>
              <h2 className="bento-card__title">Hồ sơ doanh nghiệp</h2>
              <div className="bento-card__subtitle">
                Thông tin hiển thị với ứng viên
              </div>
            </div>
            <Button
              size="middle"
              onClick={() => navigate("/admin/info-company")}
            >
              Chỉnh sửa <RightOutlined style={{ fontSize: 11 }} />
            </Button>
          </div>

          {loading ? (
            <Skeleton active paragraph={{ rows: 4 }} />
          ) : !company ? (
            <Empty description="Không thể tải thông tin công ty" />
          ) : (
            <div className="snapshot-list">
              <div className="snapshot-row">
                <div>
                  <div className="snapshot-row__label">Tên doanh nghiệp</div>
                  <div className="snapshot-row__value">
                    {company.companyName}
                  </div>
                </div>
                <TeamOutlined style={{ color: "#71717A", fontSize: 16 }} />
              </div>

              <div className="snapshot-row">
                <div>
                  <div className="snapshot-row__label">Quy mô & Giờ làm</div>
                  <div className="snapshot-row__value">
                    {company.quantityPeople
                      ? `${company.quantityPeople} nhân viên`
                      : "Chưa cập nhật"}
                    {company.workingTime ? ` • ${company.workingTime}` : ""}
                  </div>
                </div>
              </div>

              <div className="snapshot-row">
                <div>
                  <div className="snapshot-row__label">Liên hệ</div>
                  <div className="snapshot-row__value">
                    {company.email || "Chưa có email"}
                    {company.phone ? ` • ${company.phone}` : ""}
                  </div>
                </div>
                <MailOutlined style={{ color: "#71717A", fontSize: 16 }} />
              </div>

              <div className="snapshot-row">
                <div style={{ minWidth: 0 }}>
                  <div className="snapshot-row__label">Địa chỉ & Website</div>
                  <div className="snapshot-row__value">
                    {company.address || "Chưa cập nhật địa chỉ"}
                  </div>
                  {company.website && (
                    <a
                      href={company.website}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        fontSize: 12,
                        color: "#1D4ED8",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                        marginTop: 4,
                      }}
                    >
                      <GlobalOutlined /> {company.website}
                    </a>
                  )}
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default CompanyStatistic;
