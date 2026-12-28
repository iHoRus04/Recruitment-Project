import { Button, Form, Input, Select, Upload } from "antd";
import TextArea from "antd/es/input/TextArea";
import { UserOutlined, MailOutlined, PhoneOutlined, FileTextOutlined, UploadOutlined } from "@ant-design/icons";
import { applyCv } from "../../services/cvService";
import { useDispatch } from "react-redux";
import { showNotification } from "../../redux-toolkit/notificationSlice";

function FormApply({ data, id, onClose }) {
  const [form] = Form.useForm();
  const dispatch = useDispatch();

  const notifyError = (msg) => {
    dispatch(showNotification({ type: "error", message: msg }));
  };

  const onFinish = async (values) => {
    try {
      const newCV = new FormData();
      newCV.append("idJob", id);
      for (const field of ["fullName", "email", "city", "phone", "description"]) {
        newCV.append(field, values[field]);
      }
      const selectedFile = values.resumeFile?.[0]?.originFileObj;
      if (selectedFile) newCV.append("resumeFile", selectedFile);
      const res = await applyCv(newCV);
      if (res) {
        dispatch(
          showNotification({
            type: "success",
            message: "Nộp CV thành công",
          })
        );
        onClose();
      } else {
        dispatch(
          showNotification({
            type: "error",
            message: "Nộp CV thất bại",
          })
        );
      }
    } catch (err) {
      notifyError(
        err instanceof Error ? err.message : "Có lỗi xảy ra khi nộp CV",
      );
    }
  };

  return (
    <div style={{ maxWidth: 480, margin: "0 auto", padding: "32px 16px" }}>
     
        <h2
          style={{
            textAlign: "center",
            marginBottom: 24,
            fontSize: 22,
            fontWeight: 600,
            borderBottom: "2px solid #1890ff",
            display: "inline-block",
            paddingBottom: 4,
          }}
        >
          FORM ỨNG TUYỂN
        </h2>

        <Form layout="vertical" form={form} onFinish={onFinish} id="applyForm">
          <Form.Item
            label="Họ và tên"
            name="fullName"
            rules={[
              { required: true, message: "Vui lòng nhập họ tên!" },
              {
                pattern: /^[^0-9]+$/,
                message: "Họ tên không được chứa số",
              },
            ]}
          >
            <Input prefix={<UserOutlined />} placeholder="Nguyễn Văn A" />
          </Form.Item>

          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: "Vui lòng nhập email!" },
              { type: "email", message: "Email không hợp lệ!" },
            ]}
          >
            <Input prefix={<MailOutlined />} placeholder="example@gmail.com" />
          </Form.Item>

          <Form.Item
            label="Thành phố"
            name="city"
            rules={[{ required: true, message: "Vui lòng chọn thành phố!" }]}
          >
            <Select
              placeholder="Chọn thành phố"
              options={data.city.map((c, index) => ({
                value: c,
                label: c,
                key: index,
              }))}
            />
          </Form.Item>

          <Form.Item
            label="Số điện thoại"
            name="phone"
            rules={[
              { required: true, message: "Vui lòng nhập số điện thoại" },
              {
                pattern: /^0\d{9}$/,
                message: "Số điện thoại phải bắt đầu bằng 0 và đủ 10 số",
              },
            ]}
          >
            <Input
              prefix={<PhoneOutlined />}
              maxLength={10}
              placeholder="0123456789"
            />
          </Form.Item>

          <Form.Item
            label="Giới thiệu bản thân"
            name="description"
            rules={[
              { required: true, message: "Vui lòng nhập đầy đủ thông tin" },
            ]}
          >
            <TextArea
              prefix={<FileTextOutlined />}
              style={{ height: 120, resize: "none" }}
              placeholder="Mô tả về bản thân, kỹ năng, kinh nghiệm..."
            />
          </Form.Item>

          <Form.Item
            label="Tải CV (PDF, không bắt buộc)"
            name="resumeFile"
            valuePropName="fileList"
            getValueFromEvent={(event) => event?.fileList}
            rules={[{
              validator: (_rule, fileList) => {
                const file = fileList?.[0]?.originFileObj;
                if (!file) return Promise.resolve();
                if (file.type !== "application/pdf" || !file.name.toLowerCase().endsWith(".pdf")) {
                  return Promise.reject(new Error("Chỉ chấp nhận file PDF"));
                }
                if (file.size > 5 * 1024 * 1024) {
                  return Promise.reject(new Error("Dung lượng file tối đa là 5 MB"));
                }
                return Promise.resolve();
              },
            }]}
          >
            <Upload accept=".pdf,application/pdf" maxCount={1} beforeUpload={() => false}>
              <Button icon={<UploadOutlined />}>Chọn file PDF</Button>
            </Upload>
          </Form.Item>

        </Form>
      
    </div>
  );
}

export default FormApply;
