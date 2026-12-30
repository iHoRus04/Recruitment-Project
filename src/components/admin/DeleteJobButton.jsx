import { useState } from "react";
import { Button, Popconfirm, Tooltip } from "antd";
import { DeleteOutlined } from "@ant-design/icons";
import { deleteJob } from "@/services/jobService";
import { useDispatch } from "react-redux";
import { showNotification } from "@/store/notificationSlice";

function DeleteJob({ record, onUpdate, buttonText }) {
  const [deleting, setDeleting] = useState(false);
  const dispatch = useDispatch();

  const hdDel = async () => {
    setDeleting(true);
    try {
      await deleteJob(record.id);
      dispatch(
        showNotification({
          type: "success",
          message: "Đã xóa tin tuyển dụng",
        }),
      );
      if (onUpdate) await onUpdate();
    } catch (error) {
      dispatch(
        showNotification({
          type: "error",
          message:
            error instanceof Error ? error.message : "Xóa tin tuyển dụng thất bại",
        }),
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Popconfirm
      title="Xóa tin tuyển dụng?"
      description="Hành động này không thể hoàn tác."
      onConfirm={hdDel}
      okText="Xóa"
      cancelText="Hủy"
      okButtonProps={{ danger: true, loading: deleting }}
    >
      {buttonText ? (
        <Button danger icon={<DeleteOutlined />} loading={deleting}>
          {buttonText}
        </Button>
      ) : (
        <Tooltip title="Xóa tin">
          <Button
            danger
            size="small"
            icon={<DeleteOutlined />}
            loading={deleting}
            aria-label={`Xóa ${record?.name || "công việc"}`}
          />
        </Tooltip>
      )}
    </Popconfirm>
  );
}

export default DeleteJob;
