import { useState } from "react";
import { Button, Drawer, Flex } from "antd";
import {
  BookOutlined,
  DashboardOutlined,
  MenuOutlined,
} from "@ant-design/icons";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import Logout from "@/components/auth/LogoutButton";
import { useSavedJobs } from "@/hooks/useSavedJobs";

const NAV_ITEMS = [
  { key: "/search", label: "Tìm việc làm" },
  { key: "/#sectors", label: "Lĩnh vực", isHash: true },
  { key: "/companies", label: "Công ty" },
  { key: "/saved-jobs", label: "Đã lưu", isSavedLink: true },
];

function Header({ onOpenAuth }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { savedCount } = useSavedJobs();

  const token = Cookies.get("token");
  const location = useLocation();
  const navigate = useNavigate();

  const openModal = (type) => {
    setDrawerOpen(false);
    onOpenAuth?.(type);
  };

  const handleNavClick = (event, item) => {
    setDrawerOpen(false);
    if (!item.isHash) return;
    event.preventDefault();
    if (location.pathname === "/") {
      document
        .getElementById("sectors")
        ?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/#sectors");
      setTimeout(() => {
        document
          .getElementById("sectors")
          ?.scrollIntoView({ behavior: "smooth" });
      }, 120);
    }
  };

  const isNavActive = (item) => {
    if (item.isHash) return location.pathname === "/" && location.hash === "#sectors";
    if (item.key === "/search" && location.pathname.startsWith("/jobs")) {
      return true;
    }
    return (
      location.pathname === item.key ||
      location.pathname.startsWith(`${item.key}/`)
    );
  };

  return (
    <>
      <header className="public-header">
        <div className="public-header__inner">
          <Link to="/" className="public-header__brand">
            <span className="public-header__brand-mark" aria-hidden="true">
              JI
            </span>
            <span className="public-header__brand-text">
              <strong>JobIT</strong>
              <span>Tech Talent</span>
            </span>
          </Link>

          <nav className="public-header__nav" aria-label="Điều hướng chính">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.key}
                to={item.key}
                onClick={(e) => handleNavClick(e, item)}
                className={`public-header__nav-link${
                  isNavActive(item) ? " is-active" : ""
                }`}
                aria-current={isNavActive(item) ? "page" : undefined}
              >
                {item.isSavedLink ? (
                  <span className="public-header__saved-link">
                    <BookOutlined style={{ fontSize: 13 }} />
                    <span>{item.label}</span>
                    {savedCount > 0 && (
                      <span className="public-header__saved-badge tabular-nums">
                        {savedCount}
                      </span>
                    )}
                  </span>
                ) : (
                  item.label
                )}
              </Link>
            ))}
          </nav>

          <div className="public-header__actions">
            {token ? (
              <>
                <Button
                  icon={<DashboardOutlined />}
                  style={{
                    background: "#0B0C10",
                    borderColor: "#0B0C10",
                    color: "#FFFFFF",
                  }}
                  onClick={() => navigate("/admin")}
                >
                  Trang quản lý
                </Button>
                <Logout />
              </>
            ) : (
              <>
                <Button onClick={() => openModal("register")}>
                  Đăng ký HR
                </Button>
                <Button type="primary" onClick={() => openModal("login")}>
                  Đăng nhập
                </Button>
              </>
            )}
          </div>

          <Button
            type="text"
            className="public-header__mobile-btn"
            icon={<MenuOutlined />}
            aria-label="Mở menu điều hướng"
            onClick={() => setDrawerOpen(true)}
          />
        </div>
      </header>

      <Drawer
        title="JobIT — Tech Talent"
        placement="right"
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        width={280}
      >
        <nav
          aria-label="Menu di động"
          style={{ display: "flex", flexDirection: "column", gap: 6 }}
        >
          <Link
            to="/"
            onClick={() => setDrawerOpen(false)}
            className={`public-header__nav-link${
              location.pathname === "/" && !location.hash ? " is-active" : ""
            }`}
          >
            Trang chủ
          </Link>
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.key}
              to={item.key}
              onClick={(e) => handleNavClick(e, item)}
              className={`public-header__nav-link${
                isNavActive(item) ? " is-active" : ""
              }`}
            >
              {item.isSavedLink ? (
                <span className="public-header__saved-link">
                  <BookOutlined style={{ fontSize: 13 }} />
                  <span>{item.label}</span>
                  {savedCount > 0 && (
                    <span className="public-header__saved-badge tabular-nums">
                      {savedCount}
                    </span>
                  )}
                </span>
              ) : (
                item.label
              )}
            </Link>
          ))}
        </nav>

        <div
          style={{
            marginTop: 20,
            paddingTop: 16,
            borderTop: "1px solid #E2E4EA",
          }}
        >
          {token ? (
            <Flex vertical gap={10}>
              <Button
                block
                icon={<DashboardOutlined />}
                style={{
                  background: "#0B0C10",
                  borderColor: "#0B0C10",
                  color: "#FFFFFF",
                }}
                onClick={() => {
                  setDrawerOpen(false);
                  navigate("/admin");
                }}
              >
                Trang quản lý
              </Button>
              <Logout block onAfterLogout={() => setDrawerOpen(false)} />
            </Flex>
          ) : (
            <Flex vertical gap={10}>
              <Button type="primary" block onClick={() => openModal("login")}>
                Đăng nhập
              </Button>
              <Button block onClick={() => openModal("register")}>
                Đăng ký nhà tuyển dụng
              </Button>
            </Flex>
          )}
        </div>
      </Drawer>
    </>
  );
}

export default Header;
