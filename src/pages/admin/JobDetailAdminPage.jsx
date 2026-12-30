import { useCallback, useEffect, useState } from "react";
import { Button, Empty, Skeleton, Space, Tag } from "antd";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeftOutlined,
  CalendarOutlined,
  DollarOutlined,
  EnvironmentOutlined,
  FileTextOutlined,
  TagsOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { findJobs } from "@/services/jobService";
import { getJobLifecycle } from "@/theme/antdTheme";
import EditJob from "@/components/admin/EditJobModal";
import DeleteJob from "@/components/admin/DeleteJobButton";

function DetailJob() {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();

  const [job, setJob] = useState(location.state?.record || null);
  const [loading, setLoading] = useState(!location.state?.record);

  const loadJob = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await findJobs(id);
      setJob(res || null);
    } catch (error) {
      console.error("Không thể tải chi tiết công việc:", error);
      setJob(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    if (!location.state?.record) {
      loadJob();
    }
  }, [location.state?.record, loadJob]);

  if (loading) {
    return (
      <div className="surface-card" style={{ padding: 24 }}>
        <Skeleton active paragraph={{ rows: 7 }} />
      </div>
    );
  }

  if (!job) {
    return (
      <div className="surface-card" style={{ padding: 40 }}>
        <Empty description="Không tìm thấy thông tin tin tuyển dụng">
          <Button onClick={() => navigate("/admin/manage-jobs")}>
            Quay về danh sách tin
          </Button>
        </Empty>
      </div>
    );
  }

  const lifecycle = getJobLifecycle(job);

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate("/admin/manage-jobs")}
            style={{ paddingLeft: 0, marginBottom: 6, color: "#52525B" }}
          >
            Quay về danh sách tin
          </Button>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <h1 className="admin-page-header__title">{job.name}</h1>
            <span className={`status-pill status-pill--${lifecycle.tone}`}>
              <span className="status-pill__dot" />
              {lifecycle.label}
            </span>
          </div>
        </div>

        <Space>
          <EditJob record={job} onUpdate={loadJob} buttonText="Chỉnh sửa" />
          <DeleteJob
            record={job}
            onUpdate={() => navigate("/admin/manage-jobs")}
            buttonText="Xóa tin"
          />
        </Space>
      </div>

      <div className="detail-grid">
        <div className="surface-card" style={{ padding: 24 }}>
          <div style={{ marginBottom: 20 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: 14,
                fontWeight: 600,
                marginBottom: 10,
              }}
            >
              <TagsOutlined style={{ color: "#1D4ED8" }} />
              Kỹ năng yêu cầu
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {job.tags?.map((tag) => (
                <Tag color="blue" key={tag} style={{ margin: 0 }}>
                  {tag}
                </Tag>
              ))}
            </div>
          </div>

          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontSize: 14,
                fontWeight: 600,
                marginBottom: 10,
              }}
            >
              <FileTextOutlined style={{ color: "#18181B" }} />
              Mô tả công việc
            </div>
            <p
              style={{
                whiteSpace: "pre-line",
                lineHeight: 1.75,
                color: "#3F3F46",
                margin: 0,
              }}
            >
              {job.description}
            </p>
          </div>
        </div>

        <div className="surface-card" style={{ padding: 20 }}>
          <h2 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 700 }}>
            Thông tin tổng quan
          </h2>
          <div className="snapshot-list">
            <div className="snapshot-row">
              <div>
                <div className="snapshot-row__label">Mức lương</div>
                <div className="snapshot-row__value tabular-nums">
                  {job.salary}
                </div>
              </div>
              <DollarOutlined style={{ color: "#2444F2", fontSize: 16 }} />
            </div>

            <div className="snapshot-row">
              <div>
                <div className="snapshot-row__label">Địa điểm làm việc</div>
                <div className="snapshot-row__value">
                  {Array.isArray(job.city)
                    ? job.city.join(", ")
                    : job.city || "Chưa cập nhật"}
                </div>
              </div>
              <EnvironmentOutlined style={{ color: "#1D4ED8", fontSize: 16 }} />
            </div>

            <div className="snapshot-row">
              <div>
                <div className="snapshot-row__label">Ngày đăng</div>
                <div className="snapshot-row__value tabular-nums">
                  {dayjs(job.createdAt).format("DD/MM/YYYY HH:mm")}
                </div>
              </div>
              <CalendarOutlined style={{ color: "#52525B", fontSize: 16 }} />
            </div>

            <div className="snapshot-row">
              <div>
                <div className="snapshot-row__label">Hạn nộp hồ sơ</div>
                <div className="snapshot-row__value tabular-nums">
                  {job.expiryAt
                    ? dayjs(job.expiryAt).format("DD/MM/YYYY HH:mm")
                    : "Không giới hạn"}
                </div>
              </div>
              <CalendarOutlined style={{ color: "#DC2626", fontSize: 16 }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default DetailJob;
