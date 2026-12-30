import { Button, Form, Progress } from "antd";
import {
  ArrowLeftOutlined,
  CalendarOutlined,
  CheckCircleFilled,
  ClockCircleOutlined,
  DollarOutlined,
  EnvironmentOutlined,
  MinusCircleOutlined,
} from "@ant-design/icons";
import dayjs from "dayjs";
import { useNavigate, useOutletContext } from "react-router-dom";
import JobForm from "@/components/admin/JobForm";
import { getInitials, getJobLifecycle } from "@/theme/antdTheme";

function CreateJobPage() {
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const outletContext = useOutletContext();
  const companyName =
    outletContext?.company?.companyName || "Doanh nghiệp của bạn";

  const watched = Form.useWatch([], form);
  const previewValues = watched || {};
  const previewTitle = String(previewValues.name || "").trim();
  const previewSalary = String(previewValues.salary || "").trim();
  const previewTags = Array.isArray(previewValues.tags)
    ? previewValues.tags
    : [];
  const previewCities = Array.isArray(previewValues.city)
    ? previewValues.city
    : [];
  const previewDescription = String(previewValues.description || "").trim();
  const previewExpiry = previewValues.expiryAt || null;
  const previewExpiryIso =
    previewExpiry && dayjs.isDayjs(previewExpiry)
      ? previewExpiry.toISOString()
      : previewExpiry;
  const previewLifecycle = getJobLifecycle({
    status: previewValues.status ?? true,
    expiryAt: previewExpiryIso,
  });

  const checklistItems = [
    { key: "name", label: "Tên công việc", done: Boolean(previewTitle) },
    { key: "salary", label: "Mức lương", done: Boolean(previewSalary) },
    { key: "tags", label: "Kỹ năng yêu cầu", done: previewTags.length > 0 },
    { key: "city", label: "Địa điểm làm việc", done: previewCities.length > 0 },
    { key: "expiryAt", label: "Hạn nộp hồ sơ", done: Boolean(previewExpiry) },
    {
      key: "description",
      label: "Mô tả công việc",
      done: Boolean(previewDescription),
    },
  ];
  const readyCount = checklistItems.filter((item) => item.done).length;
  const readyPercent = Math.round((readyCount / checklistItems.length) * 100);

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
          <h1 className="admin-page-header__title">Đăng tin tuyển dụng mới</h1>
          <p className="admin-page-header__subtitle">
            Điền đầy đủ thông tin vị trí để thu hút ứng viên IT phù hợp nhất.
          </p>
        </div>
      </div>

      <div className="detail-grid">
        <div className="surface-card" style={{ padding: 24 }}>
          <JobForm form={form} />
        </div>

        <aside className="detail-sticky">
          <div className="surface-card" style={{ padding: 20 }}>
            <div className="admin-preview__header">
              <span className="admin-preview__eyebrow">
                <span className="admin-preview__live-dot" />
                Xem trước hiển thị ứng viên
              </span>
              <span
                className={`status-pill status-pill--${previewLifecycle.tone}`}
              >
                <span className="status-pill__dot" />
                {previewLifecycle.label}
              </span>
            </div>

            <div className="admin-preview__card">
              <div className="admin-preview__head">
                <div className="admin-preview__avatar">
                  {getInitials(companyName)}
                </div>
                <div className="admin-preview__title-wrap">
                  <h2
                    className={`admin-preview__title${
                      previewTitle ? "" : " is-placeholder"
                    }`}
                  >
                    {previewTitle || "Tiêu đề vị trí tuyển dụng..."}
                  </h2>
                  <div className="admin-preview__subtitle">{companyName}</div>
                </div>
              </div>

              <div
                className={`admin-preview__salary tabular-nums${
                  previewSalary ? "" : " is-placeholder"
                }`}
              >
                <DollarOutlined />
                <span>{previewSalary || "Chưa nhập mức lương"}</span>
              </div>

              <div className="admin-preview__tags">
                {previewTags.length > 0 ? (
                  <>
                    {previewTags.slice(0, 6).map((tag) => (
                      <span key={tag} className="admin-preview__tag">
                        {tag}
                      </span>
                    ))}
                    {previewTags.length > 6 && (
                      <span className="admin-preview__tag tabular-nums">
                        +{previewTags.length - 6}
                      </span>
                    )}
                  </>
                ) : (
                  <span
                    className="admin-preview__tag"
                    style={{ color: "#A1A1AA" }}
                  >
                    Chưa chọn kỹ năng yêu cầu
                  </span>
                )}
              </div>

              <p
                className={`admin-preview__desc${
                  previewDescription ? "" : " is-placeholder"
                }`}
              >
                {previewDescription ||
                  "Mô tả trách nhiệm, yêu cầu kinh nghiệm và quyền lợi sẽ hiển thị tại đây..."}
              </p>

              <div className="admin-preview__meta">
                <div className="admin-preview__meta-row">
                  <EnvironmentOutlined />
                  <span>
                    {previewCities.length > 0
                      ? previewCities.join(", ")
                      : "Chưa chọn địa điểm làm việc"}
                  </span>
                </div>
                <div className="admin-preview__meta-row tabular-nums">
                  <CalendarOutlined />
                  <span>
                    Hạn nộp:{" "}
                    {previewExpiry && dayjs.isDayjs(previewExpiry)
                      ? previewExpiry.format("DD/MM/YYYY HH:mm")
                      : "Chưa chọn hạn nộp"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="surface-card" style={{ padding: 20 }}>
            <div className="admin-preview__header" style={{ marginBottom: 8 }}>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 7,
                  fontSize: 15,
                  fontWeight: 700,
                  color: "#0B0C10",
                }}
              >
                <ClockCircleOutlined style={{ color: "#2444F2" }} />
                Mức độ sẵn sàng đăng tin
              </span>
              <span
                className="tabular-nums"
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#2444F2",
                }}
              >
                {readyCount}/{checklistItems.length} mục
              </span>
            </div>

            <Progress
              percent={readyPercent}
              strokeColor="#2444F2"
              trailColor="#EAEAE6"
              showInfo={false}
              size="small"
            />

            <div className="admin-checklist">
              {checklistItems.map((item) => (
                <div
                  key={item.key}
                  className={`admin-checklist__item${
                    item.done ? " admin-checklist__item--done" : ""
                  }`}
                >
                  <span className="admin-checklist__label">
                    {item.done ? (
                      <CheckCircleFilled style={{ color: "#2444F2" }} />
                    ) : (
                      <MinusCircleOutlined style={{ color: "#A1A1AA" }} />
                    )}
                    {item.label}
                  </span>
                  <span
                    className={`admin-checklist__state${
                      item.done ? " admin-checklist__state--done" : ""
                    }`}
                  >
                    {item.done ? "Đã điền" : "Bắt buộc"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default CreateJobPage;
