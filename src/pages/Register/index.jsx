import { useState } from "react";
import { Button, Form, Input, Tabs } from "antd";
import {
  UserOutlined,
  LockOutlined,
  BlockOutlined,
  PhoneOutlined,
} from "@ant-design/icons";
import Title from "antd/es/typography/Title";
import { registerUser } from "../../services/userService";
import { useDispatch } from "react-redux";
import { showNotification } from "../../redux-toolkit/notificationSlice";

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
      // Ant Design displays the validation errors beside the account fields.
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

      dispatch(showNotification({
        type: "success",
        message: "Đăng ký thành công",
      }));
      form.resetFields();

      if (toLogin) {
        setTimeout(() => {
          toLogin();
        }, 1000);
      }
    } catch (error) {
      dispatch(showNotification({
        type: "error",
        message: error instanceof Error ? error.message : "Đăng ký thất bại",
      }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        maxWidth: 700,
        margin: "0 auto",
        padding: "20px 10px",
      }}
    >
      <Title level={3} style={{ textAlign: "center" }}>
        Đăng ký tài khoản công ty
      </Title>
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
              label: "Tài khoản",
              children: (
                <>
                  <Title level={4}>Thông tin tài khoản</Title>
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
                      prefix={<BlockOutlined />}
                      placeholder="admin@example.com"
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
                    <Input.Password prefix={<LockOutlined />} size="large" />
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
                            new Error("Mật khẩu không trùng khớp"),
                          );
                        },
                      }),
                    ]}
                  >
                    <Input.Password prefix={<LockOutlined />} size="large" />
                  </Form.Item>

                  <Button
                    block
                    type="primary"
                    htmlType="button"
                    onClick={goToCompanyTab}
                  >
                    Tiếp tục
                  </Button>
                </>
              ),
            },
            {
              key: "company",
              label: "Công ty",
              disabled: !companyTabEnabled,
              children: (
                <>
                  <Title level={4}>Thông tin công ty</Title>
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
                      prefix={<UserOutlined />}
                      size="large"
                      placeholder="Công ty A"
                    />
                  </Form.Item>

                  <Form.Item
                    label="Email liên hệ công ty"
                    name="companyEmail"
                    rules={[{ type: "email", message: "Email không hợp lệ" }]}
                  >
                    <Input
                      size="large"
                      placeholder="contact@example.com (không bắt buộc)"
                    />
                  </Form.Item>

                  <Form.Item
                    label="Số điện thoại công ty"
                    name="phone"
                    rules={[
                      {
                        required: true, 
                        pattern: /^0\d{9}$/,
                        message:
                          "Số điện thoại phải có 10 chữ số và bắt đầu bằng 0",
                      },
                    ]}
                  >
                    <Input
                      size="large"
                      placeholder="0XXXXXXXXX"
                      maxLength={10}
                      prefix={<PhoneOutlined />}
                    />
                  </Form.Item>

                  <Form.Item label="Địa chỉ" name="address">
                    <Input
                      size="large"
                      placeholder="Địa chỉ công ty (không bắt buộc)"
                    />
                  </Form.Item>

                  <Form.Item label="Website" name="website">
                    <Input size="large" placeholder="https://example.com" />
                  </Form.Item>

                  <Form.Item label="Số nhân viên" name="quantityPeople">
                    <Input size="large" placeholder="Ví dụ: 50" />
                  </Form.Item>

                  <Form.Item label="Thời gian làm việc" name="workingTime">
                    <Input size="large" placeholder="Ví dụ: 08:00 - 17:00" />
                  </Form.Item>

                  <Form.Item label="Mô tả công ty" name="description">
                    <Input.TextArea rows={3} />
                  </Form.Item>

                  <Form.Item label="Chi tiết công ty" name="detail">
                    <Input.TextArea rows={4} />
                  </Form.Item>

                  <div style={{ display: "flex", gap: 8 }}>
                    <Button
                      block
                      htmlType="button"
                      onClick={() => setActiveTab("account")}
                    >
                      Quay lại
                    </Button>
                    <Button
                      block
                      type="primary"
                      htmlType="submit"
                      loading={loading}
                    >
                      Đăng ký
                    </Button>
                  </div>
                </>
              ),
            },
          ]}
        />
      </Form>
    </div>
  );
}

export default Register;
