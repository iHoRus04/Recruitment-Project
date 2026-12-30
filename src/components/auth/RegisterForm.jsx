import { useState } from "react";
import { Button, Col, Form, Input, Row, Tabs, Typography } from "antd";
import {
  BankOutlined,
  LockOutlined,
  MailOutlined,
  PhoneOutlined,
} from "@ant-design/icons";
import { useDispatch } from "react-redux";
import { registerUser } from "@/services/userService";
import { showNotification } from "@/store/notificationSlice";

const { Title, Text } = Typography;

function Register({ toLogin }) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("account");
  const [companyTabEnabled, setCompanyTabEnabled] = useState(false);
  const dispatch = useDispatch();

  const goToCompanyTab = async () => {
    try {
      await form.validateFields(["email", "password", "confirm"]);
      setCompanyTabEnabled(true);
      setActiveTab("company");
    } catch {
      // Ant Design displays inline validation messages.
    }
  };

  const hdSubmit = async (values) => {
    setLoading(true);
    try {
      await registerUser({
        email: values.email.trim(),
        password: values.password,
        company: {
          companyName: values.companyName.trim(),
          email: values.companyEmail?.trim() || null,
          phone: values.phone.trim(),
          address: values.address?.trim() || null,
          website: values.website?.trim() || null,
          quantityPeople: values.quantityPeople?.trim() || null,
          workingTime: values.workingTime?.trim() || null,
          description: values.description?.trim() || null,
          detail: values.detail?.trim() || null,
        },
      });

      dispatch(
        showNotification({
          type: "success",
          message: "Đăng ký tài khoản thành công",
          description: "Bạn có thể đăng nhập ngay để bắt đầu đăng tin tuyển dụng.",
        }),
      );
      form.resetFields();

      if (toLogin) {
        setTimeout(() => {
          toLogin();
        }, 800);
      }
    } catch (error) {
      dispatch(
        showNotification({
          type: "error",
          message: error instanceof Error ? error.message : "Đăng ký thất bại",
        }),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "8px 4px" }}>
      <div style={{ textAlign: "center", marginBottom: 16 }}>
        <Title level={3} style={{ margin: "0 0 6px", fontWeight: 700 }}>
          Đăng ký tài khoản doanh nghiệp
        </Title>
        <Text type="secondary">
          Hoàn tất 2 bước để tạo không gian tuyển dụng trên JobIT
        </Text>
      </div>

      <Form
        form={form}
        name="registerForm"
        layout="vertical"
        requiredMark={false}
        onFinish={hdSubmit}
      >
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: "account",
              label: "1. Thông tin tài khoản",
              children: (
                <>
                  <Form.Item
                    label="Email đăng nhập"
                    name="email"
                    rules={[
                      {
                        required: true,
                        message: "Vui lòng nhập email đăng nhập",
                      },
                      { type: "email", message: "Email không hợp lệ" },
                    ]}
                    hasFeedback
                  >
                    <Input
                      size="large"
                      prefix={<MailOutlined style={{ color: "#71717A" }} />}
                      placeholder="hr@company.com"
                      autoComplete="email"
                    />
                  </Form.Item>

                  <Form.Item
                    label="Mật khẩu"
                    name="password"
                    rules={[
                      { required: true, message: "Vui lòng nhập mật khẩu" },
                      {
                        min: 8,
                        message: "Mật khẩu phải có ít nhất 8 ký tự",
                      },
                    ]}
                    hasFeedback
                  >
                    <Input.Password
                      prefix={<LockOutlined style={{ color: "#71717A" }} />}
                      size="large"
                      placeholder="Tối thiểu 8 ký tự"
                      autoComplete="new-password"
                    />
                  </Form.Item>

                  <Form.Item
                    label="Xác nhận mật khẩu"
                    name="confirm"
                    dependencies={["password"]}
                    hasFeedback
                    rules={[
                      {
                        required: true,
                        message: "Vui lòng nhập lại mật khẩu",
                      },
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          if (!value || getFieldValue("password") === value) {
                            return Promise.resolve();
                          }
                          return Promise.reject(
                            new Error("Mật khẩu xác nhận không trùng khớp"),
                          );
                        },
                      }),
                    ]}
                  >
                    <Input.Password
                      prefix={<LockOutlined style={{ color: "#71717A" }} />}
                      size="large"
                      placeholder="Nhập lại mật khẩu"
                      autoComplete="new-password"
                    />
                  </Form.Item>

                  <Button
                    block
                    size="large"
                    type="primary"
                    htmlType="button"
                    onClick={goToCompanyTab}
                  >
                    Tiếp tục sang thông tin công ty
                  </Button>
                </>
              ),
            },
            {
              key: "company",
              label: "2. Hồ sơ công ty",
              disabled: !companyTabEnabled,
              children: (
                <>
                  <Form.Item
                    label="Tên công ty"
                    name="companyName"
                    rules={[
                      {
                        required: true,
                        message: "Vui lòng nhập tên công ty",
                      },
                    ]}
                  >
                    <Input
                      prefix={<BankOutlined style={{ color: "#71717A" }} />}
                      size="large"
                      placeholder="VD: Công ty Công nghệ SunShine"
                    />
                  </Form.Item>

                  <Row gutter={12}>
                    <Col xs={24} sm={12}>
                      <Form.Item
                        label="Số điện thoại công ty"
                        name="phone"
                        rules={[
                          {
                            required: true,
                            pattern: /^0\d{9}$/,
                            message: "Gồm 10 số, bắt đầu bằng 0",
                          },
                        ]}
                      >
                        <Input
                          size="large"
                          placeholder="0912345678"
                          maxLength={10}
                          prefix={<PhoneOutlined style={{ color: "#71717A" }} />}
                        />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12}>
                      <Form.Item
                        label="Email liên hệ công ty"
                        name="companyEmail"
                        rules={[{ type: "email", message: "Email không hợp lệ" }]}
                      >
                        <Input
                          size="large"
                          placeholder="contact@company.com"
                        />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Row gutter={12}>
                    <Col xs={24} sm={12}>
                      <Form.Item label="Địa chỉ" name="address">
                        <Input size="large" placeholder="Quận / Thành phố" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12}>
                      <Form.Item label="Website" name="website">
                        <Input size="large" placeholder="https://company.com" />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Row gutter={12}>
                    <Col xs={24} sm={12}>
                      <Form.Item label="Số nhân viên" name="quantityPeople">
                        <Input size="large" placeholder="VD: 50" />
                      </Form.Item>
                    </Col>
                    <Col xs={24} sm={12}>
                      <Form.Item label="Thời gian làm việc" name="workingTime">
                        <Input size="large" placeholder="VD: 08:30 - 17:30" />
                      </Form.Item>
                    </Col>
                  </Row>

                  <Form.Item label="Mô tả ngắn" name="description">
                    <Input.TextArea rows={2} placeholder="Lĩnh vực hoạt động..." />
                  </Form.Item>

                  <Form.Item label="Chi tiết công ty" name="detail">
                    <Input.TextArea rows={3} placeholder="Văn hóa, phúc lợi..." />
                  </Form.Item>

                  <div style={{ display: "flex", gap: 10 }}>
                    <Button
                      block
                      size="large"
                      htmlType="button"
                      onClick={() => setActiveTab("account")}
                    >
                      Quay lại
                    </Button>
                    <Button
                      block
                      size="large"
                      type="primary"
                      htmlType="submit"
                      loading={loading}
                    >
                      Hoàn tất đăng ký
                    </Button>
                  </div>
                </>
              ),
            },
          ]}
        />
      </Form>

      {toLogin && (
        <div
          style={{
            textAlign: "center",
            fontSize: 13,
            color: "#52525B",
            marginTop: 14,
          }}
        >
          Đã có tài khoản?{" "}
          <Button
            type="link"
            style={{ padding: 0, fontWeight: 600 }}
            onClick={toLogin}
          >
            Đăng nhập ngay
          </Button>
        </div>
      )}
    </div>
  );
}

export default Register;
