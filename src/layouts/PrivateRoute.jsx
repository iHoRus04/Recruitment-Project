import { useEffect } from "react";
import Cookies from "js-cookie";
import { Navigate, Outlet } from "react-router-dom";
import { useDispatch } from "react-redux";
import { showNotification } from "@/store/notificationSlice";

function PrivateProtect() {
  const token = Cookies.get("token");
  const dispatch = useDispatch();

  useEffect(() => {
    if (!token) {
      dispatch(
        showNotification({
          type: "error",
          message: "Phiên đăng nhập đã hết hạn",
          description: "Vui lòng đăng nhập lại để truy cập trang quản trị.",
        }),
      );
    }
  }, [token, dispatch]);

  if (!token) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default PrivateProtect;
