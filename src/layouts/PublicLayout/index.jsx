import { Suspense, lazy, useCallback, useState } from "react";
import { Modal, Skeleton } from "antd";
import { Outlet, useLocation } from "react-router-dom";
import Footer from "./Footer";
import Header from "./Header";

const LoginForm = lazy(() => import("@/components/auth/LoginForm"));
const RegisterForm = lazy(() => import("@/components/auth/RegisterForm"));

function LayoutDefault() {
  const location = useLocation();
  const [authModal, setAuthModal] = useState({
    open: false,
    type: "login",
  });

  const openAuthModal = useCallback((type = "login") => {
    setAuthModal({ open: true, type });
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModal({ open: false, type: "login" });
  }, []);

  return (
    <div className="public-layout">
      <Header onOpenAuth={openAuthModal} />
      <main className="public-main">
        <div key={location.pathname} className="ed-route-enter">
          <Outlet context={{ openAuthModal }} />
        </div>
      </main>
      <Footer onOpenAuth={openAuthModal} />

      <Modal
        destroyOnHidden
        open={authModal.open}
        onCancel={closeAuthModal}
        footer={null}
        width={authModal.type === "register" ? 680 : 440}
      >
        <Suspense fallback={<Skeleton active paragraph={{ rows: 5 }} />}>
          {authModal.type === "login" ? (
            <LoginForm
              onClose={closeAuthModal}
              toRegister={() => setAuthModal({ open: true, type: "register" })}
            />
          ) : (
            <RegisterForm
              toLogin={() => setAuthModal({ open: true, type: "login" })}
            />
          )}
        </Suspense>
      </Modal>
    </div>
  );
}

export default LayoutDefault;
