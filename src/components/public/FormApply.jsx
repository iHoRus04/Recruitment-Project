import { useState } from "react";
import { Alert, Button, Col, Form, Input, Row, Select, Upload } from "antd";
import {
  InboxOutlined,
  MailOutlined,
  PhoneOutlined,
  SendOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { useDispatch } from "react-redux";
import { applyCv } from "@/services/cvService";
import { showNotification } from "@/store/notificationSlice";

const { Dragger } = Upload;

function FormApply({ data, id, onClose }) {
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const dispatch = useDispatch();

  const onFinish = async (values) => {
    setSubmitting(true);
    try {
      const newCV = new FormData();
      newCV.append("idJob", id);
      for (const field of ["fullName", "email", "city", "phone", "description"]) {
        newCV.append(field, values[field]?.trim?.() ?? values[field]);
      }
      const selectedFile = values.resumeFile?.[0]?.originFileObj;
      if (selectedFile) {
        newCV.append("resumeFile", selectedFile);
      }
      const res = await applyCv(newCV);
      if (res) {
        dispatch(
          showNotification({
            type: "success",
            message: "Nộp hồ sơ thành công",
            description:
              "Nhà tuyển dụng sẽ xem xét CV của bạn và phản hồi sớm nhất.",
          }),
        );
        form.resetFields();
        setSubmitted(true);
        onClose?.();
      } else {
        dispatch(
          showNotification({
            type: "error",
            message: "Nộp hồ sơ thất bại",
          }),
        );
      }
    } catch (err) {
      dispatch(
        showNotification({
          type: "error",
          message:
            err instanceof Error ? err.message : "Có lỗi xảy ra khi nộp hồ sơ",
        }),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const cities = Array.isArray(data?.city) ? data.city : [];

  return (
    <div>
      {submitted && (
        <Alert
          type="success"
          showIcon
          closable
          onClose={() => setSubmitted(false)}
          className="ed-success-enter"
          style={{ marginBottom: 20, borderRadius: 8 }}
          message="Hồ sơ của bạn đã được gửi thành công"
          description="Cảm ơn bạn đã ứng tuyển. Nhà tuyển dụng sẽ liên hệ qua email hoặc số điện thoại bạn đã cung cấp."
        />
      )}

      <Form
        layout="vertical"
        form={form}
        onFinish={onFinish}
        id="applyForm"
      >
        <Form.Item
          label="Họ và tên"
          name="fullName"
          rules={[
            { required: true, message: "Vui lòng nhập họ tên" },
            {
              pattern: /^[^0-9]+$/,
              message: "Họ tên không được chứa chữ số",
            },
          ]}
        >
          <Input
            id="apply-fullname"
            prefix={<UserOutlined style={{ color: "#6B6F7A" }} />}
            placeholder="Nguyễn Văn A"
            autoComplete="name"
          />
        </Form.Item>

        <Row gutter={12}>
          <Col xs={24} sm={12}>
            <Form.Item
              label="Email"
              name="email"
              rules={[
                { required: true, message: "Vui lòng nhập email" },
                { type: "email", message: "Email không hợp lệ" },
              ]}
            >
              <Input
                prefix={<MailOutlined style={{ color: "#6B6F7A" }} />}
                placeholder="ungvien@gmail.com"
                autoComplete="email"
              />
            </Form.Item>
          </Col>

          <Col xs={24} sm={12}>
            <Form.Item
              label="Số điện thoại"
              name="phone"
              rules={[
                { required: true, message: "Vui lòng nhập số điện thoại" },
                {
                  pattern: /^0\d{9}$/,
                  message: "Gồm 10 số, bắt đầu bằng 0",
                },
              ]}
            >
              <Input
                prefix={<PhoneOutlined style={{ color: "#6B6F7A" }} />}
                maxLength={10}
                placeholder="0912345678"
                autoComplete="tel"
              />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item
          label="Thành phố làm việc mong muốn"
          name="city"
          rules={[{ required: true, message: "Vui lòng chọn thành phố" }]}
        >
          <Select
            placeholder="Chọn địa điểm làm việc"
            options={cities.map((c) => ({ value: c, label: c }))}
          />
        </Form.Item>

        <Form.Item
          label="Giới thiệu bản thân & Kinh nghiệm"
          name="description"
          rules={[
            { required: true, message: "Vui lòng nhập giới thiệu bản thân" },
          ]}
        >
          <Input.TextArea
            rows={4}
            placeholder="Tóm tắt kinh nghiệm, dự án nổi bật hoặc liên kết GitHub/Portfolio..."
          />
        </Form.Item>

        <Form.Item
          label="Đính kèm CV (PDF, không bắt buộc)"
          name="resumeFile"
          valuePropName="fileList"
          getValueFromEvent={(event) => event?.fileList}
          rules={[
            {
              validator: (_rule, fileList) => {
                const file = fileList?.[0]?.originFileObj;
                if (!file) return Promise.resolve();
                if (
                  file.type !== "application/pdf" ||
                  !file.name.toLowerCase().endsWith(".pdf")
                ) {
                  return Promise.reject(
                    new Error("Chỉ chấp nhận tệp định dạng PDF"),
                  );
                }
                if (file.size > 5 * 1024 * 1024) {
                  return Promise.reject(
                    new Error("Dung lượng tệp tối đa là 5 MB"),
                  );
                }
                return Promise.resolve();
              },
            },
          ]}
        >
          <Dragger
            accept=".pdf,application/pdf"
            maxCount={1}
            beforeUpload={() => false}
          >
            <p className="ant-upload-drag-icon" style={{ marginBottom: 8 }}>
              <InboxOutlined style={{ color: "#2444F2" }} />
            </p>
            <p className="ant-upload-text" style={{ fontSize: 14, margin: 0 }}>
              Kéo thả tệp CV vào đây hoặc bấm để chọn
            </p>
            <p
              className="ant-upload-hint"
              style={{ fontSize: 12, color: "#6B6F7A", marginTop: 4 }}
            >
              Hỗ trợ định dạng PDF • Tối đa 5 MB
            </p>
          </Dragger>
        </Form.Item>

        <Form.Item style={{ marginBottom: 0 }}>
          <Button
            type="primary"
            size="large"
            htmlType="submit"
            block
            icon={<SendOutlined />}
            loading={submitting}
          >
            {submitting ? "Đang gửi hồ sơ..." : "Nộp hồ sơ ứng tuyển"}
          </Button>
        </Form.Item>
      </Form>
    </div>
  );
}

export default FormApply;
