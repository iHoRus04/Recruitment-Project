import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Provider } from "react-redux";
import { ConfigProvider } from "antd";
import viVN from "antd/locale/vi_VN";
import dayjs from "dayjs";
import "dayjs/locale/vi";
import App from "@/App";
import store from "@/store";
import NotificationProvider from "@/components/common/NotificationProvider";
import { publicTheme } from "@/theme/antdTheme";
import "@/styles/global.scss";

dayjs.locale("vi");

createRoot(document.getElementById("root")).render(
  <ConfigProvider locale={viVN} theme={publicTheme}>
    <Provider store={store}>
      <NotificationProvider />
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </Provider>
  </ConfigProvider>,
);
