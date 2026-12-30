import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import { Button } from "antd";
import { LogoutOutlined } from "@ant-design/icons";
import { useDispatch } from "react-redux";
import { logoutUser } from "@/services/userService";
import { showNotification } from "@/store/notificationSlice";

function Logout({ block = false, onAfterLogout }) {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const hdLogout = async () => {
    setLoading(true);
    try {
      await logoutUser();
      ["token", "id", "companyId", "email"].forEach((cookieName) =>
        Cookies.remove(cookieName),
      );
      dispatch(
        showNotification({
          type: "success",
          message: "Đăng xuất thành công",
        }),
      );
      onAfterLogout?.();
      navigate("/");
    } catch (error) {
      dispatch(
        showNotification({
          type: "error",
          message:
            error instanceof Error ? error.message : "Đăng xuất thất bại",
        }),
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      danger
      block={block}
      icon={<LogoutOutlined />}
      loading={loading}
      onClick={hdLogout}
    >
      Đăng xuất
    </Button>
  );
}

export default Logout;
