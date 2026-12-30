import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { Empty, Input, Skeleton } from "antd";
import {
  ArrowRightOutlined,
  EnvironmentOutlined,
  SearchOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { Link } from "react-router-dom";
import { getCompany } from "@/services/companiesService";
import { getJobs, isJobAcceptingApplications } from "@/services/jobService";
import { getInitials } from "@/theme/antdTheme";

function Company() {
  const [data, setData] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const deferredSearch = useDeferredValue(searchTerm);

  useEffect(() => {
    const fetchAPI = async () => {
      try {
        const [companiesRes, jobsRes] = await Promise.all([
          getCompany(),
          getJobs(),
        ]);
        setData(Array.isArray(companiesRes) ? companiesRes : []);
        setJobs(
          Array.isArray(jobsRes)
            ? jobsRes.filter(isJobAcceptingApplications)
            : [],
        );
      } catch (err) {
        console.error("Lỗi tải danh sách công ty:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAPI();
  }, []);

  const openJobsByCompany = useMemo(() => {
    return jobs.reduce((acc, job) => {
      const cid = String(job.idCompany);
      acc[cid] = (acc[cid] || 0) + 1;
      return acc;
    }, {});
  }, [jobs]);

  const filteredCompanies = useMemo(() => {
    const q = deferredSearch.trim().toLocaleLowerCase();
    if (!q) return data;
    return data.filter(
      (item) =>
        item.companyName?.toLocaleLowerCase().includes(q) ||
        item.address?.toLocaleLowerCase().includes(q),
    );
  }, [data, deferredSearch]);

  return (
    <div>
      {/* Dark Ink Editorial Header */}
      <section className="ed-page-banner">
        <svg
          className="ed-hero__fold"
          viewBox="0 0 1440 260"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polygon
            points="920,0 1440,0 1440,260"
            fill="rgba(36,68,242,0.34)"
          />
        </svg>

        <div
          className="editorial-container"
          style={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            gap: 20,
            flexWrap: "wrap",
          }}
        >
          <div>
            <div className="ed-eyebrow ed-eyebrow--light">
              <span className="ed-eyebrow__mark">+</span>
              <span>Danh bạ đối tác công nghệ</span>
            </div>
            <h1 className="ed-page-banner__title">Doanh nghiệp công nghệ</h1>
            <p className="ed-page-banner__sub tabular-nums">
              {loading
                ? "Đang tải danh sách công ty..."
                : `Khám phá ${filteredCompanies.length} doanh nghiệp và các đội ngũ kỹ thuật đang tuyển dụng`}
            </p>
          </div>

          <Input
            size="large"
            allowClear
            prefix={<SearchOutlined style={{ color: "#6B6F7A" }} />}
            placeholder="Tìm theo tên công ty hoặc địa điểm..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ width: 320, maxWidth: "100%" }}
          />
        </div>
      </section>

      <div
        className="editorial-container"
        style={{ paddingTop: 36, paddingBottom: 64 }}
      >
        {loading ? (
          <div className="ed-box">
            <Skeleton active paragraph={{ rows: 6 }} />
          </div>
        ) : filteredCompanies.length > 0 ? (
          <div className="company-grid">
            {filteredCompanies.map((item) => {
              const openCount = openJobsByCompany[String(item.id)] || 0;
              return (
                <Link
                  key={item.id}
                  to={`/companies/${item.id}`}
                  className="company-card"
                >
                  <div className="company-card__head">
                    <div className="company-card__avatar" aria-hidden="true">
                      {getInitials(item.companyName)}
                    </div>
                    <h2 className="company-card__name">{item.companyName}</h2>
                  </div>

                  <div className="company-card__meta">
                    {item.quantityPeople && (
                      <div className="company-card__meta-item">
                        <TeamOutlined style={{ marginTop: 3 }} />
                        <span>{item.quantityPeople} nhân viên</span>
                      </div>
                    )}
                    {item.address && (
                      <div className="company-card__meta-item">
                        <EnvironmentOutlined style={{ marginTop: 3 }} />
                        <span>{item.address}</span>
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
          <div className="ed-box" style={{ padding: 56 }}>
            <Empty description="Không tìm thấy công ty phù hợp" />
          </div>
        )}
      </div>
    </div>
  );
}

export default Company;
