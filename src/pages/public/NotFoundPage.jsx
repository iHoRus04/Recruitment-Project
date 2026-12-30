import { Link } from "react-router-dom";
import { Button } from "antd";
import { ArrowLeftOutlined, SearchOutlined } from "@ant-design/icons";

function NotFoundPage() {
  return (
    <section className="ed-notfound">
      <div className="editorial-container">
        <div className="ed-eyebrow" style={{ justifyContent: "center" }}>
          <span className="ed-eyebrow__mark">+</span>
          <span>Không tìm thấy nội dung</span>
        </div>

        <p className="ed-notfound__code tabular-nums">404</p>
        <h1 className="ed-notfound__title">
          Trang bạn tìm không tồn tại
        </h1>
        <p className="ed-notfound__desc">
          Đường dẫn có thể đã thay đổi, tin tuyển dụng đã được gỡ bỏ hoặc địa
          chỉ chưa chính xác. Bạn có thể quay về trang chủ hoặc tìm cơ hội việc
          làm mới.
        </p>

        <div
          style={{
            display: "inline-flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 12,
          }}
        >
          <Link to="/">
            <Button type="primary" size="large" icon={<ArrowLeftOutlined />}>
              Quay về trang chủ
            </Button>
          </Link>
          <Link to="/search">
            <Button size="large" icon={<SearchOutlined />}>
              Tìm việc làm IT
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}

export default NotFoundPage;
