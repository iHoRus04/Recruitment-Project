import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Button,
  Input,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Tooltip,
} from "antd";
import {
  EyeOutlined,
  PlusOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import Cookies from "js-cookie";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import dayjs from "dayjs";
import { getCompanyJobs, updateJob } from "@/services/jobService";
import { showNotification } from "@/store/notificationSlice";
import { getJobLifecycle } from "@/theme/antdTheme";
import EditJob from "@/components/admin/EditJobModal";
import DeleteJob from "@/components/admin/DeleteJobButton";

function ManageJobs() {
  const companyId = Cookies.get("companyId");
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState(null);
  const [searchName, setSearchName] = useState(searchParams.get("q") || "");
  const [statusFilter, setStatusFilter] = useState(
    searchParams.get("status") || "all",
  );

  const deferredSearch = useDeferredValue(searchName);

  const fetchAPI = useCallback(async () => {
    if (!companyId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await getCompanyJobs(companyId);
      setData(Array.isArray(res) ? [...res].reverse() : []);
    } catch (error) {
      dispatch(
        showNotification({
          type: "error",
          message:
            error instanceof Error
              ? error.message
              : "Không thể tải danh sách việc làm",
        }),
      );
    } finally {
      setLoading(false);
    }
  }, [companyId, dispatch]);

  useEffect(() => {
    fetchAPI();
  }, [fetchAPI]);

  const handleStatusFilterChange = (val) => {
    setStatusFilter(val);
    const next = new URLSearchParams(searchParams);
    if (val === "all") next.delete("status");
    else next.set("status", val);
    setSearchParams(next, { replace: true });
  };

  const handleToggleStatus = async (record, checked) => {
    setTogglingId(record.id);
    try {
      await updateJob(record.id, { status: checked });
      setData((prev) =>
        prev.map((item) =>
          item.id === record.id ? { ...item, status: checked } : item,
        ),
      );
      dispatch(
        showNotification({
          type: "success",
          message: checked ? "Đã mở lại tin tuyển dụng" : "Đã đóng tin tuyển dụng",
        }),
      );
    } catch (error) {
      dispatch(
        showNotification({
          type: "error",
          message:
            error instanceof Error
              ? error.message
              : "Không thể cập nhật trạng thái",
        }),
      );
    } finally {
      setTogglingId(null);
    }
  };

  const filteredData = useMemo(() => {
    const normalizedName = deferredSearch.trim().toLocaleLowerCase();

    return data.filter((job) => {
      const matchesName =
        !normalizedName ||
        job.name?.toLocaleLowerCase().includes(normalizedName) ||
        job.tags?.some((tag) =>
          tag.toLocaleLowerCase().includes(normalizedName),
        );
      const matchesStatus =
        statusFilter === "all" || job.status === (statusFilter === "open");

      return matchesName && matchesStatus;
    });
  }, [data, deferredSearch, statusFilter]);

  const openCount = useMemo(
    () => data.filter((item) => item.status).length,
    [data],
  );

  const columns = [
    {
      title: "Tên công việc",
      key: "name",
      dataIndex: "name",
      width: 240,
      render: (name, record) => (
        <div>
          <Link
            to={`/admin/manage-jobs/${record.id}`}
            state={{ record }}
            style={{ fontWeight: 600, color: "#18181B" }}
          >
            {name}
          </Link>
          <div style={{ fontSize: 12, color: "#71717A", marginTop: 2 }}>
            {Array.isArray(record.city) ? record.city.join(", ") : record.city}
          </div>
        </div>
      ),
    },
    {
      title: "Kỹ năng",
      key: "tags",
      dataIndex: "tags",
      width: 230,
      render: (tags = []) => {
        const visible = tags.slice(0, 3);
        const hidden = tags.slice(3);
        return (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {visible.map((tag) => (
              <Tag key={tag} style={{ margin: 0 }}>
                {tag}
              </Tag>
            ))}
            {hidden.length > 0 && (
              <Tooltip title={hidden.join(", ")}>
                <Tag style={{ margin: 0 }}>+{hidden.length}</Tag>
              </Tooltip>
            )}
          </div>
        );
      },
    },
    {
      title: "Mức lương",
      key: "salary",
      dataIndex: "salary",
      width: 150,
      render: (salary) => (
        <span className="tabular-nums" style={{ fontWeight: 600 }}>
          {salary}
        </span>
      ),
    },
    {
      title: "Thời hạn",
      key: "dates",
      width: 170,
      render: (_, record) => (
        <div className="tabular-nums" style={{ fontSize: 13 }}>
          <div>Đăng: {dayjs(record.createdAt).format("DD/MM/YYYY")}</div>
          <div style={{ color: "#71717A", fontSize: 12 }}>
            Hạn:{" "}
            {record.expiryAt
              ? dayjs(record.expiryAt).format("DD/MM/YYYY")
              : "Không giới hạn"}
          </div>
        </div>
      ),
    },
    {
      title: "Trạng thái",
      key: "status",
      width: 175,
      render: (_, record) => {
        const lifecycle = getJobLifecycle(record);
        return (
          <Space size={10}>
            <Tooltip title={record.status ? "Đóng tin tuyển" : "Mở lại tin"}>
              <Switch
                size="small"
                checked={Boolean(record.status)}
                loading={togglingId === record.id}
                onChange={(checked) => handleToggleStatus(record, checked)}
                aria-label={`Đổi trạng thái ${record.name}`}
              />
            </Tooltip>
            <span className={`status-pill status-pill--${lifecycle.tone}`}>
              <span className="status-pill__dot" />
              {lifecycle.shortLabel || lifecycle.label}
            </span>
          </Space>
        );
      },
    },
    {
      title: "Thao tác",
      key: "action",
      width: 130,
      align: "right",
      render: (_, record) => (
        <Space size={6}>
          <Tooltip title="Xem chi tiết">
            <Button
              size="small"
              icon={<EyeOutlined />}
              aria-label={`Xem chi tiết ${record.name}`}
              onClick={() =>
                navigate(`/admin/manage-jobs/${record.id}`, {
                  state: { record },
                })
              }
            />
          </Tooltip>
          <EditJob record={record} onUpdate={fetchAPI} />
          <DeleteJob record={record} onUpdate={fetchAPI} />
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-header__title">Quản lý tin tuyển dụng</h1>
          <p className="admin-page-header__subtitle tabular-nums">
            Tổng {data.length} tin tuyển dụng • {openCount} tin đang mở
          </p>
        </div>

        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => navigate("/admin/create-job")}
        >
          Thêm việc làm
        </Button>
      </div>

      <div className="surface-card" style={{ padding: 20 }}>
        <Space
          wrap
          style={{
            marginBottom: 16,
            width: "100%",
            justifyContent: "space-between",
          }}
        >
          <Space wrap>
            <Input
              allowClear
              prefix={<SearchOutlined style={{ color: "#71717A" }} />}
              placeholder="Tìm theo tên công việc hoặc kỹ năng..."
              value={searchName}
              onChange={(event) => setSearchName(event.target.value)}
              style={{ width: 300 }}
            />
            <Select
              value={statusFilter}
              onChange={handleStatusFilterChange}
              style={{ width: 180 }}
              options={[
                { value: "all", label: "Tất cả trạng thái" },
                { value: "open", label: "Đang mở" },
                { value: "closed", label: "Đã đóng" },
              ]}
            />
          </Space>

          <span
            className="tabular-nums"
            style={{ fontSize: 13, color: "#71717A" }}
          >
            Hiển thị {filteredData.length} / {data.length} tin
          </span>
        </Space>

        <Table
          dataSource={filteredData}
          loading={loading}
          scroll={{ x: 960 }}
          rowKey="id"
          columns={columns}
          pagination={{ pageSize: 8, showSizeChanger: false }}
        />
      </div>
    </div>
  );
}

export default ManageJobs;
