import {
  ArrowRightOutlined,
  BookFilled,
  BookOutlined,
  CalendarOutlined,
  DollarOutlined,
  EnvironmentOutlined,
} from "@ant-design/icons";
import { Tooltip } from "antd";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import dayjs from "dayjs";
import { getInitials } from "@/theme/antdTheme";
import { useSavedJobs } from "@/hooks/useSavedJobs";
import { showNotification } from "@/store/notificationSlice";

function JobItem({ item, company, variant = "card" }) {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isSaved, toggleSave } = useSavedJobs();

  const saved = isSaved(item.id);
  const companyName = company?.companyName || "Doanh nghiệp tuyển dụng";
  const cities = Array.isArray(item.city)
    ? item.city.filter(Boolean)
    : item.city
      ? [item.city]
      : [];
  const tags = Array.isArray(item.tags) ? item.tags : [];
  const cityLabel = cities.length > 0 ? cities.join(", ") : "Toàn quốc";

  const handleCardClick = (event) => {
    if (event.target.closest("a, button")) return;
    navigate(`/jobs/${item.id}`);
  };

  const handleToggleSave = (event) => {
    event.preventDefault();
    event.stopPropagation();
    const nowSaved = toggleSave(item.id);
    dispatch(
      showNotification({
        type: nowSaved ? "success" : "info",
        message: nowSaved ? "Đã lưu việc làm" : "Đã bỏ lưu việc làm",
        description: item.name,
      }),
    );
  };

  const bookmarkButton = (
    <Tooltip title={saved ? "Bỏ lưu việc làm" : "Lưu việc làm"}>
      <button
        type="button"
        className={`ed-bookmark-btn${saved ? " is-saved" : ""}`}
        aria-label={saved ? `Bỏ lưu ${item.name}` : `Lưu ${item.name}`}
        aria-pressed={saved}
        onClick={handleToggleSave}
      >
        {saved ? <BookFilled /> : <BookOutlined />}
      </button>
    </Tooltip>
  );

  if (variant === "row") {
    return (
      <div className="ed-job-row" onClick={handleCardClick}>
        <div style={{ minWidth: 0 }}>
          <Link to={`/jobs/${item.id}`} className="ed-job-row__title-link">
            <h3 className="ed-job-row__title">{item.name}</h3>
          </Link>
          <div className="ed-job-row__company">{companyName}</div>
        </div>

        <div className="ed-job-row__tags">
          {tags.slice(0, 3).map((tag) => (
            <span key={tag} className="ed-job-row__tag">
              {tag}
            </span>
          ))}
          {tags.length > 3 && (
            <span className="ed-job-row__tag tabular-nums">
              +{tags.length - 3}
            </span>
          )}
        </div>

        <div className="ed-job-row__salary tabular-nums">
          {item.salary || "Thỏa thuận"}
        </div>

        <div className="ed-job-row__meta" title={cityLabel}>
          {cityLabel}
        </div>

        <div className="ed-job-row__date tabular-nums">
          {dayjs(item.createdAt).format("DD/MM/YYYY")}
        </div>

        <div className="ed-job-row__actions">
          {bookmarkButton}
          <Link
            to={`/jobs/${item.id}`}
            className="ed-round-arrow"
            aria-label={`Xem chi tiết ${item.name}`}
          >
            <ArrowRightOutlined style={{ fontSize: 13 }} />
          </Link>
        </div>
      </div>
    );
  }

  const visibleTags = tags.slice(0, 4);
  const extraCount = tags.length - visibleTags.length;

  return (
    <article className="job-card" onClick={handleCardClick}>
      <div className="job-card__head">
        <div className="job-card__avatar" aria-hidden="true">
          {getInitials(companyName)}
        </div>
        <div className="job-card__title-wrap">
          <Link to={`/jobs/${item.id}`} className="job-card__title-link">
            <h3 className="job-card__title">{item.name}</h3>
          </Link>
          <span className="job-card__company">{companyName}</span>
        </div>
        <div className="job-card__actions">
          {bookmarkButton}
          <Link
            to={`/jobs/${item.id}`}
            className="ed-round-arrow"
            aria-label={`Xem chi tiết ${item.name}`}
          >
            <ArrowRightOutlined style={{ fontSize: 12 }} />
          </Link>
        </div>
      </div>

      <div className="job-card__salary tabular-nums">
        <DollarOutlined />
        <span>{item.salary || "Thỏa thuận"}</span>
      </div>

      {visibleTags.length > 0 && (
        <div className="job-card__tags">
          {visibleTags.map((tag) => (
            <span key={tag} className="job-card__tag">
              {tag}
            </span>
          ))}
          {extraCount > 0 && (
            <span className="job-card__tag tabular-nums">+{extraCount}</span>
          )}
        </div>
      )}

      <div className="job-card__footer">
        <span className="job-card__cities" title={cityLabel}>
          <EnvironmentOutlined />
          <span>{cityLabel}</span>
        </span>
        <span className="tabular-nums" style={{ whiteSpace: "nowrap" }}>
          <CalendarOutlined style={{ marginRight: 5 }} />
          {dayjs(item.createdAt).format("DD/MM/YYYY")}
        </span>
      </div>
    </article>
  );
}

export default JobItem;
