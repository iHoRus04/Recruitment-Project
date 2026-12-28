import { useCallback, useEffect, useMemo, useState } from "react";
import { getCompanyCV } from "../../services/cvService";
import { Input, Select, Table, Tag, Space } from "antd";
import { Link } from "react-router-dom";
import dayjs from "dayjs";
import DeleteCV from "../../components/DeleteCV";

function ManageCV() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchName, setSearchName] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchAPI = useCallback(async () => {
    setLoading(true);
    try {
      setData(await getCompanyCV());
    } catch (err) {
      console.error("Lỗi khi load CV:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAPI();
  }, [fetchAPI]);

  const filteredData = useMemo(() => {
    const normalizedName = searchName.trim().toLocaleLowerCase();

    return data.filter((cv) => {
      const matchesName =
        cv.fullName.toLocaleLowerCase().includes(normalizedName) ||
        cv.job?.name?.toLocaleLowerCase().includes(normalizedName);
      const matchesStatus =
        statusFilter === "all" ||
        cv.statusRead === (statusFilter === "read");

      return matchesName && matchesStatus;
    });
  }, [data, searchName, statusFilter]);

  const columns = [
    {
      title: "Tên công việc",
      key: "jobName",
      render: (_, record) =>
        record.job ? (
          record.job.name
        ) : (
          <Tag color="default">Job đã xoá</Tag>
        ),
    },
    {
      title: "Họ tên ứng viên",
      dataIndex: "fullName",
      key: "fullName",
    },
    {
      title: "Số điện thoại",
      dataIndex: "phone",
      key: "phone",
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email",
    },
    {
      title: "Ngày gửi",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (text) => dayjs(text).format("DD/MM/YYYY HH:mm"),
    },
    {
      title: "Trạng thái",
      dataIndex: "statusRead",
      key: "statusRead",
      render: (_, record) =>
        record.statusRead ? (
          <Tag color="green">Đã đọc</Tag>
        ) : (
          <Tag color="red">Chưa đọc</Tag>
        ),
    },
    {
      title: "Hành động",
      key: "action",
      render: (_, record) => (
        <Space direction="vertical" align="center">
          <Link to={`/admin/manage-cv/${record.id}`} state={{ record }}>
            Xem chi tiết
          </Link>
          <DeleteCV record={record} onUpdate={fetchAPI} />
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 24, minHeight: "100vh" }}>
      <h2 style={{ marginBottom: 16 }}>Danh sách CV</h2>
      <Space wrap style={{ marginBottom: 16 }}>
        <Input
          allowClear
          placeholder="Tìm theo tên ứng viên hoặc công việc"
          value={searchName}
          onChange={(event) => setSearchName(event.target.value)}
          style={{ width: 280 }}
        />
        <Select
          value={statusFilter}
          onChange={setStatusFilter}
          style={{ width: 180 }}
          options={[
            { value: "all", label: "Tất cả trạng thái" },
            { value: "unread", label: "Chưa đọc" },
            { value: "read", label: "Đã đọc" },
          ]}
        />
      </Space>
      <Table
        dataSource={filteredData}
        rowKey="id"
        columns={columns}
        loading={loading}
        pagination={{ pageSize: 5 }}
        bordered
        scroll={{ x: 900 }}
        style={{ background: "#fff", borderRadius: 12, overflow: "hidden" }}
      />
    </div>
  );
}

export default ManageCV;
