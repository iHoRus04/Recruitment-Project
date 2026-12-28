import { useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import { Button } from "antd";
import { logoutUser } from "../../services/userService";
import { useDispatch } from "react-redux";
import { showNotification } from "../../redux-toolkit/notificationSlice";

function Logout() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const hdLogout = async () => {
    try {
      await logoutUser();
      const allCookies = Cookies.get();

      Object.keys(allCookies).forEach((cookieName) => {
        if (
          cookieName === "token" ||
          cookieName === "id" ||
          cookieName === "companyId" ||
          cookieName === "email"
        )
          Cookies.remove(cookieName);
      });
      dispatch(
        showNotification({
          type: "success",
          message: "Đăng xuất thành công",
        }),
      );
      navigate("/");
    } catch (error) {
      dispatch(
        showNotification({
          type: "error",
          message:
            error instanceof Error ? error.message : "Đăng xuất thất bại",
        }),
      );
    }
  };

  return (
    <Button danger onClick={hdLogout}>
      Logout
    </Button>
  );
}

export default Logout;
