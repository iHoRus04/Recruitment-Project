import { useState } from "react";
import { Button, Checkbox, Form, Input, Typography } from "antd";
import { LockOutlined, UserOutlined } from "@ant-design/icons";
import { useDispatch } from "react-redux";
import Cookies from "js-cookie";
import { loginUser } from "@/services/userService";
import { showNotification } from "@/store/notificationSlice";

const { Title, Text } = Typography;

function Login({ onClose, closeDrawer, toRegister }) {
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();

  const onFinish = async (values) => {
    setLoading(true);
    try {
      const res = await loginUser(values);

      if (res) {
        const user = res.user;
        const token = res.token;

        const expires = res.expiresAt
          ? new Date(res.expiresAt)
          : values.remember
            ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
            : new Date(Date.now() + 60 * 60 * 1000);

        Cookies.set("token", token, { expires });
        Cookies.set("id", user.id, { expires });
        Cookies.set("companyId", user.companyId, { expires });
        Cookies.set("email", user.email, { expires });

        dispatch(
          showNotification({
            type: "success",
            message: "Đăng nhập thành công",
            description: "Chào mừng bạn quay trở lại không gian quản trị JobIT.",
          }),
        );

        onClose?.();
        closeDrawer?.();
      } else {
        dispatch(
          showNotification({
            type: "error",
            message: "Đăng nhập thất bại",
            description: "Email hoặc mật khẩu không chính xác.",
          }),
        );
      }
    } catch (error) {
      dispatch(
        showNotification({
          type: "error",
          message:
            error instanceof Error ? error.message : "Đăng nhập thất bại",
        }),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: "8px 4px" }}>
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <Title level={3} style={{ margin: "0 0 6px", fontWeight: 700 }}>
          Đăng nhập nhà tuyển dụng
        </Title>
        <Text type="secondary">
          Quản lý tin tuyển dụng và hồ sơ ứng viên của doanh nghiệp
        </Text>
      </div>

      <Form
        name="loginForm"
        onFinish={onFinish}
        layout="vertical"
        requiredMark={false}
      >
        <Form.Item
          label="Email"
          name="email"
          rules={[
            { required: true, message: "Vui lòng nhập email" },
            { type: "email", message: "Email không hợp lệ" },
          ]}
        >
          <Input
            size="large"
            prefix={<UserOutlined style={{ color: "#71717A" }} />}
            placeholder="hr@company.com"
            autoComplete="email"
          />
        </Form.Item>

        <Form.Item
          label="Mật khẩu"
          name="password"
          rules={[{ required: true, message: "Vui lòng nhập mật khẩu" }]}
        >
          <Input.Password
            size="large"
            prefix={<LockOutlined style={{ color: "#71717A" }} />}
            placeholder="Nhập mật khẩu"
            autoComplete="current-password"
          />
        </Form.Item>

        <Form.Item name="remember" valuePropName="checked">
          <Checkbox>Ghi nhớ đăng nhập</Checkbox>
        </Form.Item>

        <Form.Item style={{ marginBottom: 12 }}>
          <Button
            type="primary"
            htmlType="submit"
            size="large"
            block
            loading={loading}
          >
            Đăng nhập
          </Button>
        </Form.Item>
      </Form>

      {toRegister && (
        <div style={{ textAlign: "center", fontSize: 13, color: "#52525B" }}>
          Chưa có tài khoản doanh nghiệp?{" "}
          <Button
            type="link"
            style={{ padding: 0, fontWeight: 600 }}
            onClick={toRegister}
          >
            Đăng ký ngay
          </Button>
        </div>
      )}
    </div>
  );
}

export default Login;
