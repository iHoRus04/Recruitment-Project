import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Button, Empty, Skeleton } from "antd";
import {
  ArrowDownOutlined,
  ArrowLeftOutlined,
  ArrowRightOutlined,
  BookFilled,
  BookOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  EnvironmentOutlined,
  GlobalOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { useDispatch } from "react-redux";
import dayjs from "dayjs";
import {
  findJobs,
  getJobs,
  isJobAcceptingApplications,
} from "@/services/jobService";
import { findCompany, getCompany } from "@/services/companiesService";
import { getInitials, getJobLifecycle } from "@/theme/antdTheme";
import { showNotification } from "@/store/notificationSlice";
import { useSavedJobs } from "@/hooks/useSavedJobs";
import { useRecentJobs } from "@/hooks/useRecentJobs";
import FormApply from "@/components/public/FormApply";
import JobItem from "@/components/public/JobItem";
import ReadingProgress from "@/components/common/ReadingProgress";

function timeSince(dateString) {
  const now = new Date();
  const seconds = Math.max(0, Math.floor((now - new Date(dateString)) / 1000));

  let interval = Math.floor(seconds / 31536000);
  if (interval >= 1) return `${interval} năm trước`;

  interval = Math.floor(seconds / 2592000);
  if (interval >= 1) return `${interval} tháng trước`;

  interval = Math.floor(seconds / 86400);
  if (interval >= 1) return `${interval} ngày trước`;

  interval = Math.floor(seconds / 3600);
  if (interval >= 1) return `${interval} giờ trước`;

  interval = Math.floor(seconds / 60);
  if (interval >= 1) return `${interval} phút trước`;

  return "Vừa xong";
}

function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isSaved, toggleSave } = useSavedJobs();
  const { recordRecentJob } = useRecentJobs();

  const [data, setData] = useState(null);
  const [relatedJobs, setRelatedJobs] = useState([]);
  const [companiesMap, setCompaniesMap] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (data?.id != null) {
      recordRecentJob(data.id);
    }
  }, [data?.id, recordRecentJob]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    const fetchAPI = async () => {
      setLoading(true);
      try {
        const [job, allJobsRes, allCompaniesRes] = await Promise.all([
          findJobs(id),
          getJobs().catch(() => []),
          getCompany().catch(() => []),
        ]);

        const cMap = Object.fromEntries(
          (Array.isArray(allCompaniesRes) ? allCompaniesRes : []).map((c) => [
            c.id,
            c,
          ]),
        );
        setCompaniesMap(cMap);

        let inforCompany = null;
        if (job?.idCompany != null) {
          inforCompany = cMap[job.idCompany] || null;
          if (!inforCompany) {
            try {
              inforCompany = await findCompany(job.idCompany);
            } catch {
              inforCompany = null;
            }
          }
        }

        if (job) {
          const normalizedTags = Array.isArray(job.tags) ? job.tags : [];
          const normalizedCities = Array.isArray(job.city)
            ? job.city
            : job.city
              ? [job.city]
              : [];

          setData({
            ...job,
            tags: normalizedTags,
            city: normalizedCities,
            inforCompany,
          });

          const tagSet = new Set(
            normalizedTags.map((t) => String(t).toLowerCase()),
          );
          const others = (Array.isArray(allJobsRes) ? allJobsRes : [])
            .filter(
              (item) =>
                String(item.id) !== String(job.id) &&
                isJobAcceptingApplications(item),
            )
            .map((item) => {
              const overlap = (item.tags || []).filter((t) =>
                tagSet.has(String(t).toLowerCase()),
              ).length;
              const sameCompany =
                String(item.idCompany) === String(job.idCompany) ? 1 : 0;
              return { item, score: overlap * 2 + sameCompany };
            })
            .sort((a, b) => b.score - a.score)
            .slice(0, 4)
            .map((entry) => entry.item);

          setRelatedJobs(others);
        } else {
          setData(null);
          setRelatedJobs([]);
        }
      } catch (error) {
        console.error("Không thể tải chi tiết công việc:", error);
        setData(null);
      } finally {
        setLoading(false);
      }
    };
    fetchAPI();
  }, [id]);

  const scrollToApply = () => {
    const el = document.getElementById("apply");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => {
        document.getElementById("apply-fullname")?.focus({ preventScroll: true });
      }, 450);
    }
  };

  if (loading) {
    return (
      <div className="editorial-container" style={{ paddingTop: 40, paddingBottom: 64 }}>
        <div className="detail-grid">
          <div className="ed-box">
            <Skeleton active paragraph={{ rows: 9 }} />
          </div>
          <div className="ed-box">
            <Skeleton active paragraph={{ rows: 5 }} />
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="editorial-container" style={{ paddingTop: 48, paddingBottom: 64 }}>
        <div className="ed-box" style={{ padding: 56 }}>
          <Empty description="Không tìm thấy tin tuyển dụng này">
            <Button type="primary" onClick={() => navigate("/search")}>
              Khám phá việc làm khác
            </Button>
          </Empty>
        </div>
      </div>
    );
  }

  const acceptsApplications = isJobAcceptingApplications(data);
  const lifecycle = getJobLifecycle(data);
  const saved = isSaved(data.id);
  const companyName =
    data.inforCompany?.companyName || "Doanh nghiệp tuyển dụng";
  const cityText = data.city.length > 0 ? data.city.join(", ") : "Toàn quốc";

  const handleToggleSave = () => {
    const nowSaved = toggleSave(data.id);
    dispatch(
      showNotification({
        type: nowSaved ? "success" : "info",
        message: nowSaved ? "Đã lưu việc làm" : "Đã bỏ lưu việc làm",
        description: data.name,
      }),
    );
  };

  return (
    <div>
      <ReadingProgress />
      {/* Dark Ink Editorial Job Hero */}
      <section className="ed-page-banner">
        <svg
          className="ed-hero__fold"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polygon
            points="820,0 1440,0 1440,320"
            fill="rgba(36,68,242,0.34)"
          />
          <polygon
            points="1060,0 1440,320 900,320"
            fill="rgba(124,134,245,0.16)"
          />
        </svg>

        <div className="editorial-container" style={{ position: "relative", zIndex: 1 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
              marginBottom: 20,
            }}
          >
            <Button
              type="text"
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate(-1)}
              style={{ paddingLeft: 0, color: "#C7D0FF" }}
            >
              Quay lại danh sách
            </Button>
            <span className={`status-pill status-pill--${lifecycle.tone}`}>
              <span className="status-pill__dot" />
              {lifecycle.label}
            </span>
          </div>

          <h1
            className="ed-page-banner__title ed-hero-anim-title"
            style={{ maxWidth: 880 }}
          >
            {data.name}
          </h1>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: "8px 18px",
              fontSize: 14,
              color: "#A9ADB8",
            }}
          >
            {data.inforCompany ? (
              <Link
                to={`/companies/${data.inforCompany.id}`}
                style={{ color: "#FFFFFF", fontWeight: 600 }}
              >
                {companyName}
              </Link>
            ) : (
              <span style={{ color: "#FFFFFF", fontWeight: 600 }}>
                {companyName}
              </span>
            )}
            <span className="tabular-nums">
              <ClockCircleOutlined style={{ marginRight: 6 }} />
              Đăng {timeSince(data.createdAt)}
            </span>
          </div>

          {/* 3-Column Hero Key Strip (Dovetail pattern) */}
          <div className="ed-job-hero-meta ed-hero-anim-meta">
            <div className="ed-job-hero-meta__item">
              <div className="ed-job-hero-meta__label">Mức lương</div>
              <div className="ed-job-hero-meta__value tabular-nums">
                {data.salary || "Thỏa thuận"}
              </div>
            </div>

            <div className="ed-job-hero-meta__item">
              <div className="ed-job-hero-meta__label">Địa điểm làm việc</div>
              <div className="ed-job-hero-meta__value">{cityText}</div>
            </div>

            <div className="ed-job-hero-meta__item">
              <div className="ed-job-hero-meta__label">Hạn nộp hồ sơ</div>
              <div className="ed-job-hero-meta__value tabular-nums">
                {data.expiryAt
                  ? dayjs(data.expiryAt).format("DD/MM/YYYY")
                  : "Không giới hạn"}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main 2-Column Editorial Content */}
      <section className="editorial-section editorial-section--compact">
        <div className="editorial-container">
          <div className="detail-grid">
            {/* Left Reading Column */}
            <div>
              {data.tags.length > 0 && (
                <div style={{ marginBottom: 32 }}>
                  <div className="ed-eyebrow">
                    <span className="ed-eyebrow__mark">+</span>
                    <span>Kỹ năng chuyên môn</span>
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {data.tags.map((tag) => (
                      <Link
                        key={tag}
                        to={`/search?tag=${encodeURIComponent(tag)}`}
                        className="ed-job-row__tag"
                        style={{
                          padding: "6px 14px",
                          fontSize: 13,
                          background: "#E9ECFF",
                          color: "#1616B4",
                          fontWeight: 600,
                        }}
                      >
                        {tag}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="ed-eyebrow">
                <span className="ed-eyebrow__mark">+</span>
                <span>Chi tiết công việc</span>
              </div>
              <h2
                style={{
                  margin: "0 0 18px",
                  fontSize: 26,
                  fontWeight: 700,
                  letterSpacing: "-0.02em",
                }}
              >
                Mô tả vị trí & Yêu cầu ứng viên
              </h2>
              <div
                style={{
                  maxWidth: "72ch",
                  whiteSpace: "pre-line",
                  lineHeight: 1.82,
                  fontSize: 15,
                  color: "#2B2D35",
                }}
              >
                {data.description}
              </div>
            </div>

            {/* Right Sticky Summary & Company Rail */}
            <aside className="detail-sticky">
              <div className="ed-box">
                <div className="ed-eyebrow" style={{ marginBottom: 8 }}>
                  <span className="ed-eyebrow__mark">+</span>
                  <span>Tóm tắt vị trí</span>
                </div>

                <div style={{ marginBottom: 20 }}>
                  <div className="ed-kv-row">
                    <span className="ed-kv-row__label">Mức lương</span>
                    <span
                      className="ed-kv-row__value tabular-nums"
                      style={{ color: "#065F46" }}
                    >
                      {data.salary || "Thỏa thuận"}
                    </span>
                  </div>
                  <div className="ed-kv-row">
                    <span className="ed-kv-row__label">Địa điểm</span>
                    <span className="ed-kv-row__value">{cityText}</span>
                  </div>
                  <div className="ed-kv-row">
                    <span className="ed-kv-row__label">Ngày đăng</span>
                    <span className="ed-kv-row__value tabular-nums">
                      {dayjs(data.createdAt).format("DD/MM/YYYY")}
                    </span>
                  </div>
                  {data.expiryAt && (
                    <div className="ed-kv-row">
                      <span className="ed-kv-row__label">Hạn nộp</span>
                      <span className="ed-kv-row__value tabular-nums">
                        {dayjs(data.expiryAt).format("DD/MM/YYYY")}
                      </span>
                    </div>
                  )}
                </div>

                <Button
                  type="primary"
                  size="large"
                  block
                  icon={<ArrowDownOutlined />}
                  disabled={!acceptsApplications}
                  onClick={scrollToApply}
                >
                  {acceptsApplications
                    ? "Ứng tuyển vị trí này"
                    : data.status
                      ? "Tin đã hết hạn nộp"
                      : "Tin đã đóng tuyển"}
                </Button>

                <Button
                  size="large"
                  block
                  icon={saved ? <BookFilled /> : <BookOutlined />}
                  onClick={handleToggleSave}
                  style={{
                    marginTop: 10,
                    borderColor: saved ? "#2444F2" : undefined,
                    color: saved ? "#2444F2" : undefined,
                    background: saved ? "#E9ECFF" : undefined,
                  }}
                >
                  {saved ? "Đã lưu việc làm" : "Lưu việc làm"}
                </Button>
              </div>

              {data.inforCompany && (
                <div className="ed-box">
                  <div className="company-card__head" style={{ marginBottom: 14 }}>
                    <div className="company-card__avatar">
                      {getInitials(data.inforCompany.companyName)}
                    </div>
                    <div>
                      <div
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          letterSpacing: "0.08em",
                          textTransform: "uppercase",
                          color: "#6B6F7A",
                        }}
                      >
                        Doanh nghiệp tuyển dụng
                      </div>
                      <h3 className="company-card__name">
                        {data.inforCompany.companyName}
                      </h3>
                    </div>
                  </div>

                  <div className="company-card__meta">
                    {data.inforCompany.quantityPeople && (
                      <div className="company-card__meta-item">
                        <TeamOutlined style={{ marginTop: 3 }} />
                        <span>{data.inforCompany.quantityPeople} nhân viên</span>
                      </div>
                    )}
                    {data.inforCompany.address && (
                      <div className="company-card__meta-item">
                        <EnvironmentOutlined style={{ marginTop: 3 }} />
                        <span>{data.inforCompany.address}</span>
                      </div>
                    )}
                    {data.inforCompany.website && (
                      <div className="company-card__meta-item">
                        <GlobalOutlined style={{ marginTop: 3 }} />
                        <a
                          href={data.inforCompany.website}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: "#2444F2", overflowWrap: "anywhere" }}
                        >
                          {data.inforCompany.website}
                        </a>
                      </div>
                    )}
                  </div>

                  <Button
                    block
                    onClick={() =>
                      navigate(`/companies/${data.inforCompany.id}`)
                    }
                  >
                    Xem trang công ty <ArrowRightOutlined style={{ fontSize: 11 }} />
                  </Button>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>

      {/* Inline Apply Section (#apply — Dovetail zero-friction pattern) */}
      <section className="ed-apply-band" id="apply">
        <div className="editorial-container">
          <div className="ed-apply-band__grid">
            <div>
              <div className="ed-eyebrow">
                <span className="ed-eyebrow__mark">++</span>
                <span>Nộp hồ sơ trực tiếp</span>
              </div>
              <h2
                className="ed-section-head__title"
                style={{ fontSize: "clamp(26px, 3vw, 38px)", marginBottom: 14 }}
              >
                Ứng tuyển vào vị trí {data.name}
              </h2>
              <p
                style={{
                  margin: 0,
                  fontSize: 15,
                  lineHeight: 1.7,
                  color: "#52525B",
                }}
              >
                Điền thông tin liên hệ và đính kèm CV PDF của bạn. Hồ sơ sẽ được
                chuyển trực tiếp đến hệ thống quản lý tuyển dụng của{" "}
                <strong style={{ color: "#0B0C10" }}>{companyName}</strong>.
              </p>

              <div className="ed-apply-band__promise">
                <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                  <CheckCircleOutlined
                    style={{ color: "#2444F2", marginTop: 3 }}
                  />
                  <span>
                    Không cần đăng ký tài khoản ứng viên — nộp hồ sơ nhanh trong
                    1 phút.
                  </span>
                </div>
                <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                  <CheckCircleOutlined
                    style={{ color: "#2444F2", marginTop: 3 }}
                  />
                  <span>
                    Hỗ trợ tải lên CV định dạng PDF (tối đa 5 MB) kèm phần giới
                    thiệu kỹ năng & dự án.
                  </span>
                </div>
                <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                  <CheckCircleOutlined
                    style={{ color: "#2444F2", marginTop: 3 }}
                  />
                  <span>
                    Thông tin cá nhân chỉ được chia sẻ với nhà tuyển dụng vị trí
                    này.
                  </span>
                </div>
              </div>
            </div>

            <div className="ed-apply-band__form-box">
              {acceptsApplications ? (
                <FormApply data={data} id={id} />
              ) : (
                <Empty
                  description={
                    data.status
                      ? "Tin tuyển dụng này đã hết hạn tiếp nhận hồ sơ"
                      : "Nhà tuyển dụng đã đóng tin tuyển dụng này"
                  }
                >
                  <Button type="primary" onClick={() => navigate("/search")}>
                    Tìm các vị trí tương tự
                  </Button>
                </Empty>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* More Roles Section (Dovetail retention pattern) */}
      {relatedJobs.length > 0 && (
        <section className="editorial-section">
          <div className="editorial-container">
            <div className="ed-section-head">
              <div>
                <div className="ed-eyebrow">
                  <span className="ed-eyebrow__mark">+</span>
                  <span>Gợi ý cho bạn</span>
                </div>
                <h2 className="ed-section-head__title">Vị trí tương tự</h2>
              </div>
              <Button size="large" onClick={() => navigate("/search")}>
                Xem tất cả việc làm <ArrowRightOutlined style={{ fontSize: 12 }} />
              </Button>
            </div>

            <div className="ed-job-list">
              <div className="ed-job-list__head">
                <span>Vị trí & Doanh nghiệp</span>
                <span>Kỹ năng</span>
                <span>Mức lương</span>
                <span>Địa điểm</span>
                <span>Ngày đăng</span>
                <span className="sr-only">Chi tiết</span>
              </div>
              {relatedJobs.map((item) => (
                <JobItem
                  key={item.id}
                  item={item}
                  company={companiesMap[item.idCompany]}
                  variant="row"
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

export default JobDetails;
