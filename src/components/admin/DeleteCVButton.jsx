import { useState } from "react";
import { Button, Popconfirm, Tooltip } from "antd";
import { DeleteOutlined } from "@ant-design/icons";
import { useDispatch } from "react-redux";
import { showNotification } from "@/store/notificationSlice";
import { deleteCV } from "@/services/cvService";

function DeleteCV({ record, onUpdate, buttonText }) {
  const [deleting, setDeleting] = useState(false);
  const dispatch = useDispatch();

  const hdDel = async () => {
    setDeleting(true);
    try {
      await deleteCV(record.id);
      dispatch(
        showNotification({
          type: "success",
          message: "Đã xóa hồ sơ ứng viên",
        }),
      );
      if (onUpdate) await onUpdate();
    } catch (error) {
      dispatch(
        showNotification({
          type: "error",
          message:
            error instanceof Error ? error.message : "Xóa hồ sơ thất bại",
        }),
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Popconfirm
      title="Xóa hồ sơ ứng viên này?"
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
        <Tooltip title="Xóa hồ sơ">
          <Button
            danger
            size="small"
            icon={<DeleteOutlined />}
            loading={deleting}
            aria-label={`Xóa hồ sơ ${record?.fullName || ""}`}
          />
        </Tooltip>
      )}
    </Popconfirm>
  );
}

export default DeleteCV;
