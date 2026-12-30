import {
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Button, Input, Select, Space, Table, Tag, Tooltip } from "antd";
import {
  CheckOutlined,
  DownloadOutlined,
  EyeOutlined,
  FilePdfOutlined,
  MailOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import {
  Link,
  useNavigate,
  useOutletContext,
  useSearchParams,
} from "react-router-dom";
import { useDispatch } from "react-redux";
import dayjs from "dayjs";
import { getCompanyCV, statusCV } from "@/services/cvService";
import { showNotification } from "@/store/notificationSlice";
import { exportToCsv } from "@/utils/exportCsv";
import DeleteCV from "@/components/admin/DeleteCVButton";

function ManageCV() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const outletContext = useOutletContext();
  const refreshAdminMeta = outletContext?.refreshAdminMeta;

  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchName, setSearchName] = useState(searchParams.get("q") || "");
  const [statusFilter, setStatusFilter] = useState(
    searchParams.get("status") || "all",
  );
  const [jobFilter, setJobFilter] = useState(searchParams.get("job") || "all");
  const [selectedRowKeys, setSelectedRowKeys] = useState([]);
  const [togglingId, setTogglingId] = useState(null);
  const [bulkLoading, setBulkLoading] = useState(false);

  const deferredSearch = useDeferredValue(searchName);

  useEffect(() => {
    setSearchName(searchParams.get("q") || "");
    setStatusFilter(searchParams.get("status") || "all");
    setJobFilter(searchParams.get("job") || "all");
  }, [searchParams]);

  const fetchAPI = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getCompanyCV();
      setData(Array.isArray(res) ? res : []);
    } catch (err) {
      console.error("Lỗi khi tải CV:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAPI();
  }, [fetchAPI]);

  const syncQuery = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (!value || value === "all") next.delete(key);
      else next.set(key, String(value));
    });
    setSearchParams(next, { replace: true });
  };

  const handleStatusChange = (val) => {
    setStatusFilter(val);
    setSelectedRowKeys([]);
    syncQuery({ status: val });
  };

  const handleJobChange = (val) => {
    setJobFilter(val);
    setSelectedRowKeys([]);
    syncQuery({ job: val });
  };

  const handleAfterDelete = async () => {
    setSelectedRowKeys([]);
    await fetchAPI();
    refreshAdminMeta?.();
  };

  const handleToggleRead = async (record) => {
    const nextStatus = !record.statusRead;
    setTogglingId(record.id);
    try {
      await statusCV(record.id, { statusRead: nextStatus });
      setData((prev) =>
        prev.map((item) =>
          item.id === record.id ? { ...item, statusRead: nextStatus } : item,
        ),
      );
      refreshAdminMeta?.();
      dispatch(
        showNotification({
          type: "success",
          message: nextStatus
            ? "Đã đánh dấu hồ sơ là đã đọc"
            : "Đã chuyển hồ sơ sang chưa đọc",
        }),
      );
    } catch (error) {
      dispatch(
        showNotification({
          type: "error",
          message:
            error instanceof Error
              ? error.message
              : "Không thể cập nhật trạng thái hồ sơ",
        }),
      );
    } finally {
      setTogglingId(null);
    }
  };

  const jobOptions = useMemo(() => {
    const map = new Map();
    let deletedCount = 0;

    data.forEach((cv) => {
      const jobId = cv.job?.id ?? cv.idJob;
      if (cv.job?.name && jobId != null) {
        const key = String(jobId);
        const existing = map.get(key) || {
          id: key,
          name: cv.job.name,
          count: 0,
        };
        existing.count += 1;
        map.set(key, existing);
      } else {
        deletedCount += 1;
      }
    });

    const opts = [...map.values()]
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "vi"))
      .map((item) => ({
        value: item.id,
        label: `${item.name} (${item.count})`,
      }));

    if (deletedCount > 0) {
      opts.push({
        value: "__deleted__",
        label: `Tin đã xóa (${deletedCount})`,
      });
    }

    return [{ value: "all", label: "Tất cả vị trí" }, ...opts];
  }, [data]);

  const filteredData = useMemo(() => {
    const normalizedName = deferredSearch.trim().toLocaleLowerCase();

    return data.filter((cv) => {
      const matchesName =
        !normalizedName ||
        cv.fullName?.toLocaleLowerCase().includes(normalizedName) ||
        cv.email?.toLocaleLowerCase().includes(normalizedName) ||
        cv.job?.name?.toLocaleLowerCase().includes(normalizedName);
      const matchesStatus =
        statusFilter === "all" || cv.statusRead === (statusFilter === "read");

      const cvJobId = cv.job?.id ?? cv.idJob;
      const matchesJob =
        jobFilter === "all" ||
        (jobFilter === "__deleted__"
          ? !cv.job?.name
          : String(cvJobId) === String(jobFilter));

      return matchesName && matchesStatus && matchesJob;
    });
  }, [data, deferredSearch, statusFilter, jobFilter]);

  const unreadCount = useMemo(
    () => data.filter((cv) => !cv.statusRead).length,
    [data],
  );

  const selectedRecords = useMemo(() => {
    const keySet = new Set(selectedRowKeys.map(String));
    return filteredData.filter((cv) => keySet.has(String(cv.id)));
  }, [filteredData, selectedRowKeys]);

  const handleBulkStatus = async (targetRead) => {
    const targets = selectedRecords.filter(
      (cv) => Boolean(cv.statusRead) !== targetRead,
    );

    if (targets.length === 0) {
      dispatch(
        showNotification({
          type: "info",
          message: targetRead
            ? "Các hồ sơ đã chọn đều đang ở trạng thái đã đọc"
            : "Các hồ sơ đã chọn đều đang ở trạng thái chưa đọc",
        }),
      );
      return;
    }

    setBulkLoading(true);
    try {
      await Promise.all(
        targets.map((cv) => statusCV(cv.id, { statusRead: targetRead })),
      );
      const updatedIds = new Set(targets.map((cv) => cv.id));
      setData((prev) =>
        prev.map((item) =>
          updatedIds.has(item.id) ? { ...item, statusRead: targetRead } : item,
        ),
      );
      setSelectedRowKeys([]);
      refreshAdminMeta?.();
      dispatch(
        showNotification({
          type: "success",
          message: targetRead
            ? `Đã đánh dấu ${targets.length} hồ sơ là đã đọc`
            : `Đã chuyển ${targets.length} hồ sơ sang chưa đọc`,
        }),
      );
    } catch (error) {
      dispatch(
        showNotification({
          type: "error",
          message:
            error instanceof Error
              ? error.message
              : "Có lỗi khi cập nhật hàng loạt",
        }),
      );
    } finally {
      setBulkLoading(false);
    }
  };

  const handleExportCsv = () => {
    const exportRows =
      selectedRecords.length > 0 ? selectedRecords : filteredData;
    if (exportRows.length === 0) return;

    exportToCsv({
      filename: `danh-sach-ung-vien-${dayjs().format("YYYYMMDD-HHmm")}.csv`,
      columns: [
        { key: "fullName", label: "Họ và tên" },
        { key: "email", label: "Email" },
        { key: "phone", label: "Số điện thoại" },
        { key: "city", label: "Thành phố" },
        {
          label: "Vị trí ứng tuyển",
          getValue: (cv) => cv.job?.name || "Tin đã xóa",
        },
        {
          label: "Mức lương vị trí",
          getValue: (cv) => cv.job?.salary || "",
        },
        {
          label: "Trạng thái đọc",
          getValue: (cv) => (cv.statusRead ? "Đã đọc" : "Chưa đọc"),
        },
        {
          label: "Tệp CV đính kèm",
          getValue: (cv) =>
            cv.resumeFileName || (cv.resumeFileKey ? "Có tệp PDF" : "Không có"),
        },
        {
          label: "Ngày nộp",
          getValue: (cv) =>
            cv.createdAt ? dayjs(cv.createdAt).format("DD/MM/YYYY HH:mm") : "",
        },
        { key: "linkProject", label: "Link dự án / Portfolio" },
      ],
      rows: exportRows,
    });

    dispatch(
      showNotification({
        type: "success",
        message: `Đã xuất ${exportRows.length} hồ sơ ra tệp CSV`,
      }),
    );
  };

  const columns = [
    {
      title: "Ứng viên",
      key: "fullName",
      width: 220,
      render: (_, record) => (
        <div>
          <Link
            to={`/admin/manage-cv/${record.id}`}
            style={{
              fontWeight: record.statusRead ? 500 : 700,
              color: "#18181B",
            }}
          >
            {record.fullName}
          </Link>
          <div style={{ fontSize: 12, color: "#71717A" }}>{record.email}</div>
        </div>
      ),
    },
    {
      title: "Vị trí ứng tuyển",
      key: "jobName",
      width: 220,
      render: (_, record) =>
        record.job ? (
          <span style={{ fontWeight: 500 }}>{record.job.name}</span>
        ) : (
          <Tag color="default">Tin đã xóa</Tag>
        ),
    },
    {
      title: "Số điện thoại",
      dataIndex: "phone",
      key: "phone",
      width: 135,
      render: (phone) => <span className="tabular-nums">{phone}</span>,
    },
    {
      title: "Tệp đính kèm",
      key: "resume",
      width: 115,
      render: (_, record) =>
        record.resumeFileKey ? (
          <Tag icon={<FilePdfOutlined />} color="blue" style={{ margin: 0 }}>
            CV PDF
          </Tag>
        ) : (
          <span style={{ fontSize: 12, color: "#A1A1AA" }}>Không có</span>
        ),
    },
    {
      title: "Ngày nộp",
      dataIndex: "createdAt",
      key: "createdAt",
      width: 145,
      render: (text) => (
        <span className="tabular-nums" style={{ fontSize: 13 }}>
          {dayjs(text).format("DD/MM/YYYY HH:mm")}
        </span>
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "statusRead",
      key: "statusRead",
      width: 130,
      render: (_, record) =>
        record.statusRead ? (
          <span className="status-pill status-pill--open">
            <span className="status-pill__dot" />
            Đã đọc
          </span>
        ) : (
          <span className="status-pill status-pill--warn">
            <span className="status-pill__dot" />
            Chưa đọc
          </span>
        ),
    },
    {
      title: "Thao tác",
      key: "action",
      width: 130,
      align: "right",
      render: (_, record) => (
        <Space size={6}>
          <Tooltip
            title={
              record.statusRead ? "Đánh dấu chưa đọc" : "Đánh dấu đã đọc"
            }
          >
            <Button
              size="small"
              loading={togglingId === record.id}
              icon={record.statusRead ? <MailOutlined /> : <CheckOutlined />}
              aria-label={
                record.statusRead
                  ? `Đánh dấu chưa đọc ${record.fullName}`
                  : `Đánh dấu đã đọc ${record.fullName}`
              }
              onClick={() => handleToggleRead(record)}
            />
          </Tooltip>
          <Tooltip title="Xem chi tiết CV">
            <Button
              size="small"
              icon={<EyeOutlined />}
              aria-label={`Xem hồ sơ ${record.fullName}`}
              onClick={() => navigate(`/admin/manage-cv/${record.id}`)}
            />
          </Tooltip>
          <DeleteCV record={record} onUpdate={handleAfterDelete} />
        </Space>
      ),
    },
  ];

  const exportTargetCount =
    selectedRecords.length > 0 ? selectedRecords.length : filteredData.length;

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-header__title">Quản lý hồ sơ ứng viên</h1>
          <p className="admin-page-header__subtitle tabular-nums">
            Tổng {data.length} hồ sơ • {unreadCount} hồ sơ chưa đọc
          </p>
        </div>

        <Button
          icon={<DownloadOutlined />}
          onClick={handleExportCsv}
          disabled={exportTargetCount === 0}
        >
          {selectedRecords.length > 0
            ? `Xuất CSV (${selectedRecords.length} đã chọn)`
            : `Xuất CSV (${exportTargetCount})`}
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
              placeholder="Tìm theo ứng viên, email hoặc tên vị trí..."
              value={searchName}
              onChange={(event) => {
                const val = event.target.value;
                setSearchName(val);
                syncQuery({ q: val.trim() });
              }}
              style={{ width: 280 }}
            />
            <Select
              showSearch
              optionFilterProp="label"
              value={jobFilter}
              onChange={handleJobChange}
              style={{ width: 240 }}
              options={jobOptions}
              aria-label="Lọc theo vị trí tuyển dụng"
            />
            <Select
              value={statusFilter}
              onChange={handleStatusChange}
              style={{ width: 170 }}
              options={[
                { value: "all", label: "Tất cả trạng thái" },
                { value: "unread", label: "Chưa đọc" },
                { value: "read", label: "Đã đọc" },
              ]}
              aria-label="Lọc theo trạng thái đọc"
            />
          </Space>

          <span
            className="tabular-nums"
            style={{ fontSize: 13, color: "#71717A" }}
          >
            Hiển thị {filteredData.length} / {data.length} hồ sơ
          </span>
        </Space>

        {selectedRecords.length > 0 && (
          <div className="admin-bulk-bar">
            <span className="admin-bulk-bar__count tabular-nums">
              Đã chọn {selectedRecords.length} hồ sơ
            </span>
            <Space wrap size={8}>
              <Button
                size="small"
                type="primary"
                icon={<CheckOutlined />}
                loading={bulkLoading}
                onClick={() => handleBulkStatus(true)}
              >
                Đánh dấu đã đọc
              </Button>
              <Button
                size="small"
                icon={<MailOutlined />}
                loading={bulkLoading}
                onClick={() => handleBulkStatus(false)}
              >
                Đánh dấu chưa đọc
              </Button>
              <Button
                size="small"
                type="text"
                onClick={() => setSelectedRowKeys([])}
                disabled={bulkLoading}
              >
                Bỏ chọn
              </Button>
            </Space>
          </div>
        )}

        <Table
          dataSource={filteredData}
          rowKey="id"
          columns={columns}
          loading={loading}
          rowSelection={{
            selectedRowKeys,
            onChange: (keys) => setSelectedRowKeys(keys),
            preserveSelectedRowKeys: false,
          }}
          pagination={{ pageSize: 8, showSizeChanger: false }}
          scroll={{ x: 1020 }}
        />
      </div>
    </div>
  );
}

export default ManageCV;
