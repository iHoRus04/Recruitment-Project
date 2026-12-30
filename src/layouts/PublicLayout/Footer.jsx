import { Link, useNavigate } from "react-router-dom";
import { ArrowRightOutlined } from "@ant-design/icons";
import Cookies from "js-cookie";
import { IT_SECTORS } from "@/constants/jobOptions";

function Footer({ onOpenAuth }) {
  const navigate = useNavigate();
  const token = Cookies.get("token");

  const handleEmployerCTA = () => {
    if (token) {
      navigate("/admin");
    } else {
      onOpenAuth?.("register");
    }
  };

  return (
    <footer className="public-footer">
      {/* Electric Blue Folded CTA Band */}
      <div className="public-footer__cta-band">
        <svg
          className="ed-hero__fold"
          viewBox="0 0 1440 240"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <polygon points="0,0 520,240 0,240" fill="rgba(255,255,255,0.08)" />
          <polygon
            points="520,0 1120,240 520,240"
            fill="rgba(11,12,16,0.14)"
          />
          <polygon
            points="1020,0 1440,0 1440,240"
            fill="rgba(124,134,245,0.18)"
          />
        </svg>

        <div className="editorial-container public-footer__cta-band-inner">
          <div>
            <h2>Sẵn sàng cho bước tiến tiếp theo?</h2>
            <p>
              Ứng viên tìm việc công nghệ minh bạch hoặc doanh nghiệp đăng tin
              tuyển dụng chỉ trong 2 phút.
            </p>
          </div>

          <div className="ed-hero__cta-row">
            <Link to="/search" className="ed-hero__pill-white">
              Khám phá việc làm <ArrowRightOutlined style={{ fontSize: 12 }} />
            </Link>
            <button
              type="button"
              className="ed-hero__pill-outline"
              onClick={handleEmployerCTA}
            >
              {token ? "Vào không gian HR" : "Đăng tuyển ngay"}
            </button>
          </div>
        </div>
      </div>

      {/* Architectural Dark Ink Footer */}
      <div className="public-footer__body">
        <div className="editorial-container">
          <div className="public-footer__grid">
            <div>
              <Link
                to="/"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 14,
                }}
              >
                <span className="public-header__brand-mark" aria-hidden="true">
                  JI
                </span>
                <span style={{ fontSize: 17, fontWeight: 700, color: "#FFF" }}>
                  JobIT Talent
                </span>
              </Link>
              <p
                style={{
                  margin: 0,
                  fontSize: 13,
                  lineHeight: 1.65,
                  color: "#A9ADB8",
                  maxWidth: 320,
                }}
              >
                Nền tảng tuyển dụng và quản trị hồ sơ ứng viên chuyên biệt ngành
                Công nghệ Thông tin — kết nối kỹ sư chất lượng với các đội ngũ
                xây dựng sản phẩm công nghệ.
              </p>
            </div>

            <div>
              <h3 className="public-footer__col-title">Dành cho Ứng viên</h3>
              <div className="public-footer__col-links">
                <Link to="/search">Tất cả việc làm IT</Link>
                <Link to="/companies">Danh bạ doanh nghiệp</Link>
                <Link to="/saved-jobs">Việc làm đã lưu</Link>
                <Link to="/search?keyword=React">Việc làm React</Link>
                <Link to="/search?keyword=Node.js">Việc làm Node.js</Link>
              </div>
            </div>

            <div>
              <h3 className="public-footer__col-title">Lĩnh vực nổi bật</h3>
              <div className="public-footer__col-links">
                {IT_SECTORS.slice(0, 4).map((sector) => (
                  <Link key={sector.key} to={`/search?sector=${sector.key}`}>
                    {sector.label}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <h3 className="public-footer__col-title">Nhà tuyển dụng</h3>
              <div className="public-footer__col-links">
                <button
                  type="button"
                  onClick={handleEmployerCTA}
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    color: "#E4E4E7",
                    fontSize: 14,
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  {token ? "Bảng điều khiển HR" : "Đăng ký tài khoản HR"}
                </button>
                <button
                  type="button"
                  onClick={() => (token ? navigate("/admin/create-job") : onOpenAuth?.("login"))}
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    color: "#E4E4E7",
                    fontSize: 14,
                    textAlign: "left",
                    cursor: "pointer",
                  }}
                >
                  Đăng tin tuyển dụng mới
                </button>
              </div>
            </div>
          </div>

          <div className="public-footer__bottom">
            <span>© {new Date().getFullYear()} JobIT Recruitment Platform</span>
            <span>Swiss Editorial Portal • Bento ATS Workspace</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
