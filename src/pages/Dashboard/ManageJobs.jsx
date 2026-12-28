import { Button, Flex, Input, Select, Space, Table, Tag } from "antd";
import Cookies from "js-cookie";
import { Link } from "react-router-dom";
import { useEffect, useState, useCallback, useMemo } from "react";
import { getCompanyJobs } from "../../services/jobService";
import EditJob from "../../components/EditJob";
import DeleteJob from "../../components/DeleteJob";
import dayjs from "dayjs";

function ManageJobs() {
  const companyId = Cookies.get("companyId");
  const [data, setData] = useState([]);
  const [searchName, setSearchName] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchAPI = useCallback(async () => {
    const res = await getCompanyJobs(companyId);
    setData(res.reverse());
  }, [companyId]);

  useEffect(() => {
    fetchAPI();
  }, [fetchAPI]);

  const filteredData = useMemo(() => {
    const normalizedName = searchName.trim().toLocaleLowerCase();

    return data.filter((job) => {
      const matchesName = job.name
        .toLocaleLowerCase()
        .includes(normalizedName);
      const matchesStatus =
        statusFilter === "all" ||
        job.status === (statusFilter === "open");

      return matchesName && matchesStatus;
    });
  }, [data, searchName, statusFilter]);

  const columns = [
    {
      title: "Tên công việc",
      key: "name",
      dataIndex: "name",
    },
    {
      title: "Tags",
      key: "tags",
      dataIndex: "tags",
      render: (tags) => (
        <div style={{ width: 250, display: "flex", flexWrap: "wrap", gap: 8 }}>
          {tags.map((tag) => (
            <Tag key={tag} color="blue">
              {tag}
            </Tag>
          ))}
        </div>
      ),
    },
    {
      title: "Mức lương",
      key: "salary",
      dataIndex: "salary",
    },
    {
      title: "Thời gian bắt đầu",
      key: "createdAt",
      dataIndex: "createdAt",
      render: (text) => dayjs(text).format("DD/MM/YYYY "),
    },
    {
      title: "Thời gian kết thúc",
      key: "expiryAt",
      dataIndex: "expiryAt",
      render: (text) => dayjs(text).format("DD/MM/YYYY "),
    },
    {
      title: "Trạng thái",
      key: "status",
      dataIndex: "status",
      render: (status) =>
        status ? (
          <Tag color="success">Đang tuyển</Tag>
        ) : (
          <Tag color="error">Hết tuyển</Tag>
        ),
    },
    {
      title: "Hành động",
      key: "action",
      render: (_, record) => (
        <Space direction="vertical" align="center">
          <Link to={`/admin/manage-jobs/${record.id}`} state={{ record }}>
            Xem chi tiết
          </Link>

          <EditJob record={record} onUpdate={fetchAPI} />
          <DeleteJob record={record} onUpdate={fetchAPI} />
        </Space>
      ),
    },
  ];

  return (
    <div style={{ padding: 20 }}>
      <Flex justify="space-between" align="center">
        <h2>Danh sách việc làm</h2>
        <Button type="primary">
          <Link to={"/admin/create-job"}>Thêm việc làm</Link>
        </Button>
      </Flex>
      <Space wrap style={{ marginBottom: 16 }}>
        <Input
          allowClear
          placeholder="Tìm theo tên việc làm"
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
            { value: "open", label: "Đang tuyển" },
            { value: "closed", label: "Đã đóng" },
          ]}
        />
      </Space>
      <Table
        dataSource={filteredData}
        scroll={{ x: 900 }}
        rowKey={"id"}
        columns={columns}
      />
    </div>
  );
}

export default ManageJobs;
