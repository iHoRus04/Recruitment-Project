import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Badge,
  Button,
  ConfigProvider,
  Drawer,
  Dropdown,
  Tooltip,
} from "antd";
import {
  AppstoreOutlined,
  BankOutlined,
  BellOutlined,
  DashboardOutlined,
  FileTextOutlined,
  GlobalOutlined,
  LogoutOutlined,
  MenuFoldOutlined,
  MenuOutlined,
  MenuUnfoldOutlined,
  PlusOutlined,
  UserOutlined,
} from "@ant-design/icons";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import Cookies from "js-cookie";
import { useDispatch } from "react-redux";
import { adminTheme, getInitials } from "@/theme/antdTheme";
import { findCompany } from "@/services/companiesService";
import { getCompanyCV } from "@/services/cvService";
import { logoutUser } from "@/services/userService";
import { showNotification } from "@/store/notificationSlice";

function RailContent({
  collapsed,
  onToggleCollapse,
  activePath,
  unreadCount,
  onNavigate,
  isMobile = false,
}) {
  const navGroups = useMemo(
    () => [
      {
        title: "Tổng quan",
        items: [
          {
            key: "/admin",
            label: "Bảng điều khiển",
            icon: <DashboardOutlined />,
            exact: true,
          },
        ],
      },
      {
        title: "Tuyển dụng",
        items: [
          {
            key: "/admin/manage-jobs",
            label: "Tin tuyển dụng",
            icon: <AppstoreOutlined />,
          },
          {
            key: "/admin/create-job",
            label: "Đăng tin mới",
            icon: <PlusOutlined />,
          },
          {
            key: "/admin/manage-cv",
            label: "Hồ sơ ứng viên",
            icon: <FileTextOutlined />,
            badge: unreadCount > 0 ? unreadCount : null,
          },
        ],
      },
      {
        title: "Doanh nghiệp",
        items: [
          {
            key: "/admin/info-company",
            label: "Thông tin công ty",
            icon: <BankOutlined />,
          },
          {
            key: "/",
            label: "Trang ứng viên",
            icon: <GlobalOutlined />,
            exact: true,
          },
        ],
      },
    ],
    [unreadCount],
  );

  const isItemActive = (item) => {
    if (item.exact) return activePath === item.key;
    return activePath === item.key || activePath.startsWith(`${item.key}/`);
  };

  return (
    <>
      <div className="admin-rail__header">
        <Link
          to="/admin"
          className="admin-rail__brand"
          onClick={onNavigate}
        >
          <span className="admin-rail__brand-mark">JI</span>
          <span className="admin-rail__brand-text">JobIT Hub</span>
        </Link>

      </div>

      <nav className="admin-rail__nav" aria-label="Điều hướng quản trị">
        {navGroups.map((group) => (
          <div className="admin-rail__section" key={group.title}>
            <div className="admin-rail__section-title">{group.title}</div>
            {group.items.map((item) => {
              const active = isItemActive(item);
              const linkNode = (
                <Link
                  key={item.key}
                  to={item.key}
                  onClick={onNavigate}
                  className={`admin-rail__item${active ? " is-active" : ""}`}
                  aria-current={active ? "page" : undefined}
                >
                  <span className="admin-rail__icon">{item.icon}</span>
                  <span className="admin-rail__label">{item.label}</span>
                  {item.badge != null && (
                    <span className="admin-rail__badge tabular-nums">
                      {item.badge > 99 ? "99+" : item.badge}
                    </span>
                  )}
                </Link>
              );

              if (collapsed && !isMobile) {
                return (
                  <Tooltip key={item.key} title={item.label} placement="right">
                    {linkNode}
                  </Tooltip>
                );
              }
              return linkNode;
            })}
          </div>
        ))}
      </nav>

      <div className="admin-rail__footer">
        {isMobile ? (
          <button
            type="button"
            className="admin-rail__footer-btn"
            onClick={onNavigate}
            aria-label="Đóng menu điều hướng"
          >
            <MenuFoldOutlined />
            <span className="admin-rail__footer-text">Đóng menu</span>
          </button>
        ) : collapsed ? (
          <Tooltip title="Mở rộng menu" placement="right">
            <button
              type="button"
              className="admin-rail__footer-btn"
              onClick={onToggleCollapse}
              aria-label="Mở rộng thanh điều hướng"
            >
              <MenuUnfoldOutlined />
            </button>
          </Tooltip>
        ) : (
          <button
            type="button"
            className="admin-rail__footer-btn"
            onClick={onToggleCollapse}
            aria-label="Thu gọn thanh điều hướng"
          >
            <MenuFoldOutlined />
            <span className="admin-rail__footer-text">Thu gọn menu</span>
          </button>
        )}
        <div className="admin-rail__copyright admin-rail__footer-text">
          © {new Date().getFullYear()} JobIT Recruitment
        </div>
      </div>
    </>
  );
}

function LayoutAdmin() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [company, setCompany] = useState(null);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loggingOut, setLoggingOut] = useState(false);

  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const companyId = Cookies.get("companyId");
  const email = Cookies.get("email") || "";

  const refreshAdminMeta = useCallback(async () => {
    try {
      const [companyRes, cvsRes] = await Promise.all([
        companyId ? findCompany(companyId) : Promise.resolve(null),
        getCompanyCV(),
      ]);
      if (companyRes) setCompany(companyRes);
      if (Array.isArray(cvsRes)) {
        setUnreadCount(cvsRes.filter((item) => !item.statusRead).length);
      }
    } catch {
      // Keep shell usable even if a meta request fails.
    }
  }, [companyId]);

  useEffect(() => {
    refreshAdminMeta();
  }, [refreshAdminMeta]);

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logoutUser();
      ["token", "id", "companyId", "email"].forEach((name) =>
        Cookies.remove(name),
      );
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
    } finally {
      setLoggingOut(false);
    }
  };

  const userMenuItems = [
    {
      key: "email",
      label: (
        <div style={{ padding: "4px 0" }}>
          <div style={{ fontWeight: 600, color: "#18181B" }}>
            {company?.companyName || "Tài khoản doanh nghiệp"}
          </div>
          <div style={{ fontSize: 12, color: "#71717A" }}>{email}</div>
        </div>
      ),
      disabled: true,
    },
    { type: "divider" },
    {
      key: "company",
      icon: <BankOutlined />,
      label: "Thông tin công ty",
      onClick: () => navigate("/admin/info-company"),
    },
    {
      key: "portal",
      icon: <GlobalOutlined />,
      label: "Về trang ứng viên",
      onClick: () => navigate("/"),
    },
    { type: "divider" },
    {
      key: "logout",
      icon: <LogoutOutlined />,
      label: loggingOut ? "Đang đăng xuất..." : "Đăng xuất",
      danger: true,
      disabled: loggingOut,
      onClick: handleLogout,
    },
  ];

  const workspaceName = company?.companyName || "Không gian tuyển dụng";

  return (
    <ConfigProvider theme={adminTheme}>
      <div className="admin-shell">
        <aside
          className={`admin-rail admin-rail--desktop${collapsed ? " is-collapsed" : ""}`}
        >
          <RailContent
            collapsed={collapsed}
            onToggleCollapse={() => setCollapsed((prev) => !prev)}
            activePath={location.pathname}
            unreadCount={unreadCount}
          />
        </aside>

        <Drawer
          placement="left"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          width={256}
          closable={false}
          className="admin-mobile-drawer"
        >
          <RailContent
            collapsed={false}
            activePath={location.pathname}
            unreadCount={unreadCount}
            onNavigate={() => setMobileOpen(false)}
            isMobile
          />
        </Drawer>

        <div className="admin-workspace">
          <header className="admin-topbar">
            <div className="admin-topbar__left">
              <Button
                type="text"
                icon={<MenuOutlined />}
                className="admin-topbar__mobile-trigger"
                aria-label="Mở menu quản trị"
                onClick={() => setMobileOpen(true)}
              />
              <Link
                to="/admin/info-company"
                className="admin-topbar__workspace-pill"
                title={workspaceName}
              >
                <span className="admin-topbar__workspace-pill-avatar">
                  {getInitials(workspaceName)}
                </span>
                <span className="admin-topbar__workspace-pill-name">
                  {workspaceName}
                </span>
              </Link>
            </div>

            <div className="admin-topbar__right">


              <Tooltip
                title={
                  unreadCount > 0
                    ? `${unreadCount} hồ sơ CV chưa đọc`
                    : "Không có hồ sơ chưa đọc"
                }
              >
                <Badge count={unreadCount} size="small" offset={[-4, 4]}>
                  <button
                    type="button"
                    className="admin-topbar__icon-btn"
                    aria-label="Xem hồ sơ ứng viên chưa đọc"
                    onClick={() => navigate("/admin/manage-cv?status=unread")}
                  >
                    <BellOutlined />
                  </button>
                </Badge>
              </Tooltip>

              <Dropdown
                menu={{ items: userMenuItems }}
                trigger={["click"]}
                placement="bottomRight"
              >
                <button
                  type="button"
                  className="admin-topbar__user-trigger"
                  aria-label="Menu tài khoản"
                >
                  <span
                    style={{
                      width: 30,
                      height: 30,
                      borderRadius: "50%",
                      background: "#2444F2",
                      color: "#FFFFFF",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 13,
                    }}
                  >
                    <UserOutlined />
                  </span>
                </button>
              </Dropdown>
            </div>
          </header>

          <main className="admin-content">
            <Outlet context={{ refreshAdminMeta, company, unreadCount }} />
          </main>
        </div>
      </div>
    </ConfigProvider>
  );
}

export default LayoutAdmin;
