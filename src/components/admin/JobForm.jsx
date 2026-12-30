import { useEffect, useState } from "react";
import { Button, Col, DatePicker, Form, Input, Row, Select, Space } from "antd";
import dayjs from "dayjs";
import { useDispatch } from "react-redux";
import Cookies from "js-cookie";
import { useNavigate } from "react-router-dom";
import { createJob, updateJob } from "@/services/jobService";
import { CITIES_VN, JOB_TAGS } from "@/constants/jobOptions";
import { showNotification } from "@/store/notificationSlice";

function JobForm({
  form: externalForm,
  isEdit = false,
  inModal = false,
  jobData = null,
  onSuccess,
  onCancel,
}) {
  const [internalForm] = Form.useForm();
  const form = externalForm || internalForm;
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const companyId = Cookies.get("companyId");

  const reset = () => {
    if (isEdit && jobData) {
      form.setFieldsValue({
        ...jobData,
        createdAt: jobData.createdAt ? dayjs(jobData.createdAt) : null,
        expiryAt: jobData.expiryAt ? dayjs(jobData.expiryAt) : null,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        idCompany: companyId,
        status: true,
        createdAt: dayjs(),
      });
    }
  };

  useEffect(() => {
    if (isEdit && jobData) {
      form.setFieldsValue({
        name: jobData.name,
        salary: jobData.salary,
        idCompany: companyId,
        tags: jobData.tags || [],
        createdAt: jobData.createdAt ? dayjs(jobData.createdAt) : null,
        expiryAt: jobData.expiryAt ? dayjs(jobData.expiryAt) : null,
        status: jobData.status,
        city: jobData.city || [],
        description: jobData.description || "",
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        idCompany: companyId,
        status: true,
        createdAt: dayjs(),
      });
    }
  }, [companyId, isEdit, jobData, form]);

  const onFinish = async (values) => {
    setSubmitting(true);
    try {
      const payload = { ...values };

      if (isEdit && jobData) {
        await updateJob(jobData.id, payload);
        dispatch(
          showNotification({
            type: "success",
            message: "Cập nhật tin tuyển dụng thành công",
          }),
        );
      } else {
        await createJob(payload);
        dispatch(
          showNotification({
            type: "success",
            message: "Đăng tin tuyển dụng thành công",
          }),
        );
        form.resetFields();
        navigate("/admin/manage-jobs");
      }

      if (onSuccess) onSuccess();
    } catch (error) {
      dispatch(
        showNotification({
          type: "error",
          message:
            error instanceof Error
              ? error.message
              : "Có lỗi xảy ra. Vui lòng thử lại.",
        }),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Form
      form={form}
      layout="vertical"
      onFinish={onFinish}
      initialValues={{ status: true }}
    >
      <Form.Item name="idCompany" hidden>
        <Input type="hidden" />
      </Form.Item>

      <Form.Item
        label="Tên công việc"
        name="name"
        rules={[{ required: true, message: "Vui lòng nhập tên công việc" }]}
      >
        <Input placeholder="VD: Senior React Frontend Engineer" />
      </Form.Item>

      <Row gutter={16}>
        <Col xs={24} sm={14}>
          <Form.Item
            label="Mức lương"
            name="salary"
            rules={[{ required: true, message: "Vui lòng nhập mức lương" }]}
          >
            <Input placeholder="VD: 25 - 35 triệu VNĐ hoặc Thỏa thuận" />
          </Form.Item>
        </Col>
        <Col xs={24} sm={10}>
          <Form.Item label="Trạng thái" name="status">
            <Select
              options={[
                { value: true, label: "Đang tuyển" },
                { value: false, label: "Đã đóng" },
              ]}
            />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            label="Kỹ năng yêu cầu (Tags)"
            name="tags"
            rules={[
              { required: true, message: "Vui lòng chọn ít nhất 1 kỹ năng" },
            ]}
          >
            <Select
              mode="multiple"
              showSearch
              optionFilterProp="label"
              placeholder="Chọn kỹ năng chuyên môn"
              options={JOB_TAGS.map((tag) => ({ value: tag, label: tag }))}
            />
          </Form.Item>
        </Col>

        <Col xs={24} sm={12}>
          <Form.Item
            label="Địa điểm làm việc"
            name="city"
            rules={[
              { required: true, message: "Vui lòng chọn ít nhất 1 thành phố" },
            ]}
          >
            <Select
              mode="multiple"
              showSearch
              optionFilterProp="label"
              placeholder="Chọn tỉnh / thành phố"
              options={CITIES_VN.map((city) => ({ value: city, label: city }))}
            />
          </Form.Item>
        </Col>
      </Row>

      <Row gutter={16}>
        <Col xs={24} sm={12}>
          <Form.Item
            label="Ngày bắt đầu"
            name="createdAt"
            rules={[{ required: true, message: "Vui lòng chọn ngày bắt đầu" }]}
          >
            <DatePicker
              showTime
              format="DD/MM/YYYY HH:mm"
              style={{ width: "100%" }}
              placeholder="Chọn ngày giờ bắt đầu"
            />
          </Form.Item>
        </Col>

        <Col xs={24} sm={12}>
          <Form.Item
            label="Hạn nộp hồ sơ"
            name="expiryAt"
            dependencies={["createdAt"]}
            rules={[
              { required: true, message: "Vui lòng chọn hạn nộp hồ sơ" },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  const start = getFieldValue("createdAt");
                  if (!value || !start || value.isAfter(start)) {
                    return Promise.resolve();
                  }
                  return Promise.reject(
                    new Error("Hạn nộp hồ sơ phải sau ngày bắt đầu"),
                  );
                },
              }),
            ]}
          >
            <DatePicker
              showTime
              format="DD/MM/YYYY HH:mm"
              style={{ width: "100%" }}
              placeholder="Chọn ngày giờ kết thúc"
            />
          </Form.Item>
        </Col>
      </Row>

      <Form.Item
        label="Mô tả công việc & Yêu cầu"
        name="description"
        rules={[{ required: true, message: "Vui lòng nhập mô tả công việc" }]}
      >
        <Input.TextArea
          rows={6}
          placeholder="Trách nhiệm chính, yêu cầu kinh nghiệm, quyền lợi..."
        />
      </Form.Item>

      <Form.Item style={{ marginBottom: 0, textAlign: "right" }}>
        <Space>
          {inModal && onCancel ? (
            <Button onClick={onCancel}>Hủy</Button>
          ) : (
            <Button onClick={reset}>Đặt lại</Button>
          )}
          <Button type="primary" htmlType="submit" loading={submitting}>
            {isEdit ? "Lưu thay đổi" : "Đăng tin tuyển dụng"}
          </Button>
        </Space>
      </Form.Item>
    </Form>
  );
}

export default JobForm;
