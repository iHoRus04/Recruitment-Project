import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button, Empty, Skeleton } from "antd";
import { ArrowLeftOutlined, GlobalOutlined } from "@ant-design/icons";
import { findCompany } from "@/services/companiesService";
import {
  getCompanyJobs,
  isJobAcceptingApplications,
} from "@/services/jobService";
import { getInitials } from "@/theme/antdTheme";
import JobItem from "@/components/public/JobItem";

function CompanyResult() {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0 });
    const fetchAPI = async () => {
      setLoading(true);
      try {
        const [res, jobList] = await Promise.all([
          findCompany(id),
          getCompanyJobs(id),
        ]);

        if (res) {
          setCompany(res);
          setJobs(
            Array.isArray(jobList)
              ? jobList.filter(isJobAcceptingApplications)
              : [],
          );
        }
      } catch (error) {
        console.error("Lỗi khi tải dữ liệu công ty:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAPI();
  }, [id]);

  if (loading) {
    return (
      <div
        className="editorial-container"
        style={{ paddingTop: 40, paddingBottom: 64 }}
      >
        <div className="ed-box">
          <Skeleton active paragraph={{ rows: 7 }} />
        </div>
      </div>
    );
  }

  if (!company) {
    return (
      <div
        className="editorial-container"
        style={{ paddingTop: 48, paddingBottom: 64 }}
      >
        <div className="ed-box" style={{ padding: 56 }}>
          <Empty description="Không tìm thấy thông tin doanh nghiệp">
            <Button type="primary" onClick={() => navigate("/companies")}>
              Về danh bạ công ty
            </Button>
          </Empty>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Dark Ink Editorial Company Hero */}
      <section className="ed-page-banner">
        <svg
          className="ed-hero__fold"
          viewBox="0 0 1440 300"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polygon
            points="840,0 1440,0 1440,300"
            fill="rgba(36,68,242,0.34)"
          />
        </svg>

        <div
          className="editorial-container"
          style={{ position: "relative", zIndex: 1 }}
        >
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(-1)}
            style={{ paddingLeft: 0, marginBottom: 18, color: "#C7D0FF" }}
          >
            Quay lại
          </Button>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 20,
              flexWrap: "wrap",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
              <div
                style={{
                  width: 60,
                  height: 60,
                  background: "#2444F2",
                  color: "#FFFFFF",
                  fontWeight: 700,
                  fontSize: 20,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                }}
              >
                {getInitials(company.companyName)}
              </div>
              <div>
                <h1 className="ed-page-banner__title" style={{ marginBottom: 6 }}>
                  {company.companyName}
                </h1>
                <span
                  className={`status-pill ${
                    jobs.length > 0 ? "status-pill--open" : "status-pill--muted"
                  } tabular-nums`}
                >
                  <span className="status-pill__dot" />
                  {jobs.length > 0
                    ? `${jobs.length} vị trí đang tuyển`
                    : "Hiện chưa mở tuyển"}
                </span>
              </div>
            </div>

            {company.website && (
              <a
                href={company.website}
                target="_blank"
                rel="noreferrer"
                className="ed-hero__pill-white"
              >
                <GlobalOutlined /> Truy cập Website
              </a>
            )}
          </div>

          <div className="ed-job-hero-meta">
            <div className="ed-job-hero-meta__item">
              <div className="ed-job-hero-meta__label">Địa chỉ trụ sở</div>
              <div className="ed-job-hero-meta__value">
                {company.address || "Chưa cập nhật"}
              </div>
            </div>
            <div className="ed-job-hero-meta__item">
              <div className="ed-job-hero-meta__label">Quy mô nhân sự</div>
              <div className="ed-job-hero-meta__value tabular-nums">
                {company.quantityPeople
                  ? `${company.quantityPeople} nhân viên`
                  : "Chưa cập nhật"}
              </div>
            </div>
            <div className="ed-job-hero-meta__item">
              <div className="ed-job-hero-meta__label">Thời gian làm việc</div>
              <div className="ed-job-hero-meta__value">
                {company.workingTime || "Giờ hành chính"}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About & Contact */}
      <section className="editorial-section editorial-section--compact">
        <div className="editorial-container">
          <div className="detail-grid">
            <div>
              <div className="ed-eyebrow">
                <span className="ed-eyebrow__mark">+</span>
                <span>Hồ sơ doanh nghiệp</span>
              </div>
              <h2
                style={{
                  margin: "0 0 16px",
                  fontSize: 26,
                  fontWeight: 700,
                  letterSpacing: "-0.02em",
                }}
              >
                Giới thiệu về {company.companyName}
              </h2>
              {company.description || company.detail ? (
                <div
                  style={{
                    maxWidth: "72ch",
                    display: "flex",
                    flexDirection: "column",
                    gap: 14,
                    lineHeight: 1.8,
                    fontSize: 15,
                    color: "#2B2D35",
                  }}
                >
                  {company.description && (
                    <p style={{ margin: 0, whiteSpace: "pre-line" }}>
                      {company.description}
                    </p>
                  )}
                  {company.detail && (
                    <p
                      style={{
                        margin: 0,
                        whiteSpace: "pre-line",
                        color: "#52525B",
                      }}
                    >
                      {company.detail}
                    </p>
                  )}
                </div>
              ) : (
                <p style={{ color: "#6B6F7A" }}>
                  Doanh nghiệp chưa cập nhật phần mô tả chi tiết.
                </p>
              )}
            </div>

            <aside className="ed-box">
              <div className="ed-eyebrow" style={{ marginBottom: 8 }}>
                <span className="ed-eyebrow__mark">+</span>
                <span>Thông tin liên hệ</span>
              </div>
              <div className="ed-kv-row">
                <span className="ed-kv-row__label">Email</span>
                <span className="ed-kv-row__value">
                  {company.email || "—"}
                </span>
              </div>
              <div className="ed-kv-row">
                <span className="ed-kv-row__label">Điện thoại</span>
                <span className="ed-kv-row__value tabular-nums">
                  {company.phone || "—"}
                </span>
              </div>
              {company.website && (
                <div className="ed-kv-row">
                  <span className="ed-kv-row__label">Website</span>
                  <a
                    href={company.website}
                    target="_blank"
                    rel="noreferrer"
                    className="ed-kv-row__value"
                    style={{ color: "#2444F2", overflowWrap: "anywhere" }}
                  >
                    {company.website}
                  </a>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>

      {/* Open Positions — Dovetail Row List */}
      <section className="editorial-section">
        <div className="editorial-container">
          <div className="ed-section-head">
            <div>
              <div className="ed-eyebrow">
                <span className="ed-eyebrow__mark">+</span>
                <span>Cơ hội nghề nghiệp</span>
              </div>
              <h2 className="ed-section-head__title">
                Vị trí đang tuyển dụng ({jobs.length})
              </h2>
            </div>
          </div>

          {jobs.length > 0 ? (
            <div className="ed-job-list">
              <div className="ed-job-list__head">
                <span>Vị trí & Doanh nghiệp</span>
                <span>Kỹ năng</span>
                <span>Mức lương</span>
                <span>Địa điểm</span>
                <span>Ngày đăng</span>
                <span className="sr-only">Chi tiết</span>
              </div>
              {jobs.map((item) => (
                <JobItem
                  key={item.id}
                  item={item}
                  company={company}
                  variant="row"
                />
              ))}
            </div>
          ) : (
            <div className="ed-box" style={{ padding: 56 }}>
              <Empty description="Công ty hiện chưa có vị trí nào đang mở tuyển" />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

export default CompanyResult;
