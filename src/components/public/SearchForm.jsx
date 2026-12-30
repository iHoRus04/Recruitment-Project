import { useEffect, useMemo, useState } from "react";
import { Button, Input, Select } from "antd";
import { EnvironmentOutlined, SearchOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { buildJobCityOptions, getListCity } from "@/services/jobService";

const FEATURED_TAGS = [
  "React",
  "Node.js",
  "TypeScript",
  "Java",
  "Python",
  "AWS",
  "UI/UX Design",
];

function SearchForm({ jobs = null, loading = false, showQuickTags = true }) {
  const [city, setCity] = useState("All");
  const [keyword, setKeyword] = useState("");
  const [fetchedCityOptions, setFetchedCityOptions] = useState([]);
  const [fetchingCities, setFetchingCities] = useState(false);
  const navigate = useNavigate();

  const hasExternalJobs = Array.isArray(jobs);

  useEffect(() => {
    if (hasExternalJobs) return;

    let cancelled = false;
    const fetchAPI = async () => {
      setFetchingCities(true);
      try {
        const opts = await getListCity();
        if (!cancelled && Array.isArray(opts)) {
          setFetchedCityOptions(opts);
        }
      } catch {
        // Keep default option when API is unavailable.
      } finally {
        if (!cancelled) setFetchingCities(false);
      }
    };
    fetchAPI();

    return () => {
      cancelled = true;
    };
  }, [hasExternalJobs]);

  const options = useMemo(() => {
    const cityOpts = hasExternalJobs
      ? buildJobCityOptions(jobs)
      : fetchedCityOptions;
    return [{ label: "Tất cả thành phố", value: "All" }, ...cityOpts];
  }, [hasExternalJobs, jobs, fetchedCityOptions]);

  const handleSubmit = (event) => {
    event?.preventDefault();
    const params = new URLSearchParams();
    if (city && city !== "All") params.set("city", city);
    if (keyword.trim()) params.set("keyword", keyword.trim());
    const qs = params.toString();
    navigate(qs ? `/search?${qs}` : "/search");
  };

  return (
    <div>
      <form className="search-bar-card" onSubmit={handleSubmit}>
        <Select
          size="large"
          showSearch
          optionFilterProp="label"
          loading={(loading || fetchingCities) && options.length <= 1}
          value={city}
          options={options}
          onChange={(val) => setCity(val)}
          suffixIcon={<EnvironmentOutlined style={{ color: "#52525B" }} />}
          aria-label="Chọn thành phố"
        />
        <Input
          size="large"
          allowClear
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          prefix={<SearchOutlined style={{ color: "#6B6F7A" }} />}
          placeholder="Tìm theo vị trí, công nghệ (React, Go, Python, AWS...)"
          aria-label="Từ khóa tìm việc"
        />
        <Button
          type="primary"
          size="large"
          htmlType="submit"
          className="search-bar-card__submit"
        >
          Tìm việc ngay
        </Button>
      </form>

      {showQuickTags && (
        <div className="quick-tags">
          <span className="quick-tags__label">Kỹ năng phổ biến:</span>
          {FEATURED_TAGS.map((tag) => (
            <button
              key={tag}
              type="button"
              className="quick-tags__btn"
              onClick={() =>
                navigate(`/search?tag=${encodeURIComponent(tag)}`)
              }
            >
              {tag}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export default SearchForm;
