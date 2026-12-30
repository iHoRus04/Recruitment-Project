import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Empty, Skeleton } from "antd";
import {
  ArrowRightOutlined,
  CloudServerOutlined,
  CodeOutlined,
  DatabaseOutlined,
  DeploymentUnitOutlined,
  EnvironmentOutlined,
  HighlightOutlined,
  LayoutOutlined,
  LineChartOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
import Cookies from "js-cookie";
import SearchForm from "@/components/public/SearchForm";
import Reveal from "@/components/common/Reveal";
import HeroFoldBackdrop from "@/components/public/HeroFoldBackdrop";
import CountUp from "@/components/common/CountUp";
import JobItem from "@/components/public/JobItem";
import { getJobs, isJobAcceptingApplications } from "@/services/jobService";
import { getCompany } from "@/services/companiesService";
import { IT_SECTORS, matchJobToSector } from "@/constants/jobOptions";
import { getInitials } from "@/theme/antdTheme";
import { useRecentJobs } from "@/hooks/useRecentJobs";

/* Non-uniform shrinking stagger delays (choreograph rule: never uniform metronome) */
const SECTOR_DELAYS = ["0ms", "45ms", "80ms", "110ms", "135ms", "155ms", "170ms", "185ms"];
const METRIC_DELAYS = ["0ms", "55ms", "100ms", "135ms"];

const SECTOR_ICONS = {
  frontend: <LayoutOutlined style={{ fontSize: 24 }} />,
  backend: <CodeOutlined style={{ fontSize: 24 }} />,
  "data-ai": <DeploymentUnitOutlined style={{ fontSize: 24 }} />,
  "cloud-devops": <CloudServerOutlined style={{ fontSize: 24 }} />,
  design: <HighlightOutlined style={{ fontSize: 24 }} />,
  product: <DatabaseOutlined style={{ fontSize: 24 }} />,
  growth: <LineChartOutlined style={{ fontSize: 24 }} />,
};

function Home() {
  const [jobs, setJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const { recentIds } = useRecentJobs();
  const heroRef = useRef(null);

  const navigate = useNavigate();
  const outletContext = useOutletContext();
  const openAuthModal = outletContext?.openAuthModal;
  const token = Cookies.get("token");

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [jobRes, companyRes] = await Promise.all([
          getJobs(),
          getCompany(),
        ]);
        setJobs(
          Array.isArray(jobRes)
            ? [...jobRes].filter(isJobAcceptingApplications).reverse()
            : [],
        );
        setCompanies(Array.isArray(companyRes) ? companyRes : []);
      } catch (error) {
        console.error("Không thể tải dữ liệu trang chủ:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, []);

  const companyMap = useMemo(
    () => Object.fromEntries(companies.map((c) => [c.id, c])),
    [companies],
  );

  const openJobsByCompany = useMemo(() => {
    return jobs.reduce((acc, job) => {
      const cid = String(job.idCompany);
      acc[cid] = (acc[cid] || 0) + 1;
      return acc;
    }, {});
  }, [jobs]);

  const stats = useMemo(() => {
    const citySet = new Set();
    const tagSet = new Set();
    jobs.forEach((job) => {
      if (Array.isArray(job.city)) {
        job.city.forEach((c) => c && citySet.add(c));
      }
      if (Array.isArray(job.tags)) {
        job.tags.forEach((t) => t && tagSet.add(t));
      }
    });
    return {
      jobsCount: jobs.length,
      companiesCount: companies.length,
      citiesCount: citySet.size,
      tagsCount: tagSet.size,
    };
  }, [jobs, companies]);

  const sectorCounts = useMemo(() => {
    return Object.fromEntries(
      IT_SECTORS.map((sector) => [
        sector.key,
        jobs.filter((job) => matchJobToSector(job, sector.key)).length,
      ]),
    );
  }, [jobs]);

  const latestJobs = useMemo(() => jobs.slice(0, 6), [jobs]);
  const featuredCompanies = useMemo(() => companies.slice(0, 4), [companies]);

  const recentOpenJobs = useMemo(() => {
    if (recentIds.length === 0 || jobs.length === 0) return [];
    const jobsById = new Map(jobs.map((job) => [String(job.id), job]));
    return recentIds
      .map((rid) => jobsById.get(rid))
      .filter(Boolean)
      .slice(0, 4);
  }, [recentIds, jobs]);

  const handleEmployerClick = () => {
    if (token) {
      navigate("/admin");
    } else {
      openAuthModal?.("register");
    }
  };

  return (
    <div>
      {/* 1. Electric Blue Folded Swiss Hero */}
      <section className="ed-hero" ref={heroRef}>
        <HeroFoldBackdrop containerRef={heroRef} />

        <div className="editorial-container ed-hero__inner">
          <div className="ed-eyebrow ed-eyebrow--light ed-hero-anim-eyebrow">
            <span className="ed-eyebrow__mark">++</span>
            <span className="tabular-nums">
              {loading
                ? "TUYỂN DỤNG CÔNG NGHỆ CHUYÊN SÂU"
                : `ĐANG MỞ TUYỂN ${stats.jobsCount} VỊ TRÍ IT • ${stats.companiesCount} DOANH NGHIỆP`}
            </span>
          </div>

          <div className="ed-hero__top-grid">
            <h1 className="ed-hero__title ed-hero-anim-title">
              Tuyển dụng Nhân sự Công nghệ Chuyên sâu
            </h1>

            <div className="ed-hero__side ed-hero-anim-side">
              <p className="ed-hero__lead">
                Kết nối trực tiếp kỹ sư phần mềm, dữ liệu và thiết kế sản phẩm
                với các doanh nghiệp công nghệ minh bạch mức lương và quy trình.
              </p>
              <div className="ed-hero__cta-row">
                <Link to="/search" className="ed-hero__pill-white">
                  Khám phá việc làm{" "}
                  <ArrowRightOutlined style={{ fontSize: 12 }} />
                </Link>
                <button
                  type="button"
                  className="ed-hero__pill-outline"
                  onClick={handleEmployerClick}
                >
                  {token ? "Trang quản lý HR" : "Dành cho Nhà tuyển dụng"}
                </button>
              </div>
            </div>
          </div>

          <div className="ed-hero-anim-search">
            <SearchForm jobs={jobs} loading={loading} />
          </div>
        </div>
      </section>

      {/* 2. Partner Wordmark Strip (Infinite Marquee when >= 3 companies) */}
      {companies.length > 0 && (
        <div className="ed-logo-strip">
          <div className="editorial-container ed-logo-strip__inner">
            <span className="ed-logo-strip__label">Doanh nghiệp tuyển dụng</span>
            {companies.length >= 3 ? (
              <div className="ed-marquee">
                <div className="ed-marquee__track">
                  <div className="ed-marquee__group">
                    {companies.slice(0, 12).map((c) => (
                      <Link
                        key={c.id}
                        to={`/companies/${c.id}`}
                        className="ed-logo-strip__item"
                      >
                        {c.companyName}
                      </Link>
                    ))}
                  </div>
                  <div
                    className="ed-marquee__group ed-marquee__clone"
                    aria-hidden="true"
                  >
                    {companies.slice(0, 12).map((c) => (
                      <Link
                        key={`clone-${c.id}`}
                        to={`/companies/${c.id}`}
                        tabIndex={-1}
                        className="ed-logo-strip__item"
                      >
                        {c.companyName}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="ed-logo-strip__items">
                {companies.map((c) => (
                  <Link
                    key={c.id}
                    to={`/companies/${c.id}`}
                    className="ed-logo-strip__item"
                  >
                    {c.companyName}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 3. Sectors Sharp Architectural Grid */}
      <section className="editorial-section" id="sectors">
        <div className="editorial-container">
          <div className="ed-section-head">
            <div>
              <div className="ed-eyebrow">
                <span className="ed-eyebrow__mark">+</span>
                <span>Lĩnh vực tuyển dụng</span>
              </div>
              <h2 className="ed-section-head__title">
                Các mảng công nghệ trọng điểm
              </h2>
              <p className="ed-section-head__desc">
                Chọn lĩnh vực chuyên môn của bạn để lọc nhanh các vị trí đang mở
                tuyển phù hợp nhất.
              </p>
            </div>
            <Button size="large" onClick={() => navigate("/search")}>
              Xem tất cả vị trí <ArrowRightOutlined style={{ fontSize: 12 }} />
            </Button>
          </div>

          <Reveal mode="group" className="sector-grid">
            {IT_SECTORS.map((sector, index) => {
              const count = sectorCounts[sector.key] || 0;
              return (
                <Link
                  key={sector.key}
                  to={`/search?sector=${sector.key}`}
                  className="sector-cell ed-reveal-item"
                  style={{ "--stagger-delay": SECTOR_DELAYS[index] || "185ms" }}
                >
                  <div className="sector-cell__top">
                    <span className="sector-cell__icon" aria-hidden="true">
                      {SECTOR_ICONS[sector.key]}
                    </span>
                    <span className="sector-cell__plus" aria-hidden="true">
                      +
                    </span>
                  </div>
                  <div>
                    <h3 className="sector-cell__name">{sector.label}</h3>
                    <p className="sector-cell__desc">{sector.description}</p>
                    <span className="sector-cell__count tabular-nums">
                      {loading ? "Đang cập nhật..." : `${count} vị trí đang mở`}
                    </span>
                  </div>
                </Link>
              );
            })}

            <Link
              to="/search"
              className="sector-cell sector-cell--cta ed-reveal-item"
              style={{ "--stagger-delay": SECTOR_DELAYS[7] }}
            >
              <div className="sector-cell__top">
                <span className="sector-cell__icon" style={{ color: "#FFF" }}>
                  <ArrowRightOutlined style={{ fontSize: 22 }} />
                </span>
                <span className="sector-cell__plus" style={{ color: "#7C86F5" }}>
                  ++
                </span>
              </div>
              <div>
                <h3 className="sector-cell__name">Tất cả lĩnh vực</h3>
                <p className="sector-cell__desc">
                  Tìm kiếm tự do theo thành phố, kỹ năng chuyên sâu và tên doanh
                  nghiệp.
                </p>
                <span className="sector-cell__count tabular-nums">
                  Khám phá {stats.jobsCount} vị trí →
                </span>
              </div>
            </Link>
          </Reveal>
        </div>
      </section>

      {/* 4. Dark Ink Editorial Statement & Live Metrics */}
      <section className="editorial-section editorial-section--dark">
        <div className="editorial-container">
          <div className="ed-eyebrow ed-eyebrow--light">
            <span className="ed-eyebrow__mark">++</span>
            <span>Dữ liệu trực tuyến trên hệ thống</span>
          </div>

          <h2 className="ed-metrics-statement">
            Minh bạch mức lương, kỹ năng yêu cầu và trạng thái tuyển dụng theo
            thời gian thực — giúp ứng viên và nhà tuyển dụng gặp đúng người
            nhanh hơn.
          </h2>

          <Reveal
            mode="group"
            className="ed-metrics-grid ed-metrics-grid--drawn"
          >
            <div
              className="ed-metric-item ed-reveal-item"
              style={{ "--stagger-delay": METRIC_DELAYS[0] }}
            >
              <div className="ed-metric-item__figure tabular-nums">
                {loading ? "—" : <CountUp value={stats.jobsCount} />}
              </div>
              <div className="ed-metric-item__label">
                Vị trí IT đang mở và còn hạn tiếp nhận hồ sơ
              </div>
            </div>

            <div
              className="ed-metric-item ed-reveal-item"
              style={{ "--stagger-delay": METRIC_DELAYS[1] }}
            >
              <div className="ed-metric-item__figure tabular-nums">
                {loading ? "—" : <CountUp value={stats.companiesCount} />}
              </div>
              <div className="ed-metric-item__label">
                Doanh nghiệp công nghệ xác thực hồ sơ trên nền tảng
              </div>
            </div>

            <div
              className="ed-metric-item ed-reveal-item"
              style={{ "--stagger-delay": METRIC_DELAYS[2] }}
            >
              <div className="ed-metric-item__figure tabular-nums">
                {loading ? "—" : <CountUp value={stats.citiesCount} />}
              </div>
              <div className="ed-metric-item__label">
                Tỉnh thành có cơ hội việc làm đang hoạt động
              </div>
            </div>

            <div
              className="ed-metric-item ed-reveal-item"
              style={{ "--stagger-delay": METRIC_DELAYS[3] }}
            >
              <div className="ed-metric-item__figure tabular-nums">
                {loading ? "—" : <CountUp value={stats.tagsCount} suffix="+" />}
              </div>
              <div className="ed-metric-item__label">
                Kỹ năng công nghệ và vai trò chuyên môn đang được tìm kiếm
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 5. Latest Jobs — Dovetail Scannable Editorial Rows */}
      <section className="editorial-section">
        <Reveal className="editorial-container">
          <div className="ed-section-head">
            <div>
              <div className="ed-eyebrow">
                <span className="ed-eyebrow__mark">+</span>
                <span>Cơ hội mới nhất</span>
              </div>
              <h2 className="ed-section-head__title">Việc làm đang mở tuyển</h2>
              <p className="ed-section-head__desc">
                Cập nhật liên tục từ các doanh nghiệp công nghệ. Bấm vào từng vị
                trí để xem chi tiết và nộp CV trực tiếp.
              </p>
            </div>
            <Button
              size="large"
              style={{
                background: "#0B0C10",
                borderColor: "#0B0C10",
                color: "#FFFFFF",
              }}
              onClick={() => navigate("/search")}
            >
              Xem thêm việc làm <ArrowRightOutlined style={{ fontSize: 12 }} />
            </Button>
          </div>

          {loading ? (
            <Skeleton active paragraph={{ rows: 6 }} />
          ) : latestJobs.length > 0 ? (
            <div className="ed-job-list">
              <div className="ed-job-list__head">
                <span>Vị trí & Doanh nghiệp</span>
                <span>Kỹ năng</span>
                <span>Mức lương</span>
                <span>Địa điểm</span>
                <span>Ngày đăng</span>
                <span className="sr-only">Chi tiết</span>
              </div>

              {latestJobs.map((job) => (
                <JobItem
                  key={job.id}
                  item={job}
                  company={companyMap[job.idCompany]}
                  variant="row"
                />
              ))}
            </div>
          ) : (
            <div className="ed-box" style={{ padding: 48 }}>
              <Empty description="Hiện chưa có tin tuyển dụng nào đang mở" />
            </div>
          )}
        </Reveal>
      </section>

      {/* 5b. Recently Viewed Jobs (only shown for returning candidates) */}
      {!loading && recentOpenJobs.length > 0 && (
        <section className="editorial-section editorial-section--compact">
          <Reveal className="editorial-container">
            <div className="ed-section-head">
              <div>
                <div className="ed-eyebrow">
                  <span className="ed-eyebrow__mark">+</span>
                  <span>Lịch sử của bạn</span>
                </div>
                <h2 className="ed-section-head__title">Tiếp tục xem gần đây</h2>
              </div>
              <Button
                size="large"
                onClick={() => navigate("/saved-jobs?tab=recent")}
              >
                Xem tất cả <ArrowRightOutlined style={{ fontSize: 12 }} />
              </Button>
            </div>

            <div className="job-grid">
              {recentOpenJobs.map((job) => (
                <JobItem
                  key={job.id}
                  item={job}
                  company={companyMap[job.idCompany]}
                  variant="card"
                />
              ))}
            </div>
          </Reveal>
        </section>
      )}

      {/* 6. Featured Companies — Sharp Architectural Grid */}
      <section className="editorial-section editorial-section--subtle">
        <Reveal className="editorial-container">
          <div className="ed-section-head">
            <div>
              <div className="ed-eyebrow">
                <span className="ed-eyebrow__mark">+</span>
                <span>Danh bạ doanh nghiệp</span>
              </div>
              <h2 className="ed-section-head__title">Doanh nghiệp nổi bật</h2>
              <p className="ed-section-head__desc">
                Tìm hiểu quy mô, văn hóa làm việc và toàn bộ vị trí đang mở tại
                từng công ty.
              </p>
            </div>
            <Button size="large" onClick={() => navigate("/companies")}>
              Tất cả công ty <ArrowRightOutlined style={{ fontSize: 12 }} />
            </Button>
          </div>

          {loading ? (
            <Skeleton active paragraph={{ rows: 4 }} />
          ) : featuredCompanies.length > 0 ? (
            <div className="company-grid">
              {featuredCompanies.map((company) => {
                const openCount = openJobsByCompany[String(company.id)] || 0;
                return (
                  <Link
                    key={company.id}
                    to={`/companies/${company.id}`}
                    className="company-card"
                  >
                    <div className="company-card__head">
                      <div className="company-card__avatar" aria-hidden="true">
                        {getInitials(company.companyName)}
                      </div>
                      <h3 className="company-card__name">
                        {company.companyName}
                      </h3>
                    </div>

                    <div className="company-card__meta">
                      {company.quantityPeople && (
                        <div className="company-card__meta-item">
                          <TeamOutlined style={{ marginTop: 3 }} />
                          <span>{company.quantityPeople} nhân viên</span>
                        </div>
                      )}
                      {company.address && (
                        <div className="company-card__meta-item">
                          <EnvironmentOutlined style={{ marginTop: 3 }} />
                          <span>{company.address}</span>
                        </div>
                      )}
                    </div>

                    <div className="company-card__footer">
                      <span
                        className={`status-pill ${openCount > 0 ? "status-pill--info" : "status-pill--muted"
                          } tabular-nums`}
                      >
                        <span className="status-pill__dot" />
                        {openCount > 0
                          ? `${openCount} vị trí đang mở`
                          : "Chưa mở tuyển"}
                      </span>
                      <span className="ed-round-arrow" aria-hidden="true">
                        <ArrowRightOutlined style={{ fontSize: 12 }} />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="ed-box" style={{ padding: 48 }}>
              <Empty description="Chưa có thông tin doanh nghiệp" />
            </div>
          )}
        </Reveal>
      </section>
    </div>
  );
}

export default Home;
