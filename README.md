# 🚀 JobIT - Recruitment Web Application

<p align="center">
  <img src="src/assets/logo.png" alt="JobIT Logo" width="120" />
</p>

<p align="center">
  <b>Hệ thống Website Tuyển dụng & Quản trị Tuyển dụng Ngành Công Nghệ Thông Tin</b>
</p>

<p align="center">
  <a href="https://recruitment-project-six.vercel.app" target="_blank">
    <img src="https://img.shields.io/badge/Demo-Live_Website-0070f3?style=for-the-badge&logo=vercel" alt="Live Demo" />
  </a>
  <img src="https://img.shields.io/badge/React-19.x-61DAFB?style=for-the-badge&logo=react" alt="React" />
  <img src="https://img.shields.io/badge/Ant_Design-5.x-0170FE?style=for-the-badge&logo=antdesign" alt="Ant Design" />
  <img src="https://img.shields.io/badge/Redux_Toolkit-2.x-764ABC?style=for-the-badge&logo=redux" alt="Redux Toolkit" />
  <img src="https://img.shields.io/badge/Vite-7.x-646CFF?style=for-the-badge&logo=vite" alt="Vite" />
</p>

---

## 📖 Giới thiệu (Overview)

**JobIT (Recruitment-Project)** là nền tảng web tuyển dụng chuyên biệt dành cho ngành Công nghệ Thông tin, hỗ trợ kết nối toàn diện giữa **Ứng viên (Candidate)** tìm kiếm cơ hội việc làm và **Nhà tuyển dụng (Employer/Company)** có nhu cầu đăng tuyển, quản lý hồ sơ ứng viên và thống kê hiệu quả tuyển dụng.

🔗 **Trải nghiệm trực tiếp:** [https://recruitment-project-six.vercel.app](https://recruitment-project-six.vercel.app)

### 🔑 Tài khoản dùng thử (Demo Account):
Để trải nghiệm đầy đủ các tính năng của **Nhà tuyển dụng / Quản trị** mà không cần đăng ký tài khoản mới, bạn có thể sử dụng thông tin đăng nhập sau:

| Vai trò / Doanh nghiệp | Email | Mật khẩu | Ghi chú |
| :--- | :--- | :--- | :--- |
| **Công ty SunShine** (Khuyên dùng) | `hr@sun.com` | `123456` | Đã có sẵn dữ liệu tin tuyển dụng & CV |
| **Công ty FPT Software** | `hr@fpt.com` | `123456` | Tài khoản doanh nghiệp phụ |

---

## ✨ Tính năng chính (Key Features)

### 👨‍💻 1. Dành cho Ứng viên (Candidate)
- 🔍 **Tìm kiếm việc làm thông minh:**
  - Lọc theo kỹ năng / công nghệ (Tags: ReactJS, NodeJS, Python, Java, etc.).
  - Lọc theo địa điểm làm việc (Hà Nội, TP. Hồ Chí Minh, Đà Nẵng, etc.).
  - Tìm kiếm theo từ khóa vị trí tuyển dụng.
- 📄 **Chi tiết tin tuyển dụng:** Xem đầy đủ thông tin về mức lương, quyền lợi, mô tả công việc, yêu cầu chuyên môn và thông tin doanh nghiệp.
- 🏢 **Danh bạ Công ty:** Khám phá thông tin chi tiết về các doanh nghiệp và danh sách các vị trí đang mở tuyển của từng công ty.
- 📝 **Nộp hồ sơ trực tuyến (Apply Job):** Điền thông tin cá nhân, liên kết CV/Portfolio, mô tả các dự án đã tham gia và lời giới thiệu gửi trực tiếp tới nhà tuyển dụng.

### 🏢 2. Dành cho Nhà tuyển dụng / Quản trị (Employer Dashboard)
- 🔐 **Xác thực & Phân quyền bảo mật:** Đăng ký / Đăng nhập tài khoản doanh nghiệp; bảo vệ các trang quản trị (`/admin`) thông qua Cookie Token.
- 📊 **Thống kê tổng quan (Dashboard Statistics):**
  - Số lượng việc làm đang mở / đã đóng.
  - Tổng số lượng hồ sơ (CV) đã tiếp nhận.
  - Thống kê tỷ lệ hồ sơ đã xem và trạng thái phản hồi ứng viên.
- 💼 **Quản lý tin tuyển dụng (Job Management):**
  - Đăng tin tuyển dụng mới với đầy đủ thông tin (kỹ năng, mức lương, địa điểm, mô tả, yêu cầu).
  - Chỉnh sửa, cập nhật hoặc xóa bài đăng tuyển dụng.
  - Bật/tắt trạng thái tuyển dụng nhanh chóng.
- 📑 **Quản lý hồ sơ ứng viên (CV Management):**
  - Xem danh sách toàn bộ ứng viên đã nộp đơn vào các bài đăng của công ty.
  - Xem chi tiết hồ sơ, dự án, thông tin liên hệ của ứng viên.
  - Tự động cập nhật trạng thái đã xem (`statusRead`) và xử lý hồ sơ.
- 🏢 **Quản lý hồ sơ công ty:** Cập nhật thông tin giới thiệu, quy mô nhân sự, địa chỉ trụ sở và website doanh nghiệp.

---

## 🛠️ Công nghệ sử dụng (Tech Stack)

* **Core & Framework:** [React 19](https://react.dev/), [Vite (SWC)](https://vitejs.dev/)
* **UI & Components:** [Ant Design 5 (antd)](https://ant.design/), [@ant-design/icons](https://ant.design/components/icon)
* **Routing:** [React Router DOM v7](https://reactrouter.com/) (sử dụng cấu trúc `useRoutes` và Protected Routes)
* **State Management:** [Redux Toolkit](https://redux-toolkit.js.org/), [React Redux](https://react-redux.js.org/)
* **Styling:** [Sass (SCSS)](https://sass-lang.com/), CSS Modules & Antd Tokens
* **Utilities:** `js-cookie` (quản lý Auth token), `dayjs` (xử lý ngày tháng), `uuid`
* **API Service:** Tích hợp RESTful API qua Fetch API wrapper (`GET`, `POST`, `PATCH`, `DELETE`)
* **Deploy:** [Vercel](https://vercel.com/)

---

## 📂 Cấu trúc thư mục (Project Structure)

```text
Recruitment-Project/
├── public/                 # Tài nguyên công khai
├── src/
│   ├── assets/             # Hình ảnh, logo, icon tĩnh
│   ├── components/         # Các UI component dùng chung
│   │   ├── CompanyResult/  # Khối hiển thị chi tiết công ty
│   │   ├── CreateJob/      # Form tạo tin tuyển dụng mới
│   │   ├── DeleteCV/       # Nút & Modal xóa hồ sơ CV
│   │   ├── DeleteJob/      # Nút & Modal xóa tin tuyển dụng
│   │   ├── EditJob/        # Modal chỉnh sửa bài đăng tuyển dụng
│   │   ├── FormApply/      # Modal nộp CV ứng tuyển
│   │   ├── JobDetails/     # Khối hiển thị chi tiết công việc
│   │   ├── JobItem/        # Card công việc hiển thị ở danh sách
│   │   ├── Layout/         # Header, Footer, Drawer cho người dùng
│   │   ├── LayoutAdmin/    # Sidebar Menu & Layout trang quản trị
│   │   ├── NotificationProvider/ # Popup thông báo toàn cục qua Redux
│   │   ├── PrivateProtect/ # Middleware kiểm tra quyền đăng nhập
│   │   ├── SearchForm/     # Thanh tìm kiếm việc làm
│   │   └── SearchResult/   # Khối kết quả tìm kiếm việc làm
│   ├── pages/              # Các trang chính của ứng dụng
│   │   ├── Company/        # Trang danh sách công ty
│   │   ├── Dashboard/      # Các trang quản trị (Statistic, Info, Jobs, CVs)
│   │   ├── Home/           # Trang chủ
│   │   ├── Login/          # Đăng nhập
│   │   ├── Logout/         # Đăng xuất
│   │   └── Register/       # Đăng ký tài khoản doanh nghiệp
│   ├── redux-toolkit/      # Quản lý Global State (Store, Notification Slice)
│   ├── routes/             # Cấu hình định tuyến (useRoutes)
│   ├── services/           # Tầng gọi API (jobService, cvService, companiesService, userService)
│   ├── utils/              # Tiện ích HTTP request tùy biến
│   ├── App.jsx             # Root component
│   └── main.jsx            # Entry point
├── package.json
├── vite.config.js
└── README.md
```

---

## 🚀 Hướng dẫn cài đặt & Chạy cục bộ (Getting Started)

### Yêu cầu môi trường:
* [Node.js](https://nodejs.org/) (phiên bản 18 trở lên)
* Trình quản lý gói `npm` hoặc `yarn`

### Các bước thực hiện:

1. **Clone repository về máy:**
   ```bash
   git clone https://github.com/iHoRus04/Recruitment-Project.git
   cd Recruitment-Project
   ```

2. **Cài đặt các gói phụ thuộc (Dependencies):**
   ```bash
   npm install
   ```

3. **Chạy ứng dụng ở môi trường phát triển (Development):**
   ```bash
   npm run dev
   ```
   Mở trình duyệt và truy cập: `http://localhost:5173`

4. **Build dự án cho môi trường sản phẩm (Production):**
   ```bash
   npm run build
   ```

---

## 🌐 API Endpoints

Hệ thống kết nối với REST API máy chủ:
* **Base URL:** `https://recruitment-api-9nw9.onrender.com/`
* **Các tài nguyên chính:**
  * `/jobs`: Danh sách và chi tiết các công việc
  * `/cv`: Hồ sơ ứng viên ứng tuyển
  * `/companies`: Thông tin doanh nghiệp & tài khoản đăng nhập/đăng ký
  * `/cities`, `/tags`: Danh mục thành phố và kỹ năng công nghệ

---

## 👨‍💻 Tác giả & Đóng góp (Author)

* **Tác giả:** [iHoRus04](https://github.com/iHoRus04)
* **Dự án:** Xây dựng cho mục đích học tập, rèn luyện kỹ năng ReactJS & Frontend Architecture.
* Mọi đóng góp, phản hồi (Feedback/Issue) hoặc Pull Request đều rất được hoan nghênh!

---

<p align="center">Made with ❤️ by iHoRus04</p>
