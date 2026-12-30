import { useEffect, useState } from "react";
import { useNavigate, useOutletContext, useParams } from "react-router-dom";
import { Button, Divider, Empty, Skeleton, Space, Tag } from "antd";
import {
  ArrowLeftOutlined,
  CalendarOutlined,
  DollarOutlined,
  DownloadOutlined,
  EnvironmentOutlined,
  EyeOutlined,
  FilePdfOutlined,
  FileTextOutlined,
  HomeOutlined,
  LinkOutlined,
  MailOutlined,
  PhoneOutlined,
  TagsOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useDispatch } from "react-redux";
import dayjs from "dayjs";
import { downloadCvResume, findCV, statusCV } from "@/services/cvService";
import { showNotification } from "@/store/notificationSlice";
import { getJobLifecycle } from "@/theme/antdTheme";

function DetailCV() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [previewing, setPreviewing] = useState(false);

  const navigate = useNavigate();
  const { id } = useParams();
  const dispatch = useDispatch();
  const outletContext = useOutletContext();
  const refreshAdminMeta = outletContext?.refreshAdminMeta;

  const handleDownloadResume = async () => {
    setDownloading(true);
    try {
      const blob = await downloadCvResume(id);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = data.resumeFileName || "resume.pdf";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      dispatch(
        showNotification({
          type: "error",
          message:
            error instanceof Error ? error.message : "Không thể tải tệp CV",
        }),
      );
    } finally {
      setDownloading(false);
    }
  };

  const handlePreviewResume = async () => {
    setPreviewing(true);
    try {
      const blob = await downloadCvResume(id);
      const url = URL.createObjectURL(blob);
      window.open(url, "_blank", "noopener,noreferrer");
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (error) {
      dispatch(
        showNotification({
          type: "error",
          message:
            error instanceof Error ? error.message : "Không thể xem trước PDF",
        }),
      );
    } finally {
      setPreviewing(false);
    }
  };

  useEffect(() => {
    const fetchAPI = async () => {
      setLoading(true);
      try {
        const cv = await findCV(id);
        setData(cv);
        if (cv && !cv.statusRead) {
          await statusCV(id, { statusRead: true });
          setData((prev) => (prev ? { ...prev, statusRead: true } : prev));
          refreshAdminMeta?.();
        }
      } catch (error) {
        console.error("Không thể tải CV:", error);
        dispatch(
          showNotification({
            type: "error",
            message: "Không tìm thấy hồ sơ ứng viên",
          }),
        );
        navigate("/admin/manage-cv");
      } finally {
        setLoading(false);
      }
    };
    fetchAPI();
  }, [id, navigate, dispatch, refreshAdminMeta]);

  if (loading) {
    return (
      <div className="surface-card" style={{ padding: 24 }}>
        <Skeleton active paragraph={{ rows: 8 }} />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="surface-card" style={{ padding: 40 }}>
        <Empty description="Không tìm thấy hồ sơ ứng viên" />
      </div>
    );
  }

  const jobLifecycle = data.job ? getJobLifecycle(data.job) : null;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate("/admin/manage-cv")}
            style={{ paddingLeft: 0, marginBottom: 6, color: "#52525B" }}
          >
            Quay về danh sách CV
          </Button>
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <h1 className="admin-page-header__title">{data.fullName}</h1>
            <span className="status-pill status-pill--open">
              <span className="status-pill__dot" />
              Đã đọc
            </span>
          </div>
          <p className="admin-page-header__subtitle tabular-nums">
            Nộp hồ sơ lúc {dayjs(data.createdAt).format("HH:mm • DD/MM/YYYY")}
          </p>
        </div>

        {data.resumeFileKey && (
          <Space>
            <Button
              icon={<EyeOutlined />}
              loading={previewing}
              onClick={handlePreviewResume}
            >
              Xem trước PDF
            </Button>
            <Button
              type="primary"
              icon={<DownloadOutlined />}
              loading={downloading}
              onClick={handleDownloadResume}
            >
              Tải CV
            </Button>
          </Space>
        )}
      </div>

      <div className="detail-grid">
        {/* Candidate Details */}
        <div className="surface-card" style={{ padding: 24 }}>
          <h2 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 700 }}>
            Thông tin ứng viên
          </h2>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
              gap: 12,
              marginBottom: 20,
            }}
          >
            <div className="snapshot-row">
              <div>
                <div className="snapshot-row__label">Họ và tên</div>
                <div className="snapshot-row__value">{data.fullName}</div>
              </div>
              <UserOutlined style={{ color: "#52525B" }} />
            </div>

            <div className="snapshot-row">
              <div>
                <div className="snapshot-row__label">Email liên hệ</div>
                <div className="snapshot-row__value">
                  <a href={`mailto:${data.email}`}>{data.email}</a>
                </div>
              </div>
              <MailOutlined style={{ color: "#1D4ED8" }} />
            </div>

            <div className="snapshot-row">
              <div>
                <div className="snapshot-row__label">Số điện thoại</div>
                <div className="snapshot-row__value tabular-nums">
                  <a href={`tel:${data.phone}`}>{data.phone}</a>
                </div>
              </div>
              <PhoneOutlined style={{ color: "#2444F2" }} />
            </div>

            <div className="snapshot-row">
              <div>
                <div className="snapshot-row__label">Thành phố</div>
                <div className="snapshot-row__value">{data.city}</div>
              </div>
              <HomeOutlined style={{ color: "#D97706" }} />
            </div>
          </div>

          <Divider style={{ margin: "20px 0" }} />

          <div style={{ marginBottom: 20 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                fontWeight: 600,
                marginBottom: 10,
              }}
            >
              <FileTextOutlined />
              Giới thiệu bản thân & Kinh nghiệm
            </div>
            <p
              style={{
                whiteSpace: "pre-line",
                lineHeight: 1.75,
                color: "#3F3F46",
                margin: 0,
                background: "#FAF9F6",
                padding: 16,
                borderRadius: 12,
                border: "1px solid #EAEAE6",
              }}
            >
              {data.description}
            </p>
          </div>

          {(data.resumeFileKey || data.linkProject) && (
            <>
              <Divider style={{ margin: "20px 0" }} />
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {data.resumeFileKey && (
                  <div className="snapshot-row">
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <FilePdfOutlined
                        style={{ fontSize: 22, color: "#DC2626" }}
                      />
                      <div>
                        <div className="snapshot-row__value">
                          {data.resumeFileName || "CV.pdf"}
                        </div>
                        {data.resumeFileSize ? (
                          <div className="snapshot-row__label tabular-nums">
                            {(data.resumeFileSize / (1024 * 1024)).toFixed(2)}{" "}
                            MB • PDF
                          </div>
                        ) : null}
                      </div>
                    </div>
                    <Space>
                      <Button
                        size="small"
                        icon={<EyeOutlined />}
                        loading={previewing}
                        onClick={handlePreviewResume}
                      >
                        Xem
                      </Button>
                      <Button
                        size="small"
                        type="primary"
                        icon={<DownloadOutlined />}
                        loading={downloading}
                        onClick={handleDownloadResume}
                      >
                        Tải về
                      </Button>
                    </Space>
                  </div>
                )}

                {data.linkProject && (
                  <div className="snapshot-row">
                    <div style={{ minWidth: 0 }}>
                      <div className="snapshot-row__label">
                        Liên kết dự án / Portfolio
                      </div>
                      <a
                        href={data.linkProject}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          color: "#1D4ED8",
                          fontWeight: 500,
                          overflowWrap: "anywhere",
                        }}
                      >
                        <LinkOutlined style={{ marginRight: 6 }} />
                        {data.linkProject}
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Applied Job Card */}
        <div className="surface-card" style={{ padding: 20 }}>
          <h2 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 700 }}>
            Vị trí ứng tuyển
          </h2>

          {data.job ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div>
                <div
                  style={{
                    fontSize: 16,
                    fontWeight: 700,
                    color: "#18181B",
                    marginBottom: 8,
                  }}
                >
                  {data.job.name}
                </div>
                {jobLifecycle && (
                  <span
                    className={`status-pill status-pill--${jobLifecycle.tone}`}
                  >
                    <span className="status-pill__dot" />
                    {jobLifecycle.label}
                  </span>
                )}
              </div>

              <div className="snapshot-list">
                <div className="snapshot-row">
                  <div>
                    <div className="snapshot-row__label">Mức lương</div>
                    <div className="snapshot-row__value tabular-nums">
                      {data.job.salary}
                    </div>
                  </div>
                  <DollarOutlined style={{ color: "#2444F2" }} />
                </div>

                <div className="snapshot-row">
                  <div>
                    <div className="snapshot-row__label">Địa điểm</div>
                    <div className="snapshot-row__value">
                      {Array.isArray(data.job.city)
                        ? data.job.city.join(", ")
                        : data.job.city}
                    </div>
                  </div>
                  <EnvironmentOutlined style={{ color: "#1D4ED8" }} />
                </div>

                <div className="snapshot-row">
                  <div>
                    <div className="snapshot-row__label">Thời hạn</div>
                    <div className="snapshot-row__value tabular-nums">
                      {dayjs(data.job.createdAt).format("DD/MM/YYYY")} —{" "}
                      {data.job.expiryAt
                        ? dayjs(data.job.expiryAt).format("DD/MM/YYYY")
                        : "Không giới hạn"}
                    </div>
                  </div>
                  <CalendarOutlined style={{ color: "#52525B" }} />
                </div>
              </div>

              {data.job.tags?.length > 0 && (
                <div>
                  <div
                    style={{
                      fontSize: 12,
                      fontWeight: 600,
                      color: "#52525B",
                      marginBottom: 8,
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <TagsOutlined /> Kỹ năng yêu cầu
                  </div>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                    {data.job.tags.map((tag) => (
                      <Tag key={tag} color="blue" style={{ margin: 0 }}>
                        {tag}
                      </Tag>
                    ))}
                  </div>
                </div>
              )}

              <Button
                block
                onClick={() =>
                  navigate(`/admin/manage-jobs/${data.job.id}`, {
                    state: { record: data.job },
                  })
                }
              >
                Xem chi tiết tin tuyển dụng
              </Button>
            </div>
          ) : (
            <Empty description="Tin tuyển dụng này đã bị xóa" />
          )}
        </div>
      </div>
    </div>
  );
}

export default DetailCV;
