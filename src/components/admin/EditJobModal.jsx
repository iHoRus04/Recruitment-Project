import { Button, Modal, Tooltip } from "antd";
import { EditOutlined } from "@ant-design/icons";
import { useState } from "react";
import JobForm from "@/components/admin/JobForm";

function EditJob({ record, onUpdate, buttonText }) {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSuccess = () => {
    setIsModalOpen(false);
    if (onUpdate) onUpdate();
  };

  return (
    <>
      <Modal
        title="Chỉnh sửa tin tuyển dụng"
        footer={null}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        width={720}
        destroyOnHidden
      >
        <div style={{ paddingTop: 8 }}>
          <JobForm
            isEdit
            inModal
            jobData={record}
            onSuccess={handleSuccess}
            onCancel={() => setIsModalOpen(false)}
          />
        </div>
      </Modal>

      {buttonText ? (
        <Button icon={<EditOutlined />} onClick={() => setIsModalOpen(true)}>
          {buttonText}
        </Button>
      ) : (
        <Tooltip title="Chỉnh sửa">
          <Button
            size="small"
            icon={<EditOutlined />}
            aria-label={`Chỉnh sửa ${record?.name || "công việc"}`}
            onClick={() => setIsModalOpen(true)}
          />
        </Tooltip>
      )}
    </>
  );
}

export default EditJob;
