import { Form, Input, Button, Typography, Checkbox } from "antd";
import { UserOutlined, LockOutlined } from "@ant-design/icons";
import { loginUser } from "../../services/userService";
import { useDispatch } from "react-redux";
import { showNotification } from "../../redux-toolkit/notificationSlice";
import Cookies from "js-cookie";

const { Title } = Typography;

function Login({ onClose, closeDrawer }) {
  const dispatch = useDispatch();
  const onFinish = async (values) => {
    try {
      const res = await loginUser(values);

      if (res) {
        dispatch(
          showNotification({
            type: "success",
            message: "Đăng nhập thành công",
            description: "Chào mừng bạn đã quay trở lại!",
          }),
        );
        if (onClose && closeDrawer) {
          onClose();
          closeDrawer();
        }
        const user = res.user;

        const token = res.token;

        // Backend trả expiresAt để cookie và JWT cùng hết hạn.
        // Giữ fallback để tương thích với backend cũ trong lúc triển khai.
        const expires = res.expiresAt
          ? new Date(res.expiresAt)
          : values.remember
            ? new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
            : new Date(Date.now() + 60 * 60 * 1000);

        Cookies.set("token", token, { expires });
        Cookies.set("id", user.id, { expires });
        Cookies.set("companyId", user.companyId, { expires });
        Cookies.set("email", user.email, { expires });
      } else {
        dispatch(
          showNotification({
            type: "error",
            message: "Đăng nhập thất bại",
            description: "Email hoặc mật khẩu không chính xác 222!",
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
    }
  };

  return (
    <>
      <div
        style={{
          maxWidth: 400,
          margin: "0 auto",
          padding: "20px 10px",
        }}
      >
        <Title
          level={3}
          style={{
            textAlign: "center",
            marginBottom: "20px",
            fontWeight: "bold",
          }}
        >
          ĐĂNG NHẬP
        </Title>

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
              prefix={<UserOutlined />}
              placeholder="Nhập email"
            />
          </Form.Item>

          <Form.Item
            label="Mật khẩu"
            name="password"
            rules={[{ required: true, message: "Vui lòng nhập mật khẩu" }]}
          >
            <Input.Password
              size="large"
              prefix={<LockOutlined />}
              placeholder="Nhập mật khẩu"
            />
          </Form.Item>

          <Form.Item name="remember" valuePropName="checked">
            <Checkbox>Ghi nhớ đăng nhập</Checkbox>
          </Form.Item>

          <Form.Item>
            <Button type="primary" htmlType="submit" size="large" block>
              Đăng nhập
            </Button>
          </Form.Item>
        </Form>
      </div>
    </>
  );
}

export default Login;
