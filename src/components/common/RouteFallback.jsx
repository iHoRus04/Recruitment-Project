import { Skeleton } from "antd";

function RouteFallback() {
  return (
    <div
      className="editorial-container"
      style={{ paddingTop: 40, paddingBottom: 64 }}
    >
      <div className="ed-box">
        <Skeleton active paragraph={{ rows: 7 }} />
      </div>
    </div>
  );
}

export default RouteFallback;
