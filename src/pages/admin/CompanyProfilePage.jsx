import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { Button, Col, Form, Input, Progress, Row, Skeleton, Space } from "antd";
import {
  CheckCircleFilled,
  ClockCircleOutlined,
  EditOutlined,
  EnvironmentOutlined,
  ExportOutlined,
  GlobalOutlined,
  MailOutlined,
  MinusCircleOutlined,
  PhoneOutlined,
  SaveOutlined,
  TeamOutlined,
} from "@ant-design/icons";
import { useDispatch } from "react-redux";
import { useOutletContext } from "react-router-dom";
import { editCompany, findCompany } from "@/services/companiesService";
import { showNotification } from "@/store/notificationSlice";
import { getInitials } from "@/theme/antdTheme";

const PROFILE_FIELDS = [
  { key: "companyName", label: "Tên công ty" },
  { key: "phone", label: "Số điện thoại" },
  { key: "email", label: "Email liên hệ" },
  { key: "address", label: "Địa chỉ trụ sở" },
  { key: "website", label: "Website" },
  { key: "quantityPeople", label: "Quy mô nhân sự" },
  { key: "workingTime", label: "Thời gian làm việc" },
  { key: "description", label: "Mô tả ngắn" },
  { key: "detail", label: "Chi tiết doanh nghiệp" },
];

function getSafeWebsiteHref(raw) {
  const trimmed = String(raw || "").trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(trimmed)) {
    return `https://${trimmed}`;
  }
  return null;
}

function InfoCompany() {
  const [form] = Form.useForm();
  const [edit, setEdit] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [data, setData] = useState({});

  const companyId = Cookies.get("companyId");
  const dispatch = useDispatch();
  const outletContext = useOutletContext();
  const refreshAdminMeta = outletContext?.refreshAdminMeta;
  const watched = Form.useWatch([], form);

  const hdSave = async (values) => {
    setSaving(true);
    try {
      await editCompany(companyId, values);
      setData(values);
      refreshAdminMeta?.();
      dispatch(
        showNotification({
          type: "success",
          message: "Cập nhật thông tin công ty thành công",
        }),
      );
      setEdit(false);
    } catch (error) {
      dispatch(
        showNotification({
          type: "error",
          message:
            error instanceof Error
              ? error.message
              : "Cập nhật thông tin thất bại",
        }),
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleEdit = () => {
    if (edit) {
      form.setFieldsValue(data);
      setEdit(false);
    } else {
      setEdit(true);
    }
  };

  useEffect(() => {
    const fetchAPI = async () => {
      if (!companyId) {
        setInitialLoading(false);
        return;
      }
      setInitialLoading(true);
      try {
        const res = await findCompany(companyId);
        if (res) {
          setData(res);
          form.setFieldsValue(res);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setInitialLoading(false);
      }
    };
    fetchAPI();
  }, [companyId, form]);

  const preview = edit ? { ...data, ...(watched || {}) } : data;
  const completedFields = PROFILE_FIELDS.filter((item) =>
    Boolean(String(preview[item.key] ?? "").trim()),
  );
  const missingFields = PROFILE_FIELDS.filter(
    (item) => !String(preview[item.key] ?? "").trim(),
  );
  const completenessPercent = Math.round(
    (completedFields.length / PROFILE_FIELDS.length) * 100,
  );
  const safeWebsiteHref = getSafeWebsiteHref(preview.website);

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-header__title">Thông tin công ty</h1>
          <p className="admin-page-header__subtitle">
            Cập nhật hồ sơ doanh nghiệp hiển thị trên trang tuyển dụng ứng viên.
          </p>
        </div>

        <Space>
          <Button
            type={edit ? "default" : "primary"}
            icon={edit ? null : <EditOutlined />}
            onClick={toggleEdit}
            disabled={initialLoading || saving}
          >
            {edit ? "Hủy" : "Chỉnh sửa"}
          </Button>
          {edit && (
            <Button
              type="primary"
              icon={<SaveOutlined />}
              loading={saving}
              onClick={() => form.submit()}
            >
              Lưu thay đổi
            </Button>
          )}
        </Space>
      </div>

      <div className="detail-grid">
        <div className="surface-card" style={{ padding: 24 }}>
          {initialLoading ? (
            <Skeleton active paragraph={{ rows: 7 }} />
          ) : (
            <Form
              form={form}
              onFinish={hdSave}
              layout="vertical"
              disabled={!edit}
            >
              <Form.Item
                name="companyName"
                label="Tên công ty"
                rules={[
                  { required: true, message: "Vui lòng nhập tên công ty" },
                ]}
              >
                <Input placeholder="Nhập tên công ty..." />
              </Form.Item>

              <Row gutter={18}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="phone"
                    label="Số điện thoại"
                    rules={[
                      {
                        required: true,
                        message: "Vui lòng nhập số điện thoại",
                      },
                      {
                        pattern: /^0\d{9}$/,
                        message:
                          "Số điện thoại phải bắt đầu bằng 0 và đủ 10 số",
                      },
                    ]}
                  >
                    <Input maxLength={10} placeholder="VD: 0912345678" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="email"
                    label="Email liên hệ"
                    rules={[
                      { required: true, message: "Vui lòng nhập email" },
                      { type: "email", message: "Email không hợp lệ" },
                    ]}
                  >
                    <Input placeholder="VD: hr@company.com" />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={18}>
                <Col xs={24} sm={12}>
                  <Form.Item name="address" label="Địa chỉ trụ sở">
                    <Input placeholder="Nhập địa chỉ công ty..." />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item name="website" label="Website">
                    <Input placeholder="VD: https://company.com" />
                  </Form.Item>
                </Col>
              </Row>

              <Row gutter={18}>
                <Col xs={24} sm={12}>
                  <Form.Item
                    name="quantityPeople"
                    label="Quy mô nhân sự"
                    rules={[
                      {
                        pattern: /^[1-9]\d*$/,
                        message: "Quy mô phải là số nguyên dương",
                      },
                    ]}
                  >
                    <Input placeholder="VD: 150" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item name="workingTime" label="Thời gian làm việc">
                    <Input placeholder="VD: Thứ 2 - Thứ 6 (08:30 - 17:30)" />
                  </Form.Item>
                </Col>
              </Row>

              <Form.Item name="description" label="Mô tả ngắn">
                <Input.TextArea
                  rows={4}
                  placeholder="Giới thiệu tổng quan về lĩnh vực hoạt động..."
                />
              </Form.Item>
              <Form.Item
                name="detail"
                label="Chi tiết doanh nghiệp"
                style={{ marginBottom: 0 }}
              >
                <Input.TextArea
                  rows={5}
                  placeholder="Văn hóa làm việc, phúc lợi, công nghệ sử dụng..."
                />
              </Form.Item>
            </Form>
          )}
        </div>

        <aside className="detail-sticky">
          <div className="surface-card" style={{ padding: 20 }}>
            {initialLoading ? (
              <Skeleton active paragraph={{ rows: 5 }} />
            ) : (
              <>
                <div className="admin-preview__header">
                  <span className="admin-preview__eyebrow">
                    <span className="admin-preview__live-dot" />
                    Xem trước hồ sơ công khai
                  </span>
                  <span
                    className={`status-pill status-pill--${edit ? "open" : "info"}`}
                  >
                    <span className="status-pill__dot" />
                    {edit ? "Đang chỉnh sửa" : "Đang hiển thị"}
                  </span>
                </div>

                <div className="admin-preview__card">
                  <div className="admin-preview__head">
                    <div className="admin-preview__avatar">
                      {getInitials(preview.companyName)}
                    </div>
                    <div className="admin-preview__title-wrap">
                      <h2
                        className={`admin-preview__title${
                          preview.companyName?.trim() ? "" : " is-placeholder"
                        }`}
                      >
                        {preview.companyName?.trim() || "Tên công ty của bạn"}
                      </h2>
                      <div className="admin-preview__subtitle tabular-nums">
                        {preview.quantityPeople
                          ? `${preview.quantityPeople} nhân sự`
                          : "Chưa cập nhật quy mô"}
                      </div>
                    </div>
                  </div>

                  <p
                    className={`admin-preview__desc${
                      preview.description?.trim() ? "" : " is-placeholder"
                    }`}
                  >
                    {preview.description?.trim() ||
                      "Chưa có mô tả ngắn. Thêm giới thiệu tổng quan giúp ứng viên hiểu nhanh về doanh nghiệp."}
                  </p>

                  <div className="admin-preview__meta">
                    <div className="admin-preview__meta-row">
                      <EnvironmentOutlined />
                      <span>
                        {preview.address?.trim() || "Chưa cập nhật địa chỉ"}
                      </span>
                    </div>
                    <div className="admin-preview__meta-row">
                      <ClockCircleOutlined />
                      <span>
                        {preview.workingTime?.trim() ||
                          "Chưa cập nhật thời gian làm việc"}
                      </span>
                    </div>
                    <div className="admin-preview__meta-row">
                      <MailOutlined />
                      <span>
                        {preview.email?.trim() || "Chưa cập nhật email"}
                      </span>
                    </div>
                    <div className="admin-preview__meta-row tabular-nums">
                      <PhoneOutlined />
                      <span>
                        {preview.phone?.trim() || "Chưa cập nhật số điện thoại"}
                      </span>
                    </div>
                    {preview.website?.trim() && (
                      <div className="admin-preview__meta-row">
                        <GlobalOutlined />
                        {safeWebsiteHref ? (
                          <a
                            href={safeWebsiteHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="admin-preview__link"
                          >
                            {preview.website.trim()}
                          </a>
                        ) : (
                          <span>{preview.website.trim()}</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {companyId && (
                  <Button
                    block
                    icon={<ExportOutlined />}
                    style={{ marginTop: 14 }}
                    onClick={() =>
                      window.open(
                        `/companies/${companyId}`,
                        "_blank",
                        "noopener,noreferrer",
                      )
                    }
                  >
                    Xem trang công khai
                  </Button>
                )}
              </>
            )}
          </div>

          <div className="surface-card" style={{ padding: 20 }}>
            {initialLoading ? (
              <Skeleton active paragraph={{ rows: 3 }} />
            ) : (
              <>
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
                    <TeamOutlined style={{ color: "#2444F2" }} />
                    Độ hoàn thiện hồ sơ
                  </span>
                  <span
                    className="tabular-nums"
                    style={{
                      fontSize: 14,
                      fontWeight: 700,
                      color: "#2444F2",
                    }}
                  >
                    {completenessPercent}%
                  </span>
                </div>

                <Progress
                  percent={completenessPercent}
                  strokeColor="#2444F2"
                  trailColor="#EAEAE6"
                  showInfo={false}
                  size="small"
                />

                <p
                  className="tabular-nums"
                  style={{
                    margin: "8px 0 0",
                    fontSize: 12,
                    color: "#6B6F7A",
                  }}
                >
                  Đã hoàn thành {completedFields.length}/{PROFILE_FIELDS.length}{" "}
                  mục thông tin doanh nghiệp.
                </p>

                {missingFields.length === 0 ? (
                  <div
                    className="admin-checklist__item admin-checklist__item--done"
                    style={{ marginTop: 12 }}
                  >
                    <span className="admin-checklist__label">
                      <CheckCircleFilled style={{ color: "#2444F2" }} />
                      Hồ sơ doanh nghiệp đã đầy đủ 100%
                    </span>
                  </div>
                ) : (
                  <div className="admin-checklist">
                    {missingFields.map((field) => (
                      <div key={field.key} className="admin-checklist__item">
                        <span className="admin-checklist__label">
                          <MinusCircleOutlined style={{ color: "#A1A1AA" }} />
                          {field.label}
                        </span>
                        <span className="admin-checklist__state">Còn trống</span>
                      </div>
                    ))}
                  </div>
                )}

                {!edit && missingFields.length > 0 && (
                  <Button
                    type="link"
                    style={{ padding: "8px 0 0", height: "auto" }}
                    onClick={() => setEdit(true)}
                  >
                    Bổ sung thông tin còn thiếu
                  </Button>
                )}
              </>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default InfoCompany;
